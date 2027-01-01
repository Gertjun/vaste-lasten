import {preview} from './bijdrage.mjs'
export const key='vl-test-a-98d7a2:proef1'
export const kinds=['Loon','Bonus','Nabetaling','Correctie']
export const themes=['automatisch','licht','donker','zwart']
export function check(ok,msg='Ongeldig proefformaat'){if(!ok) throw Error(msg)}
export const lastYear=()=>Math.max(2026,new Date().getFullYear())
export function month(m){
  check(typeof m==='string' && /^[0-9]{4}-(0[1-9]|1[012])$/.test(m) && m>='2019-01' && m<=lastYear()+'-12','Kies een maand vanaf 2019 t/m '+lastYear()+'.')
  return m
}
export function money(value){
  if(value==='') return null
  check(/^\d{1,7}([.,]\d{1,2})?$/.test(value),'Vul een positief bedrag of nul in met maximaal twee decimalen.')
  return Math.round(Number(value.replace(',','.'))*100)
}
export function percent(value){
  const n=money(value)
  check(n===null||(n<=10000&&n%100===0),'Gebruik een heel percentage van 0 tot 100.')
  return n===null?null:n/100
}
function shape(obj,keys){
  check(obj && Object.getPrototypeOf(obj)===Object.prototype &&
    Object.keys(obj).sort().join(' ')===keys.split(' ').sort().join(' '))
}
function amount(x){check(x===null||(Number.isInteger(x)&&x>=0&&x<=999999999))}
export function validate(data){
  shape(data,'format theme months selected')
  check(data.format===key && themes.includes(data.theme))
  month(data.selected)
  check(data.months && Object.getPrototypeOf(data.months)===Object.prototype)
  for(const [m,v] of Object.entries(data.months)){
    month(m)
    shape(v,'rows rate paid extra partner partnerRate partnerPaid opening observed complete revisions')
    check(typeof v.extra==='boolean' && Array.isArray(v.rows) && v.rows.length<=100)
    for(const n of [v.rate,v.partnerRate])check(n===null||(Number.isInteger(n)&&n>=0&&n<=100))
    for(const n of [v.paid,v.partner,v.partnerPaid,v.opening,v.observed])amount(n)
    check(typeof v.complete==='boolean' && Array.isArray(v.revisions))
    for(const row of [...v.rows,...v.revisions]){
      shape(row,'kind gross net regular pension travel period day')
      const last=new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).getUTCDate()
      check(Number.isInteger(row.day)&&row.day>=1&&row.day<=last,'Ongeldige stortingsdag voor deze maand.')

      month(row.period)
      check(kinds.includes(row.kind))
      for(const n of [row.gross,row.net,row.regular,row.pension,row.travel])amount(n)
      check(row.net!==null,'Netto is verplicht.')
      check(row.regular===null||row.regular<=row.net,'Regulier mag niet hoger zijn dan netto.')
      check(row.kind!=='Bonus'||row.regular===0,'Zet het reguliere deel van een losse bonus op nul.')
    }
  }
  return data
}
export const empty=()=>({opening:null,observed:null,complete:false,revisions:[],rows:[],rate:null,paid:null,extra:false,partner:null,partnerRate:null,partnerPaid:null})
export function fixture(type=0){
  const data={format:key,theme:'automatisch',selected:'2026-01',months:{}}
  if(type===2)return data
  for(const [m,n] of [['2019-01',2050],['2025-09',3120],['2025-10',3210],['2025-12',3400],['2026-01',4000]]){
    const last=m===data.selected
    data.months[m]={...empty(),opening:last?100000:null,observed:last?408000:null,complete:last,rows:[{day:24,kind:'Loon',period:m,gross:(n+1700)*100,net:n*100,
      regular:last?(type===1?null:350000):n*100,pension:21000,travel:7500}],
      rate:40,paid:last?90000:n*40,extra:false,partner:250000,partnerRate:40,partnerPaid:100000}
  }
  return validate(data)
}
export function sum(rows,field){
  return rows.length && rows.every(r=>r[field]!==null)?rows.reduce((s,r)=>s+r[field],0):null
}
export function result(v,partner=false){
  const net=partner?v.partner:sum(v.rows,'net')
  const regular=partner?net:sum(v.rows,'regular')
  const rate=partner?v.partnerRate:v.rate
  const paid=partner?v.partnerPaid:v.paid
  const fraction=(regular*rate)%100!==0
  const p=preview({received:net??0,regular,percent:fraction?null:rate,paid:paid??0,includeExtra:!partner&&v.extra})
  return {net,regular,rate,paid,fraction,expected:p.expected,room:p.room,
    cash:net===null||paid===null?null:p.cash,open:paid===null?null:p.open,excess:paid===null?null:p.excess}
}

// K2: één geïsoleerde privérekening met slechts twee soorten kasmutaties.
export function balance(v){
  const cash=result(v).cash
  const calculated=v.complete && v.opening!==null && cash!==null?v.opening+cash:null
  return {calculated,difference:calculated===null||v.observed===null?null:v.observed-calculated}
}

// Tijdelijke scenario's. Bedragen in centen, nooit onderdeel van de proefopslag.
export function compare(current,previous){
  if(current===null||previous===null)return {delta:null,growth:null}
  const delta=current-previous
  return {delta,growth:previous===0?null:delta/previous}
}
export function together(v){
  const a=result(v), b=result(v,true)
  const total=k=>a[k]===null||b[k]===null?null:a[k]+b[k]
  return {expected:total('expected'),paid:total('paid'),open:total('open'),excess:total('excess')}
}
export function scenario(regular,rate){
  check(Number.isSafeInteger(regular)&&regular>=0,'Vul het reguliere nettobedrag in.')
  check(Number.isInteger(rate)&&rate>=0&&rate<=100,'Vul eerst het eigen percentage in bij Gezamenlijke financiën.')
  check(regular*rate%100===0,'De bijdrage bevat een deelcent. Kies een ander bedrag.')
  return preview({received:regular,regular,percent:rate,paid:0})
}
export function outlook(cash,assets,debt,income,cost,goal){
  check([cash,assets,debt,income,cost,goal].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=999999999),
    'Vul alle bedragen in. Gebruik 0 als er geen bedrag is.')
  const flow=income-cost
  const path=Array.from({length:13},(_,i)=>cash+i*flow)
  return {path,flow,wealth:cash+assets-debt,hit:path.findIndex(n=>n>=goal)}
}
