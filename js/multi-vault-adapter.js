// App-adapter voor de drie onafhankelijke Vaste Lasten-domeinen.
import './month-close.js';
import * as coreCrypto from './core/crypto.js';
// De Core-factories worden geïnjecteerd zodat de domeinregels afzonderlijk testbaar blijven.

export const VAULT_DOMAINS = Object.freeze({
  shared: Object.freeze({
    storagePrefix: 'vaste-lasten-shared',
    path: 'pwa-core-v1/samen.json',
    domain: 'shared',
  }),
  'personal-p1': Object.freeze({
    storagePrefix: 'vaste-lasten-personal-p1',
    path: 'pwa-core-v1/eigen-p1.json',
    domain: 'personal-p1',
  }),
  'personal-p2': Object.freeze({
    storagePrefix: 'vaste-lasten-personal-p2',
    path: 'pwa-core-v1/eigen-p2.json',
    domain: 'personal-p2',
  }),
});

export function createVaultDomains({ workspaceId = 'default' } = {}) {
  if (workspaceId === 'default') return VAULT_DOMAINS;
  if (typeof workspaceId !== 'string' || !/^[a-f0-9-]{8,64}$/i.test(workspaceId)) {
    throw new TypeError('workspaceId moet een stabiele UUID of hex-identificatie zijn.');
  }
  const root = `workspaces/${workspaceId}/pwa-core-v1`;
  return Object.freeze({
    shared: Object.freeze({ storagePrefix: `vaste-lasten-${workspaceId}-shared`, path: `${root}/samen.json`, domain: 'shared', workspaceId }),
    'personal-p1': Object.freeze({ storagePrefix: `vaste-lasten-${workspaceId}-personal-p1`, path: `${root}/eigen-p1.json`, domain: 'personal-p1', workspaceId }),
    'personal-p2': Object.freeze({ storagePrefix: `vaste-lasten-${workspaceId}-personal-p2`, path: `${root}/eigen-p2.json`, domain: 'personal-p2', workspaceId }),
  });
}

export const CORE_DOMAIN_SCHEMA = 4;
function schemaFor(...stores) {
  if (stores.some(store => store.schema === 4 || Object.hasOwn(store, 'monthClosures'))) return 4;
  return stores.some(store => store.schema === 3 ||
    (Array.isArray(store.items) && store.items.some(item => item?.startYm))) ? 3 : 2;
}

const clone = (value) => structuredClone(value ?? {});
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/** Fail closed when an expected legacy JSON is absent from the configured private repository. */
export function requireLegacyEnvelope({ env, file, owner, repo } = {}) {
  if (env) return env;
  const target = owner && repo ? `${owner}/${repo}` : 'de ingestelde privérepository';
  throw new Error(`Het bestaande legacybestand ${file || '(onbekend bestand)'} ontbreekt in ${target}. Controleer de repository; de migratie is gestopt voordat er iets is geschreven.`);
}

function assertDomainId(id, domains = VAULT_DOMAINS) {
  if (!Object.hasOwn(domains, id)) throw new TypeError(`Onbekend gegevensdomein: ${id}`);
}

/** Splitst de oude lokale {samen,eigen}-state zonder privévelden te kopiëren. */
export function splitLegacyState(state, me, domains = VAULT_DOMAINS) {
  if (!['p1', 'p2'].includes(me)) throw new TypeError('Persoon moet p1 of p2 zijn.');
  if (!isRecord(state) || !isRecord(state.samen) || !isRecord(state.eigen)) {
    throw new TypeError('De bestaande lokale gegevens hebben geen herkenbare {samen,eigen}-structuur.');
  }
  assertDomainId('shared', domains);
  assertDomainId(`personal-${me}`, domains);

  const shared = clone(state.samen);
  for (const key of ['prof', 'scen']) delete shared[key];

  const personal = clone(state.eigen);
  for (const key of ['meta', 'cats', 'inc', 'settle']) delete personal[key];

  // Een benoemde administratie heeft een eigen workspace-identiteit. Neem die
  // expliciet mee bij het omzetten van app-state naar Core-payloads; zonder deze
  // waarde wijst validateDomainPayload de legitieme restore als vreemde kluis af.
  const workspaceFields = (id) => domains[id].workspaceId
    ? { workspaceId: domains[id].workspaceId }
    : {};

  return {
    shared: { ...shared, ...workspaceFields('shared'), schema: schemaFor(shared), domain: 'shared' },
    [`personal-${me}`]: {
      ...personal, ...workspaceFields(`personal-${me}`),
      schema: schemaFor(personal), domain: `personal-${me}`,
    },
  };
}

