import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { createVasteLastenCore } from '../js/vastelasten-core.js';
import { createVaultDomains } from '../js/multi-vault-adapter.js';
import {
  randomBytes, bytesToB64, b64ToBytes, generateDataKey, passwordKey,
  wrapDataKey, unwrapDataKey, encryptJSON, decryptJSON,
} from '../js/core/crypto.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const clone = (value) => structuredClone(value);
const domainFor = (prefix) => prefix.endsWith('-shared')
  ? 'shared'
  : prefix.endsWith('-personal-p1') || prefix.endsWith('-p1') ? 'personal-p1' : 'personal-p2';
const mergeStore = (a, b) => ({
  ...a, ...b,
  items: [...(a.items || []), ...(b.items || [])],
  del: { ...(a.del || {}), ...(b.del || {}) },
  paid: { ...(a.paid || {}), ...(b.paid || {}) },
});

async function makeEnvelope(password, data) {
  const salt = randomBytes(16);
  const kdf = { name: 'PBKDF2-SHA256', iterations: 1000, salt: bytesToB64(salt) };
  const kek = await passwordKey(password, salt, kdf.iterations);
  const key = await generateDataKey();
  return {
    format: 'pwa-vault', version: 1, kdf,
    wrappedKey: await wrapDataKey(key, kek),
    payload: await encryptJSON(data, key),
    updatedAt: Date.now(),
  };
}

async function openEnvelope(envelope, password) {
  const kek = await passwordKey(password, b64ToBytes(envelope.kdf.salt), envelope.kdf.iterations);
  const key = await unwrapDataKey(envelope.wrappedKey, kek);
  return { key, data: await decryptJSON(envelope.payload, key) };
}

