import test from 'node:test'
import assert from 'node:assert/strict'
import {preview,status} from '../praktijk-a/bijdrage.mjs'
const p = options => preview({regular:350000,received:400000,paid:90000,percent:40,...options})
test('K1 begroting, extra en bank',()=>{
  assert.deepEqual(p(),{cash:310000,expected:140000,room:210000,open:50000,excess:0})
  assert.deepEqual(p({includeExtra:true}),{...p(),room:260000})
  assert.deepEqual(p({paid:140000}),{...p(),cash:260000,open:0})
})
test('L07/08 nul en ontbrekende basis',()=>{
  assert.equal(p({percent:0}).expected,0)
  assert.equal(p({regular:null}).cash,310000)
  assert.equal(p({regular:null}).room,null)
  assert.equal(p({percent:null}).expected,null)
})
test('Ongeldige invoer',()=>{
  for(const x of [{percent:101},{regular:-1},{received:'4000'},{paid:NaN},{includeExtra:1},{}])
    assert.throws(()=>Object.keys(x).length?p(x):preview(x))
})
const jan={id:'a',posted:1,to:1,cents:90000}
const feb=[{id:'b',posted:2,to:1,cents:50000},{id:'c',posted:2,to:2,cents:10000}]
const ret={id:'d',posted:3,to:1,cents:5000,reverses:'b'}
const rows=[jan,...feb,ret]
test('FIN-X18 bankmaand en doel per peilmaand',()=>{
  assert.deepEqual(status(rows,1,1),{bank:-90000,assigned:90000,credit:0})
  assert.deepEqual(status(rows,1,2),{bank:-90000,assigned:140000,credit:0})
  assert.deepEqual(status(rows,1,3),{bank:-90000,assigned:135000,credit:0})
  assert.equal(status(rows,2,3).bank,-60000)
  assert.equal(status(rows,3,3).bank,5000)
})
test('FIN-X18 begrensde retour en dubbelen',()=>{
  for(const row of [ret,{...ret,id:'e',to:2,reverses:'c',cents:10100},
    {...ret,id:'e',cents:45001},{...ret,id:'e',to:2}])
    assert.throws(()=>status([...rows,row],1,3))
})
test('FIN-X18 onverdeeld voorschot en terugname',()=>{
  const extra={id:'v',posted:3,to:null,cents:20000}
  const all=[...rows,extra]
  assert.deepEqual(status(all,1,3),{...status(rows,1,3),credit:20000})
  assert.deepEqual(status([...all,{...extra,id:'r',reverses:'v'}],1,3),status(rows,1,3))
})
import {fixture,validate,result,percent,money,empty} from '../praktijk-a/model.mjs'
test('Foutinjectie opslag',()=>{
 for(const bad of [{format:'prod'},{theme:'<img>'},{months:{foo:3}},{selected:'2018-12'},{other:0}])
   assert.throws(()=>validate({...fixture(),...bad}))
 const d=fixture()
 d.months[d.selected].rows[0].net='0'
 assert.throws(()=>validate(d))
})
test('K1 onbekend, partners en maandgrondslag',()=>{
 const v=fixture().months['2026-01']
 assert.equal(result(v,true).expected,100000)
 v.rows.push({...v.rows[0],net:10000,regular:0,kind:'Bonus'})
 assert.equal(result(v).expected,140000)
 assert.equal(result(v).cash,320000)
 assert.equal(result(empty()).cash,null)
 v.paid=null
 assert.equal(result(v).open,null)
 assert.equal(result(fixture(1).months['2026-01']).expected,null)
})
test('Invoer en centgrens',()=>{
 assert.equal(money('10,51'),1051)
 for(const x of ['101','1.1','-1','1e2'])assert.throws(()=>percent(x))
 assert.equal(result({...empty(),partner:1,partnerRate:50},true).expected,null)
})
import {balance} from '../praktijk-a/model.mjs'
test('K2 saldo en waarneming blijven gescheiden',()=>{
 const v={...empty(),opening:100000,observed:120000,paid:8000,rows:[{net:30000,regular:30000}]}
 assert.equal(balance(v).calculated,null)
 v.complete=true
 assert.deepEqual(balance(v),{calculated:122000,difference:-2000})
 assert.equal(result(v).cash,22000)
})
test('Loonperiode en stortingsdag',()=>{
 const d=fixture()
 const row=d.months['2026-01'].rows[0]
 row.period='2025-12'
 validate(d)
 row.day=32
 assert.throws(()=>validate(d))
})

import {compare,together,scenario,outlook} from '../praktijk-a/model.mjs'
test('Maandgroei slaat gaten niet over en deelt niet door nul',()=>{
  assert.deepEqual(compare(400000,340000),{delta:60000,growth:6/34})
  assert.deepEqual(compare(50,0),{delta:50,growth:null})
  assert.equal(compare(50,null).delta,null)
  assert.equal(compare(null,50).delta,null)
})
test('Tekort en tegoed van twee personen blijven apart',()=>{
  const v=fixture().months['2026-01']
  v.partnerPaid=120000
  assert.deepEqual(together(v),{expected:240000,paid:210000,open:50000,excess:20000})
  v.partnerPaid=null
  assert.equal(together(v).open,null)
})
test('Netto scenario vereist een bekend percentage en hele centen',()=>{
  assert.equal(scenario(360000,40).room,216000)
  assert.throws(()=>scenario(123,40))
  assert.throws(()=>scenario(0,null))
})
test('Spaardoel, schuld en kas bij daling, nulgroei en jaargrens',()=>{
  const a=outlook(410000,0,50000,210000,200000,530000)
  assert.equal(a.hit,12)
  assert.equal(a.wealth,360000)
  assert.equal(a.path[12],530000)
  assert.equal(outlook(0,0,0,0,0,1).hit,-1)
  assert.equal(outlook(5,0,0,0,6,5).hit,0)
  assert.throws(()=>outlook(null,0,0,0,0,1))
})
test('A3 februari 2026 · nettoverschil en twaalf prognosemaanden (#59)',()=>{
  const a=scenario(365000,40),b=scenario(300000,40)
  assert.deepEqual([a.expected,a.room,b.expected,b.room,b.expected-a.expected,b.room-a.room],
    [146000,219000,120000,180000,-26000,-39000])
  for(const [cost,delta,hit,negative] of [[1500,690,8,-1],[2500,-310,-1,-1],[3000,-810,-1,7]]){
    const forecast=outlook(494000,1000000,200000,a.room,cost*100,1000000)
    assert.equal(forecast.hit,hit)
    assert.equal(forecast.path.findIndex(n=>n<0),negative)
    for(let i=0;i<=12;i++){
      assert.equal(forecast.path[i],(4940+i*delta)*100)
      assert.equal(forecast.wealth+i*forecast.flow,(12940+i*delta)*100)
    }
  }
})

import {month} from '../praktijk-a/model.mjs'
test('A4 stortingsmaand volgt de jaarwisseling',t=>{
  t.mock.timers.enable({apis:['Date'],now:Date.UTC(2026,11,30)})
  assert.throws(()=>month('2027-01'))
  t.mock.timers.tick(3*86400000)
  for(const m of ['2019-01','2026-12','2027-01','2027-12']) assert.equal(month(m),m)
  for(const m of ['2018-12','2027-00','2027-13','2028-01']) assert.throws(()=>month(m))
})
