// Een wachtwoordwijziging mag nooit een lopende of mislukte opslag van de app
// verliezen (hersteld in PWA-Core v1.6.1). Uitsluitend synthetische gegevens.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createVasteLastenCore } from '../js/vastelasten-core.js';
import { createVault } from '../js/core/vault-factory.js';

const PASSWORDS = { shared: 'synthetic shared password', 'personal-p1': 'synthetic personal password' };
const NEXT = 'synthetic changed password';
const STORES = { shared: 'samen', 'personal-p1': 'eigen' };
const item = (id) => ({ id, name: 'Synthetische last ' + id, amount: 10, freq: 'm', u: 1 });
const mergeStore = (a, b) => {
  const items = new Map([...a.items, ...b.items].map((entry) => [entry.id, entry]));
  return { ...a, ...b, items: [...items.values()] };
};

function memoryStorage() {
  const values = new Map();
  return {
    failVault: false,
    get length() { return values.size; },
    key: (index) => [...values.keys()][index] ?? null,
    getItem: (key) => values.get(key) ?? null,
    removeItem: (key) => values.delete(key),
    setItem(key, value) {
      if (this.failVault && key.endsWith(':vault')) throw Object.assign(new Error('full'), { name: 'QuotaExceededError' });
      values.set(key, String(value));
    },
  };
}

/** Echte Core-kluizen in de app-runtime; alleen GitHub, sync en tabbladlock zijn nagebootst. */
async function setup(t) {
  const storage = memoryStorage();
  const core = createVasteLastenCore({
    storage, mergeStore, kdfIterations: 100000, workspaceId: crypto.randomUUID(),
    clientFactory: () => ({
      async checkRepo() { return { private: true, defaultBranch: 'main' }; },
      async getFile() { return { sha: 'synthetic', envelope: {} }; },
    }),
    factories: {
      createSync: ({ vault }) => ({ async syncNow() { await vault.flush(); return 'up-to-date'; } }),
      createSessionLock: () => ({ async acquireSessionLock() { return { async release() {} }; } }),
    },
  });
  t.after(() => core.dispose());
  const created = await core.initializeEmptyLocal({ me: 'p1', passwords: PASSWORDS });
  assert.equal(created.complete, true, created.error?.message);
  await core.connect({ owner: 'synthetic', repo: 'synthetic', token: 'synthetic' });
  return { core, storage };
}

/** Opent de opgeslagen kluis zoals na een herstart van de app. */
async function reopen(core, storage, id, password) {
  const copy = memoryStorage();
  const vault = createVault({ storage: copy, storagePrefix: 'password-change-reopen', kdfIterations: 100000 });
  copy.setItem(vault.KEYS.vault, storage.getItem(core.getRegistry()[id].vault.KEYS.vault));
  try {
    await vault.unlockWithPassword(password);
    return vault.getData().items.map((entry) => entry.id);
  } finally { await vault.dispose(); }
}

function withItem(core, id, itemId) {
  const state = core.getState();
  state[STORES[id]].items.push(item(itemId));
  return state;
}

for (const id of Object.keys(STORES)) {
  test('wachtwoord wijzigen tijdens een lopende opslag bewaart de nieuwe last: ' + id, async (t) => {
    const { core, storage } = await setup(t);
    const vault = core.getRegistry()[id].vault;
    const encrypt = crypto.subtle.encrypt;
    t.after(() => { crypto.subtle.encrypt = encrypt; });
    // Houd de versleuteling vast totdat de wachtwoordwijziging is begonnen.
    let release;
    const held = new Promise((resolve) => { release = resolve; });
    crypto.subtle.encrypt = async (...args) => {
      const result = await encrypt.apply(crypto.subtle, args);
      await held;
      return result;
    };
    const saving = core.persistState(withItem(core, id, 'tijdens-opslag'));
    while (!vault.getStorageStatus().pending) await new Promise((resolve) => setTimeout(resolve, 1));
    const changing = core.changePassword(id, PASSWORDS[id], NEXT);
    while (!vault.getSyncMeta().keyDirty) await new Promise((resolve) => setTimeout(resolve, 1));
    release();
    await Promise.all([saving, changing]);
    await core.flushLocal();
    assert.deepEqual(await reopen(core, storage, id, NEXT), ['tijdens-opslag']);
    await assert.rejects(reopen(core, storage, id, PASSWORDS[id]), { name: 'WrongPasswordError' });
  });

  test('wachtwoord wijzigen na een mislukte opslag bewaart de nieuwe last: ' + id, async (t) => {
    t.mock.method(console, 'error', () => {});
    const { core, storage } = await setup(t);
    storage.failVault = true;
    await assert.rejects(core.persistState(withItem(core, id, 'na-fout')));
    storage.failVault = false;
    await core.changePassword(id, PASSWORDS[id], NEXT);
    assert.deepEqual(await reopen(core, storage, id, NEXT), ['na-fout']);
    // Een geslaagde volledige opslag wist de eerdere app-fout, zodat afsluiten mag.
    await core.persistState(core.getState());
  });
}