function runtimeHarness({ remoteFiles = new Map(), failUploadPath = null, workspaceId = 'default' } = {}) {
  const localStorageFor = () => {
    const map = new Map();
    return {
      getItem: (key) => map.get(key) ?? null,
      setItem: (key, value) => map.set(key, String(value)),
      removeItem: (key) => map.delete(key),
      key: (index) => [...map.keys()][index] ?? null,
      get length() { return map.size; },
    };
  };
  const localStorage = localStorageFor();
  const vaults = {};
  const syncCalls = [];
  const events = [];
  const deviceBiometricCalls = [];
  let nextSha = 0;
  let failPath = failUploadPath;

  const factories = {
    createVault: ({ storagePrefix }) => {
      const id = domainFor(storagePrefix);
      let envelope = null, dataKey = null, data = null, meta = { sha: null, dirty: false };
      const vault = {
        KEYS: { vault: storagePrefix + ':vault' },
        hasVault: () => !!envelope,
        isUnlocked: () => !!dataKey,
        validateEnvelope(env) {
          if (!env || env.format !== 'pwa-vault' || !env.kdf || !env.wrappedKey || !env.payload) {
            throw new Error('invalid envelope');
          }
        },
        async create(password, initial) {
          if (envelope) throw new Error('already exists');
          envelope = await makeEnvelope(password, initial);
          const opened = await openEnvelope(envelope, password);
          dataKey = opened.key; data = opened.data; meta = { sha: null, dirty: true };
          events.push(id + ':create');
        },
        async unlockWithPassword(password) {
          if (!envelope) throw new Error('missing local vault');
          const opened = await openEnvelope(envelope, password);
          dataKey = opened.key; data = opened.data;
          events.push(id + ':unlock');
        },
        async importEnvelope(env, password) {
          const opened = await openEnvelope(env, password);
          envelope = clone(env); dataKey = opened.key; data = opened.data;
          events.push(id + ':import');
        },
        async decryptRemote(env) {
          if (!dataKey) throw new Error('locked');
          return decryptJSON(env.payload, dataKey);
        },
        getData: () => clone(data),
        getEnvelope: () => clone(envelope),
        getSyncMeta: () => ({ ...meta }),
        setSyncMeta: (next) => { meta = { ...next }; },
        getStorageStatus: () => ({ pending: false, lastError: null }),
        async flush() {},
        async reset() {
          envelope = null; dataKey = null; data = null; meta = { sha: null, dirty: false };
          events.push(id + ':reset');
        },
        lock() { dataKey = null; data = null; events.push(id + ':lock'); },
        async dispose() { this.lock(); },
        getDataKey: () => dataKey,
        getRevision: () => 1,
        getPersistedRevision: () => 1,
        markSynced(sha) { meta = { ...meta, sha, dirty: false }; },
        getSyncDevices: () => [],
        async deactivateSyncDevice() {},
        reconcileRestoredBackup: (value) => clone(value),
        async setData(next) {
          data = clone(next);
          envelope = { ...envelope, payload: await encryptJSON(data, dataKey), updatedAt: Date.now() };
          meta = { ...meta, dirty: true };
        },
      };
      vaults[id] = vault;
      return vault;
    },
    createSync: ({ vault }) => ({
      async syncNow(options) {
        const path = options.settings.path;
        syncCalls.push(path);
        if (path === failPath) { failPath = null; throw new Error('synthetic upload failure'); }
        const remote = remoteFiles.get(path);
        const meta = vault.getSyncMeta();
        if (!remote) {
          const sha = 'sha-' + (++nextSha);
          remoteFiles.set(path, { sha, envelope: vault.getEnvelope() });
          vault.markSynced(sha);
          return 'uploaded';
        }
        if (remote.sha === meta.sha) {
          if (meta.dirty) {
            const sha = 'sha-' + (++nextSha);
            remoteFiles.set(path, { sha, envelope: vault.getEnvelope() });
            vault.markSynced(sha);
            return 'uploaded';
          }
          await vault.decryptRemote(remote.envelope);
          return 'up-to-date';
        }
        const incoming = await vault.decryptRemote(remote.envelope);
        if (meta.dirty) {
          await vault.setData(options.merge(vault.getData(), incoming));
        } else {
          await vault.setData(options.migrate(incoming));
        }
        const sha = 'sha-' + (++nextSha);
        remoteFiles.set(path, { sha, envelope: vault.getEnvelope() });
        vault.markSynced(sha);
        return 'merged';
      },
    }),
    createSessionLock: ({ storagePrefix }) => ({
      async acquireSessionLock() {
        const id = domainFor(storagePrefix);
        events.push(id + ':acquire');
        return { release: async () => events.push(id + ':release') };
      },
    }),
    createBiometric: () => ({
      async unlock() { throw new Error('not used'); },
      async enroll() {},
      async enrollExisting() {},
      isEnrolled: () => false,
    }),
    createDeviceBiometric: (options) => {
      deviceBiometricCalls.push(options);
      return { isEnrolled: () => false, disable() {} };
    },
  };
  const clientFactory = (settings) => ({
    async checkRepo() { return { private: true, defaultBranch: 'main' }; },
    async getFile() { return clone(remoteFiles.get(settings.path) || null); },
  });
  const core = createVasteLastenCore({ storage: localStorage, mergeStore, clientFactory, factories, workspaceId });
  return { core, remoteFiles, vaults, syncCalls, events, deviceBiometricCalls };
}

const connection = { owner: 'synthetic-owner', repo: 'synthetic-private-repo', token: 'synthetic-token' };
const passwords = {
  shared: 'new-shared-password',
  'personal-p1': 'new-p1-password',
  'personal-p2': 'new-p2-password',
};

test('runtime: eerste apparaat maakt shared + eigen lege kluis aan, niet de kluis van de ander', async () => {
  const h = runtimeHarness();
  const result = await h.core.initializeEmpty({ me: 'p1', passwords, settings: connection });
  assert.equal(result.complete, true);
  assert.deepEqual([...h.remoteFiles.keys()].sort(), [
    'pwa-core-v1/eigen-p1.json', 'pwa-core-v1/samen.json',
  ]);
  assert.deepEqual(result.state.samen.items, []);
  assert.deepEqual(result.state.eigen.items, []);
  assert.equal(h.vaults['personal-p2'].hasVault(), false);
  await h.core.lock();
});

test('runtime: tweede apparaat sluit aan op shared en maakt alleen personal-p2 aan', async () => {
  const first = runtimeHarness();
  await first.core.initializeEmpty({ me: 'p1', passwords, settings: connection });
  await first.core.lock();

  const originalShared = clone(first.remoteFiles.get('pwa-core-v1/samen.json'));
  const second = runtimeHarness({ remoteFiles: first.remoteFiles });
  const result = await second.core.initializeEmpty({ me: 'p2', passwords, settings: connection });

  assert.equal(result.complete, true);
  assert.deepEqual([...second.remoteFiles.keys()].sort(), [
    'pwa-core-v1/eigen-p1.json', 'pwa-core-v1/eigen-p2.json', 'pwa-core-v1/samen.json',
  ]);
  assert.deepEqual(second.remoteFiles.get('pwa-core-v1/samen.json'), originalShared);
  assert.equal(second.events.includes('personal-p1:acquire'), false);
  assert.equal(second.vaults['personal-p1'].hasVault(), false);
  assert.deepEqual(result.state.samen.items, []);
  assert.deepEqual(result.state.eigen.items, []);
  await second.core.lock();
});

