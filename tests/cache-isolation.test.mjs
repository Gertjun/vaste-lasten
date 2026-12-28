import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const source=await readFile(new URL('../sw.js',import.meta.url),'utf8');
const scope='https://example.test/vaste-lasten/';
const shell=scope+'index.html',asset=scope+'cache-probe.txt';
const current=/const CACHE='([^']+)'/.exec(source)[1];
const previous='vaste-lasten-3.10.1-core-v1.5.0';
const foreign='shell:https://example.test/Games-Backlog/:1.35.0';
const response=(body,ok=true)=>({body,ok,type:'basic',clone(){return response(body,ok)}});
function harness(){
  const events={},deleted=[],requests=[],puts=[],installed=[];
  const stores=new Map([[current,new Map([[shell,response('own shell')]])],
    [previous,new Map()],[foreign,new Map([[asset,response('foreign poisoned asset')],[shell,response('foreign shell')]])],
    ['vaste-lasten-unrecognised',new Map()],['crypto-portfolio-5.7.0-core1.5.0',new Map()]]);
  const key=r=>typeof r==='string'?new URL(r,scope).href:r.url;
  let network=async()=>response('network'),claimed=false,failWrite=false;
  const caches={
    keys:async()=>[...stores.keys()],
    delete:async k=>{deleted.push(k);return stores.delete(k)},
    match:()=>{throw Error('origin-wide cache lookup forbidden')},
    open:async k=>{
      if(!stores.has(k))stores.set(k,new Map());
      return {match:async r=>stores.get(k).get(key(r)),put:async(r,v)=>{
        if(failWrite)throw Error('cache write failed');puts.push([k,key(r)]);stores.get(k).set(key(r),v)
      },addAll:async list=>{installed.push(...list)}}
    }
  };
  vm.runInNewContext(source,{URL,Set,Promise,caches,Request:class{constructor(url,init={}){this.url=new URL(url,scope).href;this.cache=init.cache||'default'}},fetch:async r=>{requests.push(r.url);return network(r)},
    self:{registration:{scope},clients:{claim:async()=>{claimed=true}},skipWaiting:async()=>{},
      addEventListener:(type,fn)=>{events[type]=fn}}});
  return {stores,deleted,requests,puts,installed,
    install:()=>{let p;events.install({waitUntil:x=>p=x});return p},setNetwork:fn=>{network=fn},failWrite:()=>{failWrite=true},
    activate:()=>{let p;events.activate({waitUntil:x=>p=x});return p.then(()=>claimed)},
    request:(url,mode='cors',method='GET')=>{let p;events.fetch({request:{url,mode,method},respondWith:x=>p=x});return p}};
}
test('installatie haalt elk precachebestand vers op, buiten de browsercache om',async()=>{
  const h=harness();await h.install();
  assert.ok(h.installed.some(r=>r.url===scope+'js/core/vault-factory.js'));
  assert.deepEqual(h.installed.filter(r=>r.cache!=='reload'),[]);
});
test('WP9.2: activation deletes only known old Vaste Lasten release caches',async()=>{
  const h=harness();assert.equal(await h.activate(),true);assert.deepEqual(h.deleted,[previous]);
  for(const name of [current,foreign,'vaste-lasten-unrecognised','crypto-portfolio-5.7.0-core1.5.0'])assert.ok(h.stores.has(name),name);
});
test('WP9.2: cache-first never reads a foreign cache and caches only its own response',async()=>{
  const h=harness();assert.equal((await h.request(asset)).body,'network');
  assert.equal((await h.request(asset)).body,'network');assert.deepEqual(h.requests,[asset]);
  assert.deepEqual(h.puts,[[current,asset]]);assert.equal(h.stores.get(foreign).get(asset).body,'foreign poisoned asset');
  h.setNetwork(async()=>{throw Error('offline')});
  assert.equal((await h.request(asset)).body,'network');
  assert.equal((await h.request(scope,'navigate')).body,'own shell');
  await assert.rejects(h.request(scope+'uncached.txt'),/offline/);
});
test('WP9.2: sibling paths, private API, version and unexpected external requests bypass cache',()=>{
  const h=harness();
  for(const url of ['https://example.test/Games-Backlog/index.html','https://api.github.com/repos/synthetic/private','https://example.test/vaste-lasten/version.json','https://unexpected.test/private'])assert.equal(h.request(url),undefined,url);
  assert.equal(h.request(asset,'cors','POST'),undefined);assert.deepEqual(h.requests,[]);assert.deepEqual(h.puts,[]);
});
test('WP9.2: failed or unrelated navigation never replaces a usable offline shell',async()=>{
  const h=harness();h.setNetwork(async()=>response('server error',false));
  assert.equal((await h.request(scope,'navigate')).body,'server error');assert.deepEqual(h.puts,[]);
  h.setNetwork(async()=>response('other page'));
  assert.equal((await h.request(scope+'other.html','navigate')).body,'other page');assert.deepEqual(h.puts,[]);
  h.setNetwork(async()=>response('fresh shell'));assert.equal((await h.request(shell,'navigate')).body,'fresh shell');
  assert.deepEqual(h.puts,[[current,shell]]);
  h.setNetwork(async()=>{throw Error('offline')});assert.equal((await h.request(scope,'navigate')).body,'fresh shell');
});
test('WP9.2: failed cache write never suppresses a valid network response',async()=>{
  const h=harness();h.failWrite();
  assert.equal((await h.request(asset)).body,'network');assert.equal((await h.request(shell,'navigate')).body,'network');assert.deepEqual(h.puts,[]);
});


test('WP9.2: SheetJS is local; former external library origins are bypassed',async()=>{
  const h=harness();
  const pinned=scope+'js/vendor/xlsx-0.20.3.full.min.js';
  for(const u of ['https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js','https://cdn.sheetjs.com/other.js'])assert.equal(h.request(u),undefined,u);
  assert.equal((await h.request(pinned)).body,'network');
  assert.deepEqual(h.puts,[[current,pinned]]);
  h.setNetwork(async()=>{throw Error('offline')});
  assert.equal((await h.request(pinned)).body,'network');
});