export function validateDomainPayload(payload, id, domains = VAULT_DOMAINS) {
  assertDomainId(id, domains);
  if (!isRecord(payload) || ![1, 2, 3, CORE_DOMAIN_SCHEMA].includes(payload.schema) || payload.domain !== domains[id].domain) {
    throw new Error(`De inhoud van de kluis hoort niet bij het domein ${id} of heeft een onbekend schema.`);
  }
  if (Array.isArray(payload.items) && payload.items.some(item => item?.startYm &&
    (payload.schema < 3 || typeof item.startYm !== 'string' ||
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(item.startYm)))) {
    throw new Error('De ingangsmaand hoort bij Core-schema 3 en moet een geldige maand zijn.');
  }
  if (Object.hasOwn(payload, 'monthClosures')) {
    if (payload.schema !== CORE_DOMAIN_SCHEMA) throw new Error('Maandafsluiting vereist Core-schema 4.');
    globalThis.VasteLastenMonthClose.validate(payload.monthClosures);
  }
  const expectedWorkspaceId = domains[id].workspaceId;
  if (payload.workspaceId !== expectedWorkspaceId) {
    const expectedLabel = expectedWorkspaceId ?? '(standaardadministratie: geen kluiscode)';
    const actualLabel = Object.hasOwn(payload, 'workspaceId')
      ? String(payload.workspaceId)
      : '(ontbreekt in de lokale kluisinhoud)';
    throw new Error(
      `De inhoud van deze kluis hoort bij een andere administratie. Controleer de kluiscode; er is niets gewijzigd. Domein: ${id}. Verwachte kluiscode: ${expectedLabel}. Aangetroffen kluiscode: ${actualLabel}.`,
    );
  }
  const forbidden = id === 'shared' ? ['prof', 'scen'] : ['meta', 'cats', 'inc', 'settle'];
  if (forbidden.some((key) => Object.hasOwn(payload, key))) {
    throw new Error(`De kluis ${id} bevat velden buiten het toegestane gegevensdomein.`);
  }
  return payload;
}

/** Behoudt de bestaande app-merge, maar dwingt domeingrenzen af. */
export function mergeDomainPayload(local, remote, id, mergeStore, domains = VAULT_DOMAINS) {
  validateDomainPayload(local, id, domains);
  validateDomainPayload(remote, id, domains);
  if (typeof mergeStore !== 'function') throw new TypeError('De bestaande app-mergefunctie ontbreekt.');
  const merged = mergeStore(local, remote);
  if (!isRecord(merged)) throw new Error('De samenvoeging leverde geen geldig gegevensobject op.');
  // De bestaande app-merge start met EMPTY(), dat standaard meta:null bevat.
  // Dat lege standaardveld mag niet alsnog in een persoonlijk Core-domein belanden.
  const forbidden = id === 'shared' ? ['prof', 'scen'] : ['meta', 'cats', 'inc', 'settle'];
  for (const key of forbidden) if (Object.hasOwn(merged, key) && merged[key] == null) delete merged[key];
  return validateDomainPayload({
    ...merged,
    ...(domains[id].workspaceId ? { workspaceId: domains[id].workspaceId } : {}),
    schema: schemaFor(local, remote, merged),
    domain: domains[id].domain,
  }, id, domains);
}