test('runtime: gedeeltelijk succes blijft behouden en lege start kan veilig worden hervat', async () => {
  const shared = new Map();
  const first = runtimeHarness({ remoteFiles: shared, failUploadPath: 'pwa-core-v1/eigen-p1.json' });
  const partial = await first.core.initializeEmpty({ me: 'p1', passwords, settings: connection });
  assert.equal(partial.complete, false);
  assert.equal(partial.failedDomain, 'personal-p1');
  assert.ok(shared.has('pwa-core-v1/samen.json'));
  assert.equal(shared.has('pwa-core-v1/eigen-p1.json'), false);
  assert.ok(first.vaults['personal-p1'].hasVault());

  // Hetzelfde runtimeobject en dezelfde lokale opslag worden hervat.
  const resumed = await first.core.initializeEmpty({ me: 'p1', passwords, settings: connection });
  assert.equal(resumed.complete, true);
  assert.ok(shared.has('pwa-core-v1/eigen-p1.json'));
  await first.core.lock();
});


test('runtime: lokale lege Core-kluizen werken zonder GitHub-client of synchronisatie', async () => {
  const h = runtimeHarness();
  const result = await h.core.initializeEmptyLocal({ me: 'p1', passwords });
  assert.equal(result.complete, true);
  assert.equal(result.localOnly, true);
  assert.deepEqual(h.syncCalls, []);
  assert.equal(h.remoteFiles.size, 0);
  assert.equal(h.vaults.shared.hasVault(), true);
  assert.equal(h.vaults['personal-p1'].hasVault(), true);
  assert.equal(h.vaults['personal-p2'].hasVault(), false);
  assert.deepEqual(result.state.samen.items, []);
  assert.deepEqual(result.state.eigen.items, []);
  await h.core.lock();

  const reopened = await h.core.unlockLocal({
    me: 'p1',
    passwords: { shared: passwords.shared, 'personal-p1': passwords['personal-p1'] },
  });
  assert.deepEqual(reopened.samen.items, []);
  assert.deepEqual(reopened.eigen.items, []);
  await h.core.lock();
});

test('syncdetails blijven beperkt tot de twee actieve kluizen en huidige workspace', async () => {
  const first = runtimeHarness({ workspaceId: '11111111-1111-4111-8111-111111111111' });
  const second = runtimeHarness({ workspaceId: '22222222-2222-4222-8222-222222222222' });
  await first.core.initializeEmptyLocal({ me: 'p1', passwords });
  await second.core.initializeEmptyLocal({ me: 'p2', passwords });
  first.vaults.shared.setSyncMeta({ lastSyncAt: 123, dirty: true });
  first.vaults['personal-p2'].setSyncMeta({ lastSyncAt: 999, dirty: true });
  first.vaults['personal-p1'].getStorageStatus = () => ({ pending: true, lastError: { message: 'synthetisch' } });

  assert.deepEqual(first.core.getSyncDetails(), [
    { scope: 'shared', configured: false, lastConfirmedAt: 123, dirty: true, pendingStorage: false, storageError: false },
    { scope: 'personal', configured: false, lastConfirmedAt: null, dirty: true, pendingStorage: true, storageError: true },
  ]);
  assert.deepEqual(second.core.getSyncDetails().map(row => row.lastConfirmedAt), [null, null]);
  await first.core.lock();
  assert.throws(() => first.core.getSyncDetails(), /vergrendeld/);
  await second.core.lock();
});

test('runtime: lokale lege start weigert niet-lege bestaande kluis en overschrijft niets', async () => {
  const h = runtimeHarness();
  const vault = h.vaults.shared;
  await vault.create(passwords.shared, {
    items: [{ id: 'keep-me', name: 'Bestaand record' }],
    del: {}, paid: {}, meta: null, schema: 2, domain: 'shared',
  });
  const result = await h.core.initializeEmptyLocal({ me: 'p1', passwords });
  assert.equal(result.complete, false);
  assert.equal(result.failedDomain, 'shared');
  await vault.unlockWithPassword(passwords.shared);
  assert.equal(vault.getData().items[0].id, 'keep-me');
  await h.core.lock();
});


