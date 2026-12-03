import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const html = await readFile(new URL('../js/app.js', import.meta.url), 'utf8');
const index = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('GitHub-token wordt niet in de configuratie van localStorage opgenomen', () => {
  assert.match(html, /function saveCfg\(\)\{[^\n]*const \{token,\.\.\.safe\}=cfg; localStorage\.setItem\(CFGKEY,JSON\.stringify\(safe\)\)/);
});

test('GitHub-token wordt met AES-GCM versleuteld in IndexedDB opgeslagen', () => {
  assert.match(html, /generateKey\(\{name:'AES-GCM',length:256\},false,\['encrypt','decrypt'\]\)/);
  assert.match(html, /crypto\.subtle\.encrypt\(\{name:'AES-GCM',iv\},k,te\.encode\(token\)\)/);
  assert.match(html, /githubTokenKey/);
  assert.match(html, /githubToken/);
});

test('GitHub-token wordt ontsleuteld voordat een API-aanroep wordt gedaan', () => {
  assert.match(html, /crypto\.subtle\.decrypt\(\{name:'AES-GCM',iv:unb64\(stored\.iv\)\},key,unb64\(stored\.ct\)\)/);
  assert.match(html, /'Authorization':'Bearer '\+token/);
});

test('ontkoppelen wist ook de lokale tokensleutel en versleutelde token', () => {
  const unlink = html.match(/async function unlink\(\)\s*\{[\s\S]*?\n\}/)?.[0] || '';
  assert.match(unlink, /keyClear\(\)/);
});

test('alle appversies zijn gelijk', async () => {
  const version = JSON.parse(await readFile(new URL('../version.json', import.meta.url), 'utf8')).version;
  assert.match(html, /const APP_VERSION='([^']+)'/);
  assert.equal(html.match(/const APP_VERSION='([^']+)'/)[1], version);
  const sw = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  assert.ok(sw.includes('vaste-lasten-' + version));
});


test('ingebouwde changelog is geldige JSON', () => {
  const match = html.match(/const CHANGELOG=\/\*CHANGELOG\*\/(\[[\s\S]*?\])\/\*END\*\/;/);
  assert.ok(match, 'ingebouwde changelog is aanwezig');
  assert.doesNotThrow(() => JSON.parse(match[1]));
});


test('restored category colors are restricted to the CSS palette', () => {
  assert.match(html, /const safeCatColor=.*PALETTE\.some/);
  assert.match(html, /safeCatColor\(o&&o\.c,b\.c\)/);
  assert.match(html, /safeCatColor\(o\.c,'c9'\)/);
});


test('CSP limits scripts to same-origin only', () => {
  const match = index.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
  assert.ok(match, 'CSP meta tag is present');
  const policy = match[1];
  assert.match(policy, /script-src 'self';/);
  assert.doesNotMatch(policy, /script-src[^;]*unsafe-inline/);
  assert.doesNotMatch(policy, /cdnjs\.cloudflare\.com|cdn\.sheetjs\.com/);
  assert.match(policy, /connect-src 'self' https:\/\/api\.github\.com/);
  assert.match(policy, /object-src 'none'/);
});


test('Local SheetJS 0.20.3 bytes, SRI, license and precache match the pinned distribution', async () => {
  const bytes = await readFile(new URL('../js/vendor/xlsx-0.20.3.full.min.js', import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), 'cc015130aa8521e7f088f88898eba949ccdcbfb38df0bd129b44b7273c3a6f41');
  assert.equal('sha384-'+createHash('sha384').update(bytes).digest('base64'), 'sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT');
  assert.ok(html.includes("s.integrity='sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT'"));
  assert.ok(html.includes("const XLSX_URL='./js/vendor/xlsx-0.20.3.full.min.js'"));
  assert.ok(html.includes("window.XLSX?.version==='0.20.3'"));
  const license = await readFile(new URL('../js/vendor/SheetJS-LICENSE.txt', import.meta.url));
  assert.equal(createHash('sha256').update(license).digest('hex'), '4d2a38ac35cda06a555c84074a819d413339cd3691b822cae50f8f322fe01f64');
  const sw = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  assert.ok(sw.includes('"./js/vendor/xlsx-0.20.3.full.min.js"'));
  assert.doesNotMatch(sw, /cdnjs\.cloudflare\.com|cdn\.sheetjs\.com/);
});

test('historische PRF-test is syntactisch geldig en geïsoleerd', async () => {
  const page = await readFile(new URL('../prf-test.html', import.meta.url), 'utf8');
  const script = page.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script);
  assert.doesNotThrow(() => new vm.Script(script));
  assert.match(page, /connect-src 'none'/);
  for (const forbidden of ['api.github.com', 'localStorage', 'indexedDB', 'github_pat_', 'samen.json', 'eigen-p1.json', 'eigen-p2.json']) {
    assert.equal(page.includes(forbidden), false, forbidden);
  }
  assert.match(script, /typeof PublicKeyCredential === 'undefined'/);
  assert.match(script, /try \{ await makeBackup\(output\); \} finally \{ output\.fill\(0\); \}/);
  assert.match(script, /try \{ await restoreBackup\(backup, output\); \} finally \{ output\.fill\(0\); \}/);
  assert.match(page, /dezelfde “Vaste Lasten PRF-test”-passkey/);
  assert.match(page, /eigen testpasskey en herstelbestand/);
  // Preserve the original test input: old test backups must not silently break.
  assert.match(script, /const PRF_INPUT = enc\.encode\('vastelasten\.nl\/prf-recovery-test\/v1'\)/);
});