/** Maakt alle drie de instanties aan; alleen shared + eigen persoonlijk worden ontgrendeld. */
export function createVaultRegistry({
  createVault, createSync, createSessionLock, createBiometric,
  storage = globalThis.localStorage, kdfIterations = 600000, appName = 'Vaste Lasten', domains = VAULT_DOMAINS,
} = {}) {
  for (const [name, fn] of Object.entries({ createVault, createSync, createSessionLock, createBiometric })) {
    if (typeof fn !== 'function') throw new TypeError(`${name} ontbreekt.`);
  }
  const registry = {};
  try {
    for (const [id, spec] of Object.entries(domains)) {
      const vault = createVault({
        storagePrefix: spec.storagePrefix, kdfIterations, storage,
        validatePayload: (payload) => !!validateDomainPayload(payload, id, domains),
      });
      registry[id] = { vault, path: spec.path, storage };
      registry[id].sync = createSync({ vault, appName });
      registry[id].lock = createSessionLock({ storagePrefix: spec.storagePrefix });
      registry[id].biometric = createBiometric({ storagePrefix: spec.storagePrefix, appName, storage });
    }
    return registry;
  } catch (error) {
    for (const entry of Object.values(registry)) {
      try { entry.vault.lock?.(); } catch { /* behoud de oorspronkelijke fout */ }
      try { void entry.vault.dispose?.(); } catch { /* behoud de oorspronkelijke fout */ }
    }
    throw error;
  }
}

/** Verkrijgt de twee benodigde locks; bij gedeeltelijk succes wordt teruggedraaid. */
export async function acquireActiveLocks(registry, me) {
  if (!['p1', 'p2'].includes(me)) throw new TypeError('Persoon moet p1 of p2 zijn.');
  const ids = ['shared', `personal-${me}`];
  const handles = [];
  try {
    for (const id of ids) {
      const handle = await registry[id].lock.acquireSessionLock();
      if (!handle) throw new Error('Deze kluis is al ontgrendeld in een ander tabblad. Vergrendel of sluit dat tabblad eerst.');
      handles.push(handle);
    }
    return {
      async release() {
        // Eerst alle lokale writes bevestigen; bij een fout blijven de locks vast.
        for (const id of ids) await registry[id].vault.flush();
        // Pas daarna de ontsleutelde data uit geheugen verwijderen.
        for (const id of ids) registry[id].vault.lock();
        for (const handle of [...handles].reverse()) await handle.release();
      },
    };
  } catch (error) {
    for (const handle of [...handles].reverse()) {
      try { await handle.release(); } catch { /* behoud de oorspronkelijke fout */ }
    }
    throw error;
  }
}

const keyMismatch = (error) => /met een andere sleutel versleuteld/i.test(error?.message || '');

/**
 * Ontgrendelt/importeren, voegt lokale legacygegevens samen en synchroniseert één domein.
 * createClient is uitsluitend voor preflight en herstel bij een race om de eerste upload.
 */