test('runtime: lokale kluizen publiceren hun bestaande gegevens versleuteld naar GitHub', async () => {
  const h = runtimeHarness();
  await h.core.initializeEmptyLocal({ me: 'p1', passwords });
  const state = h.core.getState();
  state.samen.items.push({ id: 'shared-record', name: 'Gezamenlijke last' });
  state.eigen.items.push({ id: 'private-record', name: 'Eigen last' });
  await h.core.persistState(state);

  const result = await h.core.publishLocal({
    me: 'p1', passwords: { shared: passwords.shared, 'personal-p1': passwords['personal-p1'] }, settings: connection,
  });
  assert.equal(result.complete, true);
  assert.deepEqual([...h.remoteFiles.keys()].sort(), ['pwa-core-v1/eigen-p1.json', 'pwa-core-v1/samen.json']);
  assert.deepEqual((await h.vaults.shared.decryptRemote(h.remoteFiles.get('pwa-core-v1/samen.json').envelope)).items.map(x => x.id), ['shared-record']);
  assert.deepEqual((await h.vaults['personal-p1'].decryptRemote(h.remoteFiles.get('pwa-core-v1/eigen-p1.json').envelope)).items.map(x => x.id), ['private-record']);
  await h.core.lock();
});

test('runtime: onbekend bestaand remote bestand wordt geweigerd zonder overschrijven', async () => {
  const remoteFiles = new Map([['pwa-core-v1/samen.json', { sha: 'foreign-sha', envelope: { format: 'foreign' } }]]);
  const h = runtimeHarness({ remoteFiles });
  await h.core.initializeEmptyLocal({ me: 'p1', passwords });
  const before = clone(remoteFiles.get('pwa-core-v1/samen.json'));
  const result = await h.core.publishLocal({
    me: 'p1', passwords: { shared: passwords.shared, 'personal-p1': passwords['personal-p1'] }, settings: connection,
  });
  assert.equal(result.complete, false);
  assert.match(result.error.message, /bestaat al|hoort niet aantoonbaar/);
  assert.deepEqual(remoteFiles.get('pwa-core-v1/samen.json'), before);
  assert.equal(remoteFiles.has('pwa-core-v1/eigen-p1.json'), false);
});

test('runtime: verkeerd wachtwoord publiceert geen enkel bestand', async () => {
  const h = runtimeHarness();
  await h.core.initializeEmptyLocal({ me: 'p1', passwords });
  const result = await h.core.publishLocal({
    me: 'p1', passwords: { shared: passwords.shared, 'personal-p1': 'wrong-password' }, settings: connection,
  });
  assert.equal(result.complete, false);
  assert.equal(h.remoteFiles.size, 0);
});

test('runtime: gedeeltelijke publicatie kan veilig worden hervat', async () => {
  const h = runtimeHarness({ failUploadPath: 'pwa-core-v1/eigen-p1.json' });
  await h.core.initializeEmptyLocal({ me: 'p1', passwords });
  const first = await h.core.publishLocal({
    me: 'p1', passwords: { shared: passwords.shared, 'personal-p1': passwords['personal-p1'] }, settings: connection,
  });
  assert.equal(first.complete, false);
  assert.equal(first.failedDomain, 'personal-p1');
  assert.equal(h.remoteFiles.has('pwa-core-v1/samen.json'), true);
  assert.equal(h.remoteFiles.has('pwa-core-v1/eigen-p1.json'), false);

  const resumed = await h.core.publishLocal({
    me: 'p1', passwords: { shared: passwords.shared, 'personal-p1': passwords['personal-p1'] }, settings: connection,
  });
  assert.equal(resumed.complete, true);
  assert.equal(h.remoteFiles.has('pwa-core-v1/eigen-p1.json'), true);
  await h.core.lock();
});

