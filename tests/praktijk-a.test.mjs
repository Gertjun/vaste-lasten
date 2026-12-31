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