export async function openAndSyncDomain({
  id, password, legacyData, registry, settings, createClient, mergeStore, domains = VAULT_DOMAINS, canonicalize = JSON.stringify,
  allowCreate = true,
} = {}) {
  assertDomainId(id, domains);
  if (!password) throw new Error(`Het wachtwoord voor ${id} ontbreekt.`);
  if (!registry?.[id]) throw new TypeError(`De kluisinstantie voor ${id} ontbreekt.`);
  if (typeof createClient !== 'function') throw new TypeError('De GitHub-client ontbreekt.');
  validateDomainPayload(legacyData, id, domains);

  const entry = registry[id];
  const remoteSettings = { ...settings, path: domains[id].path };
  const client = createClient(remoteSettings);
  const remote = await client.getFile();

  if (entry.vault.hasVault()) {
    if (!remote && !allowCreate) {
      throw new Error(`Het remote Core-bestand voor ${id} ontbreekt. De bestaande lokale kluis wordt niet automatisch opnieuw gepubliceerd.`);
    }
    try {
      await entry.vault.unlockWithPassword(password);
    } catch (unlockError) {
      // Een ander apparaat kan het wachtwoord hebben gewijzigd terwijl de DEK
      // gelijk bleef. Open dan de remote envelope met het nieuwe wachtwoord,
      // ontsleutel de oude lokale payload met diezelfde DEK en merge vóór sync.
      const vaultKey = entry.vault.KEYS?.vault;
      const storage = entry.storage || globalThis.localStorage;
      const localRaw = vaultKey && storage?.getItem?.(vaultKey);
      let localEnvelope = null;
      try { localEnvelope = localRaw ? JSON.parse(localRaw) : null; } catch { /* behoud unlockError */ }
      if (!remote || !localEnvelope) throw unlockError;
      await entry.vault.importEnvelope(remote.envelope, password);
      try {
        const localData = await entry.vault.decryptRemote(localEnvelope);
        entry.vault.setSyncMeta({ ...entry.vault.getSyncMeta(), sha: remote.sha, dirty: false });
        const remoteData = entry.vault.getData();
        const preserved = mergeDomainPayload(remoteData, localData, id, mergeStore, domains);
        if (canonicalize(preserved) !== canonicalize(remoteData)) await entry.vault.setData(preserved);
        await entry.vault.flush();
      } catch (error) {
        try { storage.setItem(vaultKey, localRaw); } finally { entry.vault.lock(); }
        if (error === unlockError) throw error;
        throw new Error('De lokale Core-kluis kon niet veilig met de remote kluis worden samengevoegd. De oorspronkelijke lokale kluis is hersteld.', { cause: error });
      }
    }
  } else if (remote) {
    await entry.vault.importEnvelope(remote.envelope, password);
    entry.vault.setSyncMeta({ ...entry.vault.getSyncMeta(), sha: remote.sha, dirty: false });
  } else {
    if (!allowCreate) {
      throw new Error(`Het Core-bestand voor ${id} ontbreekt; er wordt geen nieuwe kluis aangemaakt omdat de lokale legacybron niet meer beschikbaar is.`);
    }
    await entry.vault.create(password, clone(legacyData));
  }

  let current = entry.vault.getData();
  let merged = mergeDomainPayload(current, legacyData, id, mergeStore, domains);
  if (canonicalize(merged) !== canonicalize(current)) await entry.vault.setData(merged);
  await entry.vault.flush();

  const syncOptions = {
    settings: remoteSettings,
    merge: (local, incoming) => {
      // Normaal ontgrendelen mag bestaande gegevens bevatten. Controleer hier
      // alleen schema, domein en workspace-identiteit; de lege-startcontrole
      // hoort uitsluitend bij initializeEmptyDomain().
      validateDomainPayload(local, id, domains);
      validateDomainPayload(incoming, id, domains);
      return validateDomainPayload(
        mergeDomainPayload(local, incoming, id, mergeStore, domains),
        id,
        domains,
      );
    },
    // Ook bij een race na de eerste preflight mag sync nooit onverwachte data opnemen.
    // Bij normaal ontgrendelen mag de remote administratie bestaande records bevatten;
    // controleer de domein- en workspace-identiteit, maar dwing geen lege payload af.
    migrate: (incoming) => validateDomainPayload(incoming, id, domains),
    schemaVersion: CORE_DOMAIN_SCHEMA,
  };

  try {
    const result = await entry.sync.syncNow(syncOptions);
    return { id, result, data: entry.vault.getData(), path: remoteSettings.path };
  } catch (error) {
    if (!keyMismatch(error)) throw error;

    // Twee apparaten kunnen tegelijk het eerste bestand aanmaken. De remote
    // envelope die GitHub heeft geaccepteerd bepaalt dan de DEK voor dit domein.
    const winner = await client.getFile();
    if (!winner) throw error;
    const localSnapshot = clone(entry.vault.getData());
    await entry.vault.importEnvelope(winner.envelope, password);
    entry.vault.setSyncMeta({ ...entry.vault.getSyncMeta(), sha: winner.sha, dirty: false });
    current = entry.vault.getData();
    merged = mergeDomainPayload(current, localSnapshot, id, mergeStore, domains);
    if (canonicalize(merged) !== canonicalize(current)) await entry.vault.setData(merged);
    await entry.vault.flush();

    const result = await entry.sync.syncNow(syncOptions);
    return { id, result, data: entry.vault.getData(), path: remoteSettings.path, recoveredConcurrentCreate: true };
  }
}


/**
 * Controleert dat een Core-domein werkelijk leeg is op app-niveau.
 * Core mag daarnaast zijn eigen __pwaSync-apparaat-/verwijdermetadata bewaren.
 */