test('runtime: nieuw apparaat koppelt bestaande gedeelde kluis en maakt alleen eigen ontbrekende kluis aan', async () => {
  const first = runtimeHarness();
  const created = await first.core.initializeEmpty({ me: 'p1', passwords, settings: connection });
  const shared = clone(first.remoteFiles.get('pwa-core-v1/samen.json'));
  await first.core.lock();

  const second = runtimeHarness({ remoteFiles: first.remoteFiles });
  const result = await second.core.connectExisting({
    me: 'p2',
    passwords: { shared: passwords.shared, 'personal-p2': passwords['personal-p2'] },
    settings: connection,
  });
  assert.equal(result.complete, true);
  assert.deepEqual(second.remoteFiles.get('pwa-core-v1/samen.json'), shared);
  assert.equal(second.vaults['personal-p1'].hasVault(), false);
  assert.equal(second.vaults['personal-p2'].hasVault(), true);
  assert.deepEqual([...second.remoteFiles.keys()].sort(), [
    'pwa-core-v1/eigen-p1.json', 'pwa-core-v1/eigen-p2.json', 'pwa-core-v1/samen.json',
  ]);
  await second.core.lock();
});

test('runtime: koppelen van bestaand Core-bestand met inhoud importeert gegevens ongewijzigd', async () => {
  const first = runtimeHarness();
  await first.core.initializeEmpty({ me: 'p1', passwords, settings: connection });
  const state = first.core.getState();
  state.samen.items.push({ id: 'already-there', name: 'Bestaande last' });
  await first.core.persistState(state);
  await first.core.sync();
  const expected = clone(first.remoteFiles.get('pwa-core-v1/samen.json'));
  await first.core.lock();

  const second = runtimeHarness({ remoteFiles: first.remoteFiles });
  const result = await second.core.connectExisting({
    me: 'p1',
    passwords: { shared: passwords.shared, 'personal-p1': passwords['personal-p1'] },
    settings: connection,
  });
  assert.equal(result.complete, true);
  assert.deepEqual(second.core.getState().samen.items.map(x => x.id), ['already-there']);
  assert.deepEqual(second.remoteFiles.get('pwa-core-v1/samen.json'), expected);
  await second.core.lock();
});


test('runtime: nieuw apparaat weigert een te kort of gedeeld wachtwoord voor een nieuwe persoonlijke kluis', async () => {
  const first = runtimeHarness();
  await first.core.initializeEmpty({ me: 'p1', passwords, settings: connection });
  await first.core.lock();

  const short = runtimeHarness({ remoteFiles: first.remoteFiles });
  const rejectedShort = await short.core.connectExisting({
    me: 'p2',
    passwords: { shared: passwords.shared, 'personal-p2': 'te-kort' },
    settings: connection,
  });
  assert.equal(rejectedShort.complete, false);
  assert.match(rejectedShort.error.message, /minstens 12 tekens/);
  assert.equal(short.remoteFiles.has('pwa-core-v1/eigen-p2.json'), false);

  const same = runtimeHarness({ remoteFiles: first.remoteFiles });
  const rejectedSame = await same.core.connectExisting({
    me: 'p2',
    passwords: { shared: passwords.shared, 'personal-p2': passwords.shared },
    settings: connection,
  });
  assert.equal(rejectedSame.complete, false);
  assert.match(rejectedSame.error.message, /ander wachtwoord/);
  assert.equal(same.remoteFiles.has('pwa-core-v1/eigen-p2.json'), false);
});


test('runtime: dispose geeft alle workspacegebonden vault-instanties vrij zonder gegevens te wissen', async () => {
  const h = runtimeHarness({ workspaceId: '55555555-5555-4555-8555-555555555555' });
  const created = await h.core.initializeEmptyLocal({ me: 'p1', passwords });
  assert.equal(created.complete, true);
  const before = Object.fromEntries(Object.entries(h.vaults).map(([id, vault]) => [id, vault.hasVault()]));
  await h.core.dispose();
  assert.deepEqual(Object.fromEntries(Object.entries(h.vaults).map(([id, vault]) => [id, vault.hasVault()])), before);
  assert.equal(h.events.filter(event => event.endsWith(':lock')).length >= 3, true);
});

