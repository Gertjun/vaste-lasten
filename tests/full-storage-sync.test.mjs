// Een apparaat met volle opslag mag na heropenen nooit zijn oude stand over
// nieuwere gegevens op GitHub zetten (fout 47, hersteld in PWA-Core v1.6.2).
// Uitsluitend synthetische gegevens; GitHub en de tabbladvergrendeling zijn nagebootst.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createVasteLastenCore } from '../js/vastelasten-core.js';

const PASSWORDS = { shared: 'synthetic shared password', 'personal-p1': 'synthetic personal password' };
const SETTINGS = { owner: 'synthetic', repo: 'synthetic', branch: 'main', token: 'synthetic' };
const STORES = { shared: 'samen', 'personal-p1': 'eigen' };
const items = (count) => Array.from({ length: count }, (_, i) => ({ id: 'last-' + i, name: 'Synthetische last ' + i, amount: 10, freq: 'm', u: 1 }));
const mergeStore = (a, b) => {
  const merged = new Map([...a.items, ...b.items].map((entry) => [entry.id, entry]));
  return { ...a, ...b, items: [...merged.values()] };
};

/** Zoals localStorage: wat niet past mislukt en de oude waarde blijft staan. */
function memoryStorage(entries = []) {
  const values = new Map(entries);
  const size = (skip) => [...values].reduce((sum, [key, value]) => key === skip ? sum : sum + key.length + value.length, 0);
  return {
    limit: Infinity,
    get length() { return values.size; },
    key: (index) => [...values.keys()][index] ?? null,
    getItem: (key) => values.get(key) ?? null,
    removeItem: (key) => values.delete(key),
    setItem(key, value) {
      if (size(key) + key.length + String(value).length > this.limit) throw Object.assign(new Error('full'), { name: 'QuotaExceededError' });
      values.set(key, String(value));
    },
    entries: () => [...values],
    /** Nog ruimte voor kleine instellingen, niet voor een grotere kluis. */
    fill() { this.limit = size() + 300; },
  };
}

function github(t) {
  const files = new Map();
  let revision = 0;
  t.mock.method(globalThis, 'fetch', async (input, init = {}) => {
    const path = decodeURIComponent(new URL(input).pathname.split('/contents/')[1] ?? '');
    if (!path) return Response.json({ private: true, default_branch: 'main' });
    const file = files.get(path);
    if (init.method === 'PUT') {
      const body = JSON.parse(init.body);
      if ((body.sha ?? null) !== (file?.sha ?? null)) return new Response('{}', { status: 409 });
      const sha = 'sha-' + ++revision;
      files.set(path, { sha, envelope: JSON.parse(Buffer.from(body.content, 'base64').toString()) });
      return Response.json({ content: { sha } });
    }
    if (!file) return new Response('{}', { status: 404 });
    return Response.json({ sha: file.sha, encoding: 'base64', content: Buffer.from(JSON.stringify(file.envelope)).toString('base64') });
  });
  return files;
}

/** Scenario: GitHub heeft 205 lasten; apparaat B heeft er 5 en zijn opslag is vol. */
async function fullDevice(t, id) {
  t.mock.method(console, 'error', () => {});
  const files = github(t);
  const workspaceId = crypto.randomUUID();
  const live = new Set();
  const dispose = async (core) => { if (live.delete(core)) await core.dispose().catch(() => {}); };
  t.after(async () => { for (const core of [...live]) await dispose(core); });
  const abandon = async (core) => {
    live.delete(core);
    for (const { vault } of Object.values(core.getRegistry())) {
      await vault.retryFlush().catch(() => {});
      await vault.dispose();
    }
  };
  const device = (storage) => {
    const core = createVasteLastenCore({
      storage, mergeStore, kdfIterations: 100000, workspaceId,
      factories: { createSessionLock: () => ({ async acquireSessionLock() { return { async release() {} }; } }) },
    });
    live.add(core);
    return core;
  };
  const count = (core) => core.getState()[STORES[id]].items.length;
  const save = async (core, total) => {
    const state = core.getState();
    state[STORES[id]].items = items(total);
    await core.persistState(state);
    await core.sync();
  };
  // Core staat per runtime één kluis per opslagplek toe; het andere apparaat is daarom steeds gesloten.
  const storageA = memoryStorage();
  const storageB = memoryStorage();
  const open = async (storage) => {
    const core = device(storage);
    await core.unlock({ me: 'p1', passwords: PASSWORDS, settings: SETTINGS });
    return core;
  };
  const first = device(storageA);
  const created = await first.initializeEmpty({ me: 'p1', passwords: PASSWORDS, settings: SETTINGS });
  assert.equal(created.complete, true, created.error?.message);
  await save(first, 5);
  await dispose(first);

  const joined = device(storageB);
  const connected = await joined.connectExisting({ me: 'p1', passwords: PASSWORDS, settings: SETTINGS });
  assert.equal(connected.complete, true, connected.error?.message);
  // Apparaatregistratie van beide apparaten laten landen.
  await dispose(joined);
  for (const storage of [storageA, storageB, storageA, storageB]) await dispose(await open(storage));

  const newer = await open(storageA);
  await save(newer, 205);
  await dispose(newer);

  const path = [...files.keys()].find((key) => key.endsWith(id === 'shared' ? '/samen.json' : '/eigen-p1.json'));
  assert.ok(path, 'het kluisbestand staat op de nagebootste GitHub');
  const before = files.get(path).sha;
  const space = storageB.limit;
  storageB.fill();
  const full = device(storageB);
  await assert.rejects(full.unlock({ me: 'p1', passwords: PASSWORDS, settings: SETTINGS }));
  assert.equal(files.get(path).sha, before, 'de mislukte ophaalactie wijzigt GitHub niet');
  const frozen = memoryStorage(storageB.entries());
  frozen.limit = storageB.limit;
  // De gesloten app schrijft niets meer. Ruim de oude instantie op via zijn eigen, losgekoppelde opslag.
  storageB.limit = Infinity;
  await abandon(full);
  return { files, path, before, storageA, reopened: frozen, space, open, device, abandon, count };
}

for (const id of Object.keys(STORES)) {
  test('volle opslag en daarna heropenen bewaart de nieuwere lasten op GitHub: ' + id, async (t) => {
    const s = await fullDevice(t, id);
    s.reopened.limit = s.space; // er is weer ruimte
    const again = await s.open(s.reopened);
    assert.equal(s.count(again), 205, 'het apparaat haalt de gemiste lasten alsnog op');
    await again.dispose();
    const other = await s.open(s.storageA);
    assert.equal(s.count(other), 205, 'het andere apparaat verliest niets');
  });

  test('blijvend volle opslag wijzigt GitHub niet na heropenen: ' + id, async (t) => {
    const s = await fullDevice(t, id);
    const again = s.device(s.reopened);
    await assert.rejects(again.unlock({ me: 'p1', passwords: PASSWORDS, settings: SETTINGS }));
    s.reopened.limit = Infinity;
    await s.abandon(again);
    assert.equal(s.files.get(s.path).sha, s.before);
    const other = await s.open(s.storageA);
    assert.equal(s.count(other), 205);
  });
}