export function assertEmptyDomainPayload(payload, id, domains = VAULT_DOMAINS) {
  validateDomainPayload(payload, id, domains);
  if (payload.schema !== 2) throw new Error(`De kluis ${id} heeft een onbekend schema; er wordt niets gewijzigd.`);
  const allowed = [
    'items', 'del', 'paid', 'schema', 'domain', '__pwaSync',
    ...(id === 'shared' ? ['meta'] : []),
    ...(domains[id].workspaceId ? ['workspaceId'] : []),
  ];
  if (Object.keys(payload).some((key) => !allowed.includes(key))) {
    throw new Error(`De kluis ${id} bevat bestaande of onbekende gegevens. De lege start is afgebroken; niets is overschreven.`);
  }
  if (!Array.isArray(payload.items) || payload.items.length !== 0
    || !isRecord(payload.del) || Object.keys(payload.del).length !== 0
    || !isRecord(payload.paid) || Object.keys(payload.paid).length !== 0
    || (id === 'shared' ? payload.meta !== null : Object.hasOwn(payload, 'meta'))) {
    throw new Error(`De kluis ${id} is niet leeg. De lege start is afgebroken; bestaande gegevens zijn behouden.`);
  }
  if (Object.hasOwn(payload, '__pwaSync') && !isRecord(payload.__pwaSync)) {
    throw new Error(`De Core-synchronisatiemetadata van ${id} is ongeldig. Er is niets gewijzigd.`);
  }
  return payload;
}

/**
 * Maakt een lege kluis aan of sluit aan op een bestaande lege remote kluis.
 * De legacybestanden en legacy-state worden bewust nergens gelezen.
 */
async function decryptEnvelopeWithPassword(vault, envelope, password) {
  vault.validateEnvelope(envelope);
  const kek = await coreCrypto.passwordKey(password, coreCrypto.b64ToBytes(envelope.kdf.salt), envelope.kdf.iterations);
  let key;
  try { key = await coreCrypto.unwrapDataKey(envelope.wrappedKey, kek); }
  catch { throw new Error('Het wachtwoord voor de bestaande Core-kluis klopt niet. Er is niets gewijzigd.'); }
  try { return await coreCrypto.decryptJSON(envelope.payload, key); }
  catch { throw new Error('De bestaande Core-kluis kan niet veilig worden ontsleuteld. Er is niets gewijzigd.'); }
}

export async function initializeEmptyDomain({
  id, password, registry, settings, createClient, mergeStore, domains = VAULT_DOMAINS,
  openEnvelope = decryptEnvelopeWithPassword,
} = {}) {
  assertDomainId(id, domains);
  if (typeof password !== 'string' || password.length < 12) throw new Error(`Kies voor ${id} een nieuw wachtwoord van minstens 12 tekens.`);
  const entry = registry?.[id];
  if (!entry?.vault || !entry?.sync) throw new TypeError(`De kluisinstantie voor ${id} ontbreekt.`);
  if (typeof createClient !== 'function' || typeof mergeStore !== 'function') {
    throw new TypeError('De GitHub-client en Vaste Lasten-samenvoegfunctie zijn verplicht.');
  }

  const remoteSettings = { ...settings, path: domains[id].path };
  const client = createClient(remoteSettings);
  const remote = await client.getFile();
  const localExists = entry.vault.hasVault();

  if (localExists) {
    await entry.vault.unlockWithPassword(password);
    assertEmptyDomainPayload(entry.vault.getData(), id, domains);
    if (remote) {
      // Alleen dezelfde lokale datasleutel mag de remote inhoud inspecteren.
      // Een sleutelconflict stopt; we resetten of vervangen geen bestaande kluis.
      const remoteData = assertEmptyDomainPayload(
        await entry.vault.decryptRemote(remote.envelope), id, domains,
      );
      void remoteData;
    }
  } else if (remote) {
    // Inspecteer vóór import: een bestaande niet-lege kluis komt niet in lokale opslag terecht.
    assertEmptyDomainPayload(await openEnvelope(entry.vault, remote.envelope, password), id, domains);
    await entry.vault.importEnvelope(remote.envelope, password);
    assertEmptyDomainPayload(entry.vault.getData(), id, domains);
    entry.vault.setSyncMeta({ ...entry.vault.getSyncMeta(), sha: remote.sha, dirty: false });
  } else {
    const empty = {
      items: [], del: {}, paid: {},
      ...(id === 'shared' ? { meta: null } : {}),
      schema: 2, domain: domains[id].domain,
      ...(domains[id].workspaceId ? { workspaceId: domains[id].workspaceId } : {}),
    };
    await entry.vault.create(password, empty);
  }

  const syncOptions = {
    settings: remoteSettings,
    merge: (local, incoming) => mergeDomainPayload(local, incoming, id, mergeStore, domains),
    // Alleen de eerste lege start mag remote inhoud aannemen als deze nog leeg is.
    migrate: (incoming) => assertEmptyDomainPayload(incoming, id, domains),
    schemaVersion: CORE_DOMAIN_SCHEMA,
  };
  const result = await entry.sync.syncNow(syncOptions);
  await entry.vault.flush();
  assertEmptyDomainPayload(entry.vault.getData(), id, domains);

  const confirmed = await client.getFile();
  if (!confirmed) throw new Error(`GitHub heeft de lege kluis ${id} niet bevestigd. De lokale kluis is behouden; probeer opnieuw.`);
  assertEmptyDomainPayload(await entry.vault.decryptRemote(confirmed.envelope), id, domains);
  return { id, result, path: remoteSettings.path, confirmed: true };
}