test('runtime: expliciete lokale reset wist alle drie lokale Core-kluizen, behoudt GitHub en laat een nieuwe lege start toe', async () => {
  const h = runtimeHarness();
  const first = await h.core.initializeEmpty({ me: 'p1', passwords, settings: connection });
  assert.equal(first.complete, true);
  assert.equal(h.vaults.shared.hasVault(), true);
  assert.equal(h.vaults['personal-p1'].hasVault(), true);
  const remoteBefore = [...h.remoteFiles.entries()].map(([path, value]) => [path, clone(value)]);

  await h.core.lock();
  await h.core.resetLocalVaults();

  assert.equal(h.vaults.shared.hasVault(), false);
  assert.equal(h.vaults['personal-p1'].hasVault(), false);
  assert.equal(h.vaults['personal-p2'].hasVault(), false);
  assert.deepEqual([...h.remoteFiles.entries()], remoteBefore);

  const nextPasswords = {
    shared: 'another-new-shared-password',
    'personal-p1': 'another-new-personal-password',
    'personal-p2': 'another-new-p2-password',
  };
  const second = await h.core.initializeEmptyLocal({ me: 'p1', passwords: nextPasswords });
  assert.equal(second.complete, true);
  assert.deepEqual(second.state.samen.items, []);
  assert.deepEqual(second.state.eigen.items, []);
  await h.core.lock();
});


test('workspaces: bestaande standaardpaden blijven exact behouden en benoemde werkruimten krijgen eigen namespaces', () => {
  const legacy = createVaultDomains();
  const first = createVaultDomains({ workspaceId: '11111111-1111-4111-8111-111111111111' });
  const second = createVaultDomains({ workspaceId: '22222222-2222-4222-8222-222222222222' });

  assert.equal(legacy.shared.storagePrefix, 'vaste-lasten-shared');
  assert.equal(legacy.shared.path, 'pwa-core-v1/samen.json');
  assert.equal(legacy['personal-p1'].path, 'pwa-core-v1/eigen-p1.json');
  assert.notEqual(first.shared.storagePrefix, second.shared.storagePrefix);
  assert.notEqual(first.shared.path, second.shared.path);
  assert.equal(first.shared.path, 'workspaces/11111111-1111-4111-8111-111111111111/pwa-core-v1/samen.json');
  assert.equal(first.shared.workspaceId, '11111111-1111-4111-8111-111111111111');
});

test('workspaces: twee online administraties in dezelfde repository schrijven naar gescheiden bestanden', async () => {
  const remoteFiles = new Map();
  const first = runtimeHarness({ remoteFiles, workspaceId: '11111111-1111-4111-8111-111111111111' });
  const second = runtimeHarness({ remoteFiles, workspaceId: '22222222-2222-4222-8222-222222222222' });

  const a = await first.core.initializeEmpty({ me: 'p1', passwords, settings: connection });
  const b = await second.core.initializeEmpty({ me: 'p1', passwords, settings: connection });

  assert.equal(a.complete, true);
  assert.equal(b.complete, true);
  assert.equal(remoteFiles.size, 4);
  assert.ok(remoteFiles.has('workspaces/11111111-1111-4111-8111-111111111111/pwa-core-v1/samen.json'));
  assert.ok(remoteFiles.has('workspaces/22222222-2222-4222-8222-222222222222/pwa-core-v1/samen.json'));
  assert.ok(remoteFiles.has('workspaces/11111111-1111-4111-8111-111111111111/pwa-core-v1/eigen-p1.json'));
  assert.ok(remoteFiles.has('workspaces/22222222-2222-4222-8222-222222222222/pwa-core-v1/eigen-p1.json'));
  assert.equal(first.vaults.shared.hasVault(), true);
  assert.equal(second.vaults.shared.hasVault(), true);
  await first.core.lock();
  await second.core.lock();
});


test('workspaces: online ontgrendelen haalt latere niet-lege remote wijzigingen op', async () => {
  const remoteFiles = new Map();
  const workspaceId = '44444444-4444-4444-8444-444444444444';
  const first = runtimeHarness({ remoteFiles, workspaceId });
  const created = await first.core.initializeEmpty({ me: 'p1', passwords, settings: connection });
  assert.equal(created.complete, true);
  let state = first.core.getState();
  state.samen.items.push({ id: 'first-record', name: 'Eerste record' });
  await first.core.persistState(state);
  await first.core.sync();
  await first.core.lock();

  const second = runtimeHarness({ remoteFiles, workspaceId });
  const joined = await second.core.connectExisting({
    me: 'p1',
    passwords: { shared: passwords.shared, 'personal-p1': passwords['personal-p1'] },
    settings: connection,
  });
  assert.equal(joined.complete, true);
  await second.core.lock();

  await first.core.unlock({
    me: 'p1',
    passwords: { shared: passwords.shared, 'personal-p1': passwords['personal-p1'] },
    settings: connection,
  });
  state = first.core.getState();
  state.samen.items.push({ id: 'second-record', name: 'Tweede record' });
  await first.core.persistState(state);
  await first.core.sync();
  await first.core.lock();

  const reopened = await second.core.unlock({
    me: 'p1',
    passwords: { shared: passwords.shared, 'personal-p1': passwords['personal-p1'] },
    settings: connection,
  });
  assert.deepEqual([...new Set(reopened.samen.items.map(item => item.id))].sort(), ['first-record', 'second-record']);
  await second.core.lock();
});

