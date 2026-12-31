import {balance,key,validate,fixture,month,kinds,themes,empty,result,percent,money,sum,check} from './model.mjs'
if(location.origin+location.pathname!=='http://127.0.0.1:49173/vl-a/'||top!==self)throw Error('Alleen lokale TEST')
const $=s=>document.querySelector(s)
const host=$('#content')
const say=t=>$('#notice').textContent=t
const fmt=new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'})
const eur=n=>n===null?'Onbekend':fmt.format(n/100)
const label=m=>new Date(m+'-01T12:00').toLocaleDateString('nl-NL',{month:'short',year:'numeric'})
const input=(id,title,n,type='text')=>`<label>${title}<input id="${id}" type="${type}" ${type==='month'?'min="2019-01" max="2026-12"':'inputmode="decimal"'} value="${n===null?'':type==='month'?n:String(n/100).replace('.',',')}"></label>`
const select=(id,title,values,current)=>`<label>${title}<select id="${id}">${values.map(x=>`<option ${current===x?'selected':''}>${x}</option>`).join('')}</select></label>`
const names=['Dashboard','Privé financiën','Loonregistratie','Gezamenlijke financiën','Loonontwikkeling','Koopkracht','Salarissimulator','Prognose en vermogen','Instellingen']
const groups=['home','home','pay','home','pay','pay','plan','wealth','settings']
const link=(i,t=names[i])=>`<button data-go="${i}" aria-pressed="${page===i}">${t}</button>`
const tile=(t,n)=>`<div class="tile">${t}<strong>${eur(n)}</strong></div>`
let page=0,edit=-1,span=6,metric='Netto',data,raw,nav
function load(){
  raw=localStorage.getItem(key)
  data=raw===null?fixture():validate(JSON.parse(raw))
}
function commit(next,message){
  validate(next)
  check(localStorage.getItem(key)===raw,'Andere tab gewijzigd. Herlaad eerst.')
  const s=JSON.stringify(next)
  localStorage.setItem(key,s)
  raw=s
  data=next
  edit=-1
  render()
  say(message)
}
function go(i){
  page=i
  edit=-1
  if(i===8)nav.showSettings()
  else nav.select(groups[i])
  render()
  $('h1').focus()
}
function chart(){
  const [year,mo]=data.selected.split('-').map(Number)
  const list=[]
  for(let i=span-1;i>=0;i--){
    const m=new Date(Date.UTC(year,mo-1-i,1)).toISOString().slice(0,7)
    if(m<'2019-01')continue
    const rows=data.months[m]?.rows||[]
    list.push({m,net:sum(rows,'net'),gross:sum(rows,'gross'),regular:sum(rows,'regular')})
  }
  const field={Netto:'net',Bruto:'gross',Regulier:'regular'}[metric]
  const max=Math.max(1,...list.map(x=>x[field]||0))
  const x=i=>25+550*i/Math.max(list.length-1,1)
  const y=i=>158-list[i][field]/max*125
  const lines=list.map((r,i)=>r[field]===null?`<text x="${x(i)}" y="158">–</text>`:
    (i&&list[i-1][field]!==null?`<line x1="${x(i-1)}" y1="${y(i-1)}" x2="${x(i)}" y2="${y(i)}"/>`:'')+
    `<circle cx="${x(i)}" cy="${y(i)}" r="6"><title>${label(r.m)} · ${eur(r[field])}</title></circle>`).join('')
  return `<section><h2>Ontvangen per maand</h2><div class="grid">${select('metric','Bedrag',['Netto','Bruto','Regulier'],metric)}${select('span','Aantal maanden',['3','6','12'],String(span))}</div>
  <p>${list.filter(r=>r[field]!==null).length} van ${list.length} maanden bekend · piek ${eur(list.some(r=>r[field]!==null)?Math.max(...list.map(r=>r[field]||0)):null)}</p>
  <svg class="plot" viewBox="0 0 600 180" aria-hidden="true">${lines}</svg>
  <div class="between"><small>${label(list[0].m)}</small><small>${label(data.selected)}</small></div>
  <table><caption>${metric} per stortingsmaand</caption><thead><tr><th>Maand</th><th>${metric}</th></tr></thead><tbody>${list.map(r=>`<tr><th scope="row"><button data-month="${r.m}">${label(r.m)}</button></th><td>${eur(r[field])}</td></tr>`).join('')}</tbody></table></section>`
}
function income(v){
  const r=v.rows[edit]||{kind:'Loon',day:24,period:data.selected,gross:null,net:null,pension:null,regular:null,travel:null}
  return `<section><h2>Stortingen · ${label(data.selected)}</h2>
  ${v.rows.map((a,i)=>`<p><button data-edit="${i}">${a.day} · ${a.kind} · ${eur(a.net)} · Wijzig</button> Loonperiode ${label(a.period)}</p>`).join('')||'Geen stortingen.'}
  ${v.revisions.length?'<details><summary>Eerdere invoer · buiten de telling</summary>'+v.revisions.map(a=>'<p>'+a.day+' · '+a.kind+' · '+eur(a.net)+' netto · '+eur(a.gross)+' bruto · regulier '+eur(a.regular)+'</p>').join('')+'</details>':''}
  <p>Netto ontvangen <b>${eur(result(v).net)}</b>. Geen fiscale berekening.</p></section>
  <form id="salary"><h2>${edit<0?'Betaling toevoegen':'Betaling corrigeren'}</h2>
  <p>Gebruik alleen fictieve bedragen. Vul een inbegrepen bonus nooit opnieuw in. Pensioen en reisvergoeding zijn ter informatie.</p>
  <div class="grid">${input('day','Stortingsdag',r.day*100)}${select('kind','Soort',kinds,r.kind)}${input('period','Loonperiode',r.period,'month')}
  ${input('net','Netto gestort in € *',r.net)}${input('regular','Waarvan regulier in €',r.regular)}
  ${input('gross','Bruto in €',r.gross)}${input('pension','Pensioen in €',r.pension)}${input('travel','Reisvergoeding in €',r.travel)}</div>
  <p>Leeg betekent onbekend. Een losse bonus heeft € 0 regulier. Een correctie als nieuwe rij is een extra positieve storting.</p>
  <button class="primary">${edit<0?'Storting bewaren':'Wijziging bewaren'}</button> <button type="button" data-go="2">Annuleren</button></form>`
}
function account(v,partner){
  const p=result(v,partner)
  return `<section><h2>${partner?'Partner':'Eigen bijdrage'}</h2>
  <p>Regulier netto · ${eur(p.regular)} · ${p.rate===null?'percentage onbekend':p.rate+'%'}</p>
  <div class="grid">${tile('Verwacht',p.expected)}${tile('Betaald',p.paid)}${tile('Open',p.open)}${tile('Tegoed',p.excess)}</div>
  ${p.fraction?'<p>Deel van een cent. Afronding niet vastgesteld.</p>':''}</section>`
}
function joint(v){
  return account(v,false)+account(v,true)+`<form id="joint"><h2>Inleg voor ${label(data.selected)}</h2>
  <p>Bedragen in euro’s, hele percentages. Alleen betalingen voor en in deze maand. Leeg is onbekend.</p>
  <div class="grid">${input('rate','Eigen %',v.rate===null?null:v.rate*100)}${input('paid','Zelf betaald',v.paid)}
  ${input('partner','Partner regulier netto',v.partner)}${input('partnerRate','Partner %',v.partnerRate===null?null:v.partnerRate*100)}${input('partnerPaid','Partner betaald',v.partnerPaid)}</div>
  <button class="primary">Bijdragen bevestigen</button></form>`
}
function hybrid(v){
  const b=balance(v)
  return `<form id="balance"><h2>Privérekening · proefsaldo</h2>
  <p>Alleen loonstortingen en eigen inleg in deze maand. Een waarneming wijzigt de kas niet. Lastenbeheer volgt later.</p>
  <div class="grid">${input('opening','Beginsaldo in €',v.opening)}${input('observed','Waargenomen eindsaldo in €',v.observed)}</div>
  <label class="tick"><input id="complete" type="checkbox" ${v.complete?'checked':''}> Beginsaldo en alle mutaties bevestigd</label>
  <div class="grid">${tile('Afgeleid eindsaldo',b.calculated)}${tile('Waarneming min afgeleid',b.difference)}</div>
  <button class="primary">Saldo bevestigen</button></form>`
}
function dashboard(v){
  const p=result(v)
  return `<section class="hero">Privé vóór lasten<strong>${eur(p.room)}</strong>
  ${v.extra?'Inclusief extra netto':'Alleen regulier netto'} min verwachte bijdrage
  <label><input id="extra" type="checkbox" ${v.extra?'checked':''}> Extra netto in begroting</label></section>
  <div class="grid">${tile('Netto gestort',p.net)}${tile('Bijdrage verwacht',p.expected)}${tile('Kasmutatie',p.cash)}${tile('Nog open',p.open)}</div>
  <p>Kasmutatie = ontvangen min betaald voor deze maand. Andere lasten ontbreken.${p.fraction?' Uitkomst bevat een deelcent.':''}</p>
  <div class="actions">${link(2,'Betaling toevoegen')}${link(3,'Bekijk inleg')}${link(4,'Inzicht')}</div>`
}
function render(){
  say('')
  document.documentElement.dataset.modus=data.theme
  const v=data.months[data.selected]||empty()
  $('#routes').innerHTML=names.slice(0,8).map((_,i)=>`<span class="${groups[i]===groups[page]||page===6&&i===7?'near':''}">${link(i)}</span>`).join('')
  host.innerHTML=`<div class="between"><h1 tabindex="-1">${names[page]}</h1>${input('month','Stortingsmaand',data.selected,'month')}</div>`+
    [()=>dashboard(v)+chart(),()=>hybrid(v)+dashboard(v),()=>income(v),()=>joint(v),()=>chart()+link(2,'Betaling toevoegen'),
    ()=>'<p>Nog niet beschikbaar. Geen gekwalificeerde CPI-reeks.</p>',()=>'<p>Nog niet beschikbaar. Fiscale resultaten zijn geblokkeerd.</p>'+link(7),
    ()=>'<p>Prognose, bezit, schulden en doelen zijn nog niet beschikbaar.</p>',
    ()=>`<section>${select('theme','Thema',themes,data.theme)}<h2>Proef opnieuw beginnen</h2>Dit vervangt alle eigen proefinvoer.<div class="actions">${resets}</div></section>`][page]()
}
const resets=['K1 · Deels betaald','Onbekende grondslag','Leeg starten'].map((s,i)=>`<button data-reset="${i}">${s}</button>`).join('')
function handle(e){
  const t=e.target.closest('button,input,select,form')
  if(!t)return
  const d=t.dataset
  const next=structuredClone(data)
  if(e.type==='click'){
    if(d.reset!==undefined&&confirm('Alle lokale proefinvoer vervangen?')){
      if(!data){raw=localStorage.getItem(key);localStorage.setItem(key,JSON.stringify(fixture(+d.reset)));location.reload();return}
      commit(fixture(+d.reset),'Opnieuw ingesteld');go(0)
    }
    if(d.go!==undefined)go(+d.go)
    if(d.edit!==undefined){edit=+d.edit;render();$('#net').focus()}
    if(d.month){next.selected=d.month;commit(next,'');go(2)}
    return
  }
  const v=next?.months[next.selected]||empty()
  if(e.type==='change'){
    if(t.id==='span'){span=+t.value;render();$('#span').focus();return}
    if(t.id==='metric'){metric=t.value;render();$('#metric').focus();return}
    if(t.id==='month')next.selected=month(t.value)
    else if(t.id==='theme')next.theme=t.value
    else if(t.id==='extra'){v.extra=t.checked;next.months[next.selected]=v}
    else return
    commit(next,'Bewaard op dit apparaat')
    $('#'+t.id).focus()
    return
  }
  next.months[next.selected]=v
  const val=id=>$('#'+id).value
  if(t.id==='salary'){
    check(/^\d{1,2}$/.test(val('day')),'Vul de stortingsdag in.')
    const row={day:Number(val('day')),kind:val('kind'),period:val('period')}
    for(const f of ['net','gross','regular','pension','travel'])row[f]=money(val(f))
    check(!v.rows.some((a,i)=>i!==edit&&a.day===row.day&&a.net===row.net),'Mogelijk dubbel. Controleer de bestaande storting.')
    if(edit>=0)v.revisions.push(v.rows[edit])
    v.complete=false
    v.rows[edit<0?v.rows.length:edit]=row
  }else if(t.id==='balance'){
    v.opening=money(val('opening'))
    v.observed=money(val('observed'))
    v.complete=$('#complete').checked
    check(!v.complete||v.opening!==null&&result(v).cash!==null,'Vul eerst beginsaldo, netto en betaling in.')
  }else if(t.id==='joint'){
    if(v.paid!==money(val('paid')))v.complete=false
    for(const f of ['paid','partner','partnerPaid'])v[f]=money(val(f))
    for(const f of ['rate','partnerRate'])v[f]=percent(val(f))
  }else return
  commit(next,'Bevestigd en lokaal bewaard')
  $('h1').focus()
}
for(const type of ['click','change','submit'])document.addEventListener(type,e=>{
  if(type==='submit')e.preventDefault()
  try{handle(e)}catch(err){say(err.message);$('#notice').scrollIntoView({block:'center'})}
})
const {createNav}=await import('./js/core/nav.js')
const screens=['Overzicht','Inkomen','Planning','Vermogen'].map((label,i)=>({label,id:['home','pay','plan','wealth'][i],icon:['overview','wallet','history','chart'][i]}))
nav=createNav({screens,host:document.body,onSettings:()=>go(8),onLeaveSettings:()=>{},
  onChange:id=>{if(groups[page]!==id)go(groups.indexOf(id))}})
document.querySelectorAll('.app-nav-btn').forEach(b=>b.addEventListener('click',()=>{
  if(b.dataset.screen!=='settings'&&page!==groups.indexOf(b.dataset.screen))go(groups.indexOf(b.dataset.screen))
}))
try{load();render()}catch{
 data=null
 host.innerHTML='<h1>Proefopslag onleesbaar</h1>Controleer de browseropslag of vervang de proefgegevens.'+resets
 document.querySelector('.app-nav').hidden=true
}
navigator.serviceWorker.getRegistration('./').then(r=>r?.active?r:navigator.serviceWorker.register('./sw.js',{scope:'./'})).then(()=>navigator.serviceWorker.ready)
.then(()=>$('#offline').textContent='Offline gereed').catch(()=>$('#offline').textContent='Offline mislukt')