/** Verhoogt alleen de minimumversie in het legacy gedeelde bestand; het envelope-formaat blijft legacy. */
export async function raiseLegacyUpdateBarrier({
  readLegacy, openLegacy, writeLegacy, minApp = '3.0.0',
  currentAppVersion = minApp, attempts = 4, compareVersions,
} = {}) {
  for (const name of ['readLegacy', 'openLegacy', 'writeLegacy', 'compareVersions']) {
    if (typeof ({ readLegacy, openLegacy, writeLegacy, compareVersions })[name] !== 'function') {
      throw new TypeError(`${name} ontbreekt voor de legacy-updatebarrière.`);
    }
  }
  for (let attempt = 0; attempt < attempts; attempt++) {
    const remote = await readLegacy();
    if (!remote?.env) throw new Error('Het bestaande gezamenlijke legacybestand ontbreekt; migratie is afgebroken.');
    const data = await openLegacy(remote.env);
    if (!isRecord(data)) throw new Error('Het gezamenlijke legacybestand bevat geen geldig gegevensobject.');
    if (data.minApp && compareVersions(data.minApp, currentAppVersion) > 0) {
      throw new Error(`De legacygegevens vereisen appversie ${data.minApp} of nieuwer.`);
    }
    // Behoud een bestaande, hogere minimumversie; verlaag de barrière nooit.
    const targetMinApp = data.minApp && compareVersions(data.minApp, minApp) > 0
      ? data.minApp
      : minApp;
    if (data.minApp && compareVersions(data.minApp, targetMinApp) === 0) {
      return { alreadyMarked: true, sha: remote.sha };
    }
    const next = { ...data, minApp: targetMinApp };
    const sha = await writeLegacy(next, remote.sha);
    if (sha) return { alreadyMarked: false, sha };
  }
  throw new Error('De updatebarrière kon na vier pogingen niet veilig worden bevestigd.');
}

/**
 * Migreert gedeeld + de actieve persoonlijke kluis. Bij gedeeltelijk succes
 * worden de reeds bevestigde resultaten teruggegeven; de legacybron blijft behouden.
 */
export async function migrateActiveDomains({
  state, getState, me, passwords, registry, settings, createClient, mergeStore, domains = VAULT_DOMAINS,
  legacySync, raiseBarrier,
} = {}) {
  if (!['p1', 'p2'].includes(me)) throw new TypeError('Persoon moet p1 of p2 zijn.');
  if (typeof legacySync !== 'function' || typeof raiseBarrier !== 'function') {
    throw new TypeError('De bestaande legacy-sync en updatebarrière zijn verplicht.');
  }
  await legacySync();
  await raiseBarrier();

  const latestState = typeof getState === 'function' ? getState() : state;
  const split = splitLegacyState(latestState, me, domains);
  const active = ['shared', `personal-${me}`];
  const results = {};
  for (const id of active) {
    try {
      results[id] = await openAndSyncDomain({
        id,
        password: passwords?.[id],
        legacyData: split[id],
        registry,
        settings,
        createClient,
        mergeStore,
        domains,
      });
    } catch (error) {
      return { complete: false, results, failedDomain: id, error };
    }
  }
  return { complete: true, results, legacySourceCanBeRetired: true };
}