test('workspaces: een verkeerde kluiscode kan geen andere online administratie openen of overschrijven', async () => {
  const remoteFiles = new Map();
  const owner = runtimeHarness({ remoteFiles, workspaceId: '11111111-1111-4111-8111-111111111111' });
  const created = await owner.core.initializeEmpty({ me: 'p1', passwords, settings: connection });
  assert.equal(created.complete, true);
  const before = [...remoteFiles.entries()].map(([path, value]) => [path, clone(value)]);

  const wrongCode = runtimeHarness({ remoteFiles, workspaceId: '22222222-2222-4222-8222-222222222222' });
  const result = await wrongCode.core.connectExisting({
    me: 'p1',
    passwords: { shared: passwords.shared, 'personal-p1': passwords['personal-p1'] },
    settings: connection,
  });

  assert.equal(result.complete, false);
  assert.match(result.error.message, /gedeelde PWA-Core-kluis ontbreekt/);
  assert.deepEqual([...remoteFiles.entries()], before);
  await owner.core.lock();
});


test('workspaces: een remote envelope uit een andere workspace wordt geweigerd, ook bij hetzelfde wachtwoord', async () => {
  const remoteFiles = new Map();
  const ownerId = '11111111-1111-4111-8111-111111111111';
  const wrongId = '22222222-2222-4222-8222-222222222222';
  const owner = runtimeHarness({ remoteFiles, workspaceId: ownerId });
  const created = await owner.core.initializeEmpty({ me: 'p1', passwords, settings: connection });
  assert.equal(created.complete, true);

  // Simuleer een bestand dat onder de verkeerde workspace-namespace terechtkomt.
  // De wachtwoorden zijn identiek; alleen de versleutelde workspace-identiteit kan dit onderscheiden.
  for (const [domainFile, ownerFile] of [
    ['samen.json', 'samen.json'],
    ['eigen-p1.json', 'eigen-p1.json'],
  ]) {
    remoteFiles.set(
      `workspaces/${wrongId}/pwa-core-v1/${domainFile}`,
      clone(remoteFiles.get(`workspaces/${ownerId}/pwa-core-v1/${ownerFile}`)),
    );
  }
  const before = [...remoteFiles.entries()].map(([path, value]) => [path, clone(value)]);
  const impostor = runtimeHarness({ remoteFiles, workspaceId: wrongId });
  const result = await impostor.core.connectExisting({
    me: 'p1',
    passwords: { shared: passwords.shared, 'personal-p1': passwords['personal-p1'] },
    settings: connection,
  });

  assert.equal(result.complete, false);
  assert.match(result.error.message, /andere administratie/);
  assert.deepEqual([...remoteFiles.entries()], before);
  await owner.core.lock();
});

test('workspaces: standaardadministratie behoudt bestaande passkey-identificaties en extra administraties krijgen eigen identificaties', () => {
  const legacy = runtimeHarness();
  const workspaceId = '33333333-3333-4333-8333-333333333333';
  const named = runtimeHarness({ workspaceId });

  legacy.core.isBiometricEnrolled('p1');
  named.core.isBiometricEnrolled('p1');

  assert.equal(legacy.deviceBiometricCalls[0].storagePrefix, 'vaste-lasten-device-p1');
  assert.deepEqual(legacy.deviceBiometricCalls[0].allowedUserHandlePrefixes, [
    'vaste-lasten-shared', 'vaste-lasten-personal-p1',
  ]);
  assert.equal(named.deviceBiometricCalls[0].storagePrefix, `vaste-lasten-${workspaceId}-device-p1`);
  assert.deepEqual(named.deviceBiometricCalls[0].allowedUserHandlePrefixes, [
    `vaste-lasten-${workspaceId}-shared`, `vaste-lasten-${workspaceId}-personal-p1`,
  ]);
});
