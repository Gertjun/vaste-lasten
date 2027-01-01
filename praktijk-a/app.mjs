import {lastYear,compare,together,scenario,outlook,balance,key,validate,fixture,month,kinds,themes,empty,result,percent,money,sum,check} from './model.mjs'
if(location.origin+location.pathname!=='http://127.0.0.1:49173/vl-a/'||top!==self)throw Error('Alleen lokale TEST')
const $=s=>document.querySelector(s)
const host=$('#content')
let noticeTimer
function say(text,temporary=false){
  clearTimeout(noticeTimer)
  $('#notice').textContent=text
  if(temporary&&text)noticeTimer=setTimeout(()=>say(''),4500)
}
const fmt=new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'})
const eur=n=>n===null?'Onbekend':fmt.format(n/100)
const label=m=>new Date(m+'-01T12:00').toLocaleDateString('nl-NL',{month:'short',year:'numeric'})
const input=(id,title,n,type='text')=>`<label>${title}<input id="${id}" type="${type}" ${type==='month'?'min="2019-01" max="'+lastYear()+'-12"':'inputmode="decimal"'} value="${n===null?'':type==='month'?n:String(n/100).replace('.',',')}"></label>`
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
  say(message,true)
}
function go(i){
  page=i
  edit=-1
  if(i===8)nav.showSettings()
  else nav.select(groups[i])
  render()
  $('h1').focus()
}
const measures={Netto:'net',Bruto:'gross',Regulier:'regular','Extra netto':'extra',Pensioenpremie:'pension',Reiskostenvergoeding:'travel'}
let secondary='Geen',annual=false
function periodAt(offset){
  const d=new Date(data.selected+'-01T12:00Z')
  d.setUTCMonth(d.getUTCMonth()+offset)
  return d.toISOString().slice(0,7)
}
function values(m){
  const rows=data.months[m]?.rows||[]
  const item={m}
  for(const key of ['net','gross','regular','pension','travel'])item[key]=sum(rows,key)
  item.extra=item.regular===null?null:item.net-item.regular
  return item
}
const view=id=>select(id,'Weergave',['Beide','Grafiek','Tabel'],'Beide')
function chart(){
  const list=Array.from({length:annual?12:span},(_,i)=>annual?
    data.selected.slice(0,4)+'-'+String(i+1).padStart(2,'0'):periodAt(i-span+1))
    .filter(m=>m>='2019-01').map(values)
  const fields=[metric,...(secondary==='Geen'||secondary===metric?[]:[secondary])]
  const field=measures[metric]
  const {delta,growth}=compare(values(data.selected)[field],values(periodAt(-1))[field])
  const known=list.map(r=>r[field]).filter(n=>n!==null)
  const max=Math.max(100,...list.flatMap(r=>fields.map(k=>r[measures[k]]??0)))
  const width=150+list.length*70
  const x=i=>140+i*70
  const y=n=>206-n/max*176
  const axes=[0,.5,1].map(f=>`<text x="4" y="${y(max*f)+4}">${eur(Math.round(max*f))}</text><path d="M118 ${y(max*f)} H${width}"/>`).join('')
  const ticks=list.map(({m},i)=>`<text text-anchor="middle" x="${x(i)}" y="239">${m.slice(5)}/${m.slice(0,4)}</text>`).join('')
  const series=fields.map((name,j)=>{
    const key=measures[name]
    return `<g class="series${j}">`+list.map((r,i)=>{
      const n=r[key],prev=list[i-1]?.[key]
      if(n===null)return ''
      const point=[label(r.m),...fields.map(k=>k+' '+eur(r[measures[k]]))].join(' · ')
      return (prev!=null?`<line x1="${x(i-1)}" y1="${y(prev)}" x2="${x(i)}" y2="${y(n)}"/>`:'')+
        `<g data-point="${point}" transform="translate(${x(i)} ${y(n)})"><circle r="6"/><rect x="-15" y="-15" width="30" height="30" fill="transparent"/><title>${point}</title></g>`
    }).join('')+'</g>'
  }).join('')
  return `<section><h2>Ontvangen per maand</h2><div class="grid">
  ${view('historyView')}${select('metric','Hoofdlijn',Object.keys(measures),metric)}
  ${select('second','Vergelijk met',['Geen',...Object.keys(measures).filter(k=>k!==metric)],secondary)}
  ${select('span','Periode',['3 maanden','6 maanden','12 maanden','Kalenderjaar'],annual?'Kalenderjaar':span+' maanden')}</div>
  <p>${known.length} van ${list.length} maanden bekend · ${known.length===list.length?'Totaal':'Deelsom'} ${eur(known.length?known.reduce((a,b)=>a+b):null)} · piek ${eur(known.length?Math.max(...known):null)}</p>
  <p>${label(data.selected)} tegenover vorige maand · ${eur(delta)}${growth===null?'':' ('+growth.toLocaleString('nl-NL',{style:'percent',maximumFractionDigits:2})+')'}</p>
  <details><summary>ⓘ Hoe lees ik deze grafiek?</summary>Een gat betekent geen storting geregistreerd of een ontbrekend bedrag. Kies de maand in de tabel om de invoer te bekijken. Extra netto is alles boven regulier netto, waaronder bonussen. Voor een groeipercentage moet de vorige maand bekend en groter dan nul zijn.</details>
  <div class="history" id="historyViewPanels"><div><p>━ ${metric}${fields[1]?' · ┄ '+secondary:''}</p>
  <div class="scroll" tabindex="0" role="region" aria-label="Grafiek, bedragen ook in de tabel"><svg class="plot" width="${width}" height="256" viewBox="0 0 ${width} 256" aria-hidden="true">${axes+ticks+series}</svg></div>
  <output id="point">Wijs een punt aan of tik erop voor het bedrag.</output></div>
  <div class="scroll"><table><caption>Per stortingsmaand</caption><thead><tr><th>Maand</th>${fields.map(k=>'<th>'+k+'</th>').join('')}</tr></thead><tbody>${list.map(r=>`<tr><th scope="row"><button data-month="${r.m}">${label(r.m)}</button></th>${fields.map(k=>'<td>'+eur(r[measures[k]])+'</td>').join('')}</tr>`).join('')}</tbody></table></div></div></section>`
}
for(const type of ['pointerover','click'])host.addEventListener(type,e=>{
  const point=e.target.closest('[data-point]')
  if(point)$('#point').textContent=point.dataset.point
})
function income(v){
  const r=v.rows[edit]||{kind:'Loon',day:24,period:data.selected,gross:null,net:null,pension:null,regular:null,travel:null}
  return `<section><h2>Stortingen · ${label(data.selected)}</h2>
  ${v.rows.length?`<div class="scroll"><table class="payments"><caption>Netto per betaling</caption><thead><tr><th>Actie</th><th>Stortingsdatum</th><th>Soort en loonperiode</th><th>Bedrag</th></tr></thead><tbody>${v.rows.map((a,i)=>`<tr><td><button data-edit="${i}">Wijzig</button></td><th scope="row">${String(a.day).padStart(2,'0')}-${data.selected.split('-').reverse().join('-')}</th><td>${a.kind} · ${label(a.period)}</td><td>${eur(a.net)}</td></tr>`).join('')}</tbody></table></div>`:'Geen stortingen.'}
  <div class="grid">${tile('Regulier netto',values(data.selected).regular)}${tile('Extra netto',values(data.selected).extra)}${tile('Pensioenpremie',values(data.selected).pension)}${tile('Reiskostenvergoeding',values(data.selected).travel)}</div>
  <p>Onbekend? Vul het betreffende bedrag bij elke storting in. Voor extra netto is ook de reguliere uitsplitsing nodig.</p>
  ${v.revisions.length?'<details><summary>Eerdere invoer · buiten de telling · nieuwste eerst</summary>'+v.revisions.slice().reverse().map(a=>'<p>Dag '+a.day+' · loonperiode '+label(a.period)+' · '+a.kind+' · '+eur(a.net)+' netto · '+eur(a.gross)+' bruto · regulier '+eur(a.regular)+'</p>').join('')+'</details>':''}
  <p>Netto ontvangen <b>${eur(result(v).net)}</b>. Geen fiscale berekening.</p></section>
  <form id="salary"><h2>${edit<0?'Betaling toevoegen':'Betaling corrigeren'}</h2>
  <p>${edit<0?'De stortingsdatum bepaalt de maand. Pas de loonperiode aan als die afwijkt.':'Corrigeer binnen deze stortingsmaand. De vorige invoer blijft zichtbaar.'} Vul een inbegrepen bonus nooit opnieuw in. Pensioen en reisvergoeding zijn ter informatie.</p>
  <div class="grid"><label>Stortingsdatum<input id="day" type="date" required min="${edit<0?'2019-01-01':data.selected+'-01'}" max="${edit<0?lastYear()+'-12-31':data.selected+'-'+new Date(Date.UTC(+data.selected.slice(0,4),+data.selected.slice(5),0)).getUTCDate()}" value="${data.selected}-${String(r.day).padStart(2,'0')}"></label>${select('kind','Soort',kinds,r.kind)}${input('period','Loonperiode',r.period,'month')}
  </div><h2>Bedragen op je loonstrook</h2><div class="grid">${input('net','Netto gestort in € *',r.net)}${input('regular','Waarvan regulier in €',r.regular)}
  ${input('gross','Bruto in €',r.gross)}${input('pension','Pensioenpremie in €',r.pension)}${input('travel','Reiskostenvergoeding in €',r.travel)}</div>
  <p>Leeg betekent onbekend. Een losse bonus heeft € 0 regulier. Een correctie als nieuwe rij is een extra positieve storting.</p>
  <button class="primary">${edit<0?'Storting bewaren':'Wijziging bewaren'}</button> <button type="button" data-go="2">Annuleren</button></form>`
}
function account(v,partner){
  const p=result(v,partner)
  return `<section><h2>${partner?'Partner':'Eigen bijdrage'}</h2>
  <p>Regulier netto · ${eur(p.regular)} · ${p.rate===null?'percentage onbekend':p.rate+'%'}</p>
  <div class="grid">${tile('Verwacht',p.expected)}${tile('Betaald',p.paid)}${tile('Open',p.open)}${tile('Tegoed',p.excess)}</div>
  ${p.expected>0&&p.open!==null?`<label>Voldaan · ${eur(p.expected-p.open)} van ${eur(p.expected)}<progress value="${p.expected-p.open}" max="${p.expected}"></progress></label>`:''}
  ${p.fraction?'<p>Deel van een cent. Afronding niet vastgesteld.</p>':''}</section>`
}
function joint(v){
  const totals=together(v)
  const prior=data.months[periodAt(-1)]
  return `<section><h2>Samen deze maand</h2><div class="grid">${tile('Samen verwacht',totals.expected)}${tile('Samen betaald',totals.paid)}${tile('Open zonder verrekening',totals.open)}${tile('Tegoeden',totals.excess)}</div>
  ${totals.expected>0&&totals.open!==null?`<label>Voldaan per persoon, samen ${eur(totals.expected-totals.open)} van ${eur(totals.expected)}<progress value="${totals.expected-totals.open}" max="${totals.expected}"></progress></label>`:'<p>Voor voortgang zijn beide grondslagen, percentages, betalingen en een positief doel nodig.</p>'}</section>`+account(v,false)+account(v,true)+`<form id="joint"><h2>Inleg voor ${label(data.selected)}</h2>
  <p>Bedragen in euro’s, hele percentages. Alleen betalingen voor en in deze maand. Leeg is onbekend.</p>
  <div class="grid">${input('rate','Eigen %',v.rate===null?null:v.rate*100)}${input('paid','Zelf betaald',v.paid)}
  ${input('partner','Partner regulier netto',v.partner)}${input('partnerRate','Partner %',v.partnerRate===null?null:v.partnerRate*100)}${input('partnerPaid','Partner betaald',v.partnerPaid)}</div>
  ${prior&&prior.rate!==null&&prior.partnerRate!==null?`<button id="copyRates" type="button">Neem ${prior.rate}% en ${prior.partnerRate}% over van ${label(periodAt(-1))}</button>`:''}
  <button class="primary">Bijdragen bevestigen</button></form>`
}
function hybrid(v){
  const b=balance(v)
  return `<form id="balance"><h2>Privérekening · klopt mijn saldo?</h2>
  <strong>${v.complete?'Saldo bevestigd':'Bevestiging nodig · controleer de bedragen en vink aan'}</strong>
  <p>Alleen loonstortingen en eigen inleg in deze maand. Een waarneming wijzigt de kas niet. Lastenbeheer volgt later.</p>
  <div class="grid">${input('opening','Beginsaldo in €',v.opening)}${input('observed','Saldo op je afschrift in €',v.observed)}</div>
  <label class="tick"><input id="complete" type="checkbox" ${v.complete?'checked':''}> Ik heb beginsaldo, loon en inleg gecontroleerd</label>
  <div class="grid">${tile('Berekend eindsaldo',b.calculated)}${tile('Afschrift min berekening',b.difference)}</div>
  <p class="${b.difference?'warn':''}">${b.difference===null?'Voor de vergelijking zijn beginsaldo, loon, betaling, bevestiging en afschrift nodig.':b.difference===0?'✓ De saldi komen overeen.':'⚠ Je afschrift is '+eur(Math.abs(b.difference))+(b.difference<0?' lager':' hoger')+'. Controleer de stortingen en inleg.'}</p>
  <button class="primary">Saldo bevestigen</button></form>`
}
function dashboard(v){
  const p=result(v)
  return `<section class="hero">Privé vóór lasten<strong>${eur(p.room)}</strong>
  ${v.extra?'Inclusief extra netto':'Alleen regulier netto'} min verwachte bijdrage
  <label><input id="extra" type="checkbox" ${v.extra?'checked':''}> Extra netto in begroting</label></section>
  <div class="grid">${tile('Netto gestort',p.net)}${tile('Bijdrage verwacht',p.expected)}${tile('Kasmutatie',p.cash)}${tile('Nog open',p.open)}</div>
  <details><summary>ⓘ Hoe bereken je de kasmutatie?</summary>Kasmutatie = ontvangen min betaald voor deze maand. Andere lasten ontbreken.${p.fraction?' Uitkomst bevat een deelcent.':''} Bij ontbrekende inleg of loon blijft de kasmutatie onbekend.</details>
  <div class="actions">${link(2,'Betaling toevoegen')}${link(4,'Inzicht')}</div>`
}
function sandbox(v){
  const p=result(v)
  return `<form id="trial"><h2>Vergelijk twee nettolonen</h2>
  <p>Regulier netto per maand, zonder bonus. Beide bedragen gebruiken je eigen bijdragepercentage (${v.rate===null?'onbekend':v.rate+'%'}). Geen bruto-nettoberekening of fiscaal advies.</p>
  <div class="grid">${input('aNet','A · huidig of eigen bedrag (€)',p.regular)}${input('bNet','B · alternatief (€)',null)}</div>
  <button class="primary">Vergelijk A en B</button></form>${temporary}<div class="actions">${link(3,'Naar Overzicht → Bijdrage instellen')}${link(7,'Naar Vermogen → Prognose')}</div>`
}
const temporary='<p>Alleen een rekenproef. Bij wisselen van scherm of maand vervalt de invoer.</p><div id="answer" tabindex="-1"></div>'
function planning(v){
  const b=balance(v),p=result(v)
  return `<form id="forecast"><h2>Privé · komende twaalf maanden</h2>
  <p>Start eind ${label(data.selected)}. Controleer het afgeleide saldo van ${eur(b.calculated)}. Open inleg · ${eur(p.open)}. Afwijking van de waarneming · ${eur(b.difference)}. Deze posten worden niet automatisch verwerkt. Vul zelf het beschikbare beginsaldo in, zonder open verplichtingen. Alleen niet-negatieve startbedragen. Maandinkomen is vooraf ingevuld zonder extra netto, na verwachte inleg.</p>
  <div class="grid">${input('cash','Vrij spaarsaldo',null)}${input('assets','Overig bezit (eigen deel)',null)}
  ${input('debt','Schuld (eigen deel)',null)}${input('incomePlan','Per maand na inleg',p.regular===null||p.expected===null?null:p.regular-p.expected)}
  ${input('cost','Overige maandlasten',null)}${input('goal','Gewenst spaarsaldo',null)}</div>
  <p>Tel het spaarsaldo niet mee bij overig bezit. Vaste inkomsten en lasten, geen rente, aflossing of waardeverandering.</p>
  <button class="primary">Bereken verloop</button></form>${temporary}`
}
function forecastChart(path,wealth,flow,goal){
  const series=[path,path.map((_,i)=>wealth+i*flow),path.map(()=>goal)]
  const low=Math.min(0,...series.flat()),high=Math.max(100,...series.flat())
  const y=n=>24+180*(high-n)/(high-low)
  const lines=series.map((row,j)=>`<polyline class="series${j}" points="${row.map((n,i)=>120+i*51+','+y(n)).join(' ')}"/>`).join('')
  const ticks=path.map((_,i)=>`<text x="${120+i*51}" y="230" text-anchor="middle">${i||'Start'}</text>`).join('')
  return `<div><p>━ Spaarsaldo · ┄ Nettovermogen · ··· Spaardoel ${eur(goal)}</p>
    <div class="scroll" tabindex="0" role="region" aria-label="Verloop per maand vanaf de start. Kies Tabel voor alle bedragen.">
    <svg class="plot" width="764" height="250" viewBox="0 0 764 250" aria-hidden="true">
    <text x="0" y="24">${eur(high)}</text><text x="0" y="208">${eur(low)}</text>
    <path d="M118 ${y(0)} H745"/>${ticks+lines}</svg></div></div>`
}
function calculate(id){
  const read=k=>money($('#'+k).value)
  if(id==='trial'){
    const rate=data.months[data.selected]?.rate
    const a=scenario(read('aNet'),rate),b=scenario(read('bNet'),rate)
    return '<table><caption>Per maand in euro’s</caption><thead><tr><th>Variant</th><th>Inleg</th><th>Privé</th></tr></thead><tbody>'+
      [['A',a.expected,a.room],['B',b.expected,b.room],['Verschil',b.expected-a.expected,b.room-a.room]]
      .map(([name,n,r])=>`<tr><th>${name}</th><td>${eur(n)}</td><td>${eur(r)}</td></tr>`).join('')+'</tbody></table>'
  }
  const {path,flow,wealth,hit}=outlook(...['cash','assets','debt','incomePlan','cost','goal'].map(read))
  const at=i=>{const d=new Date(data.selected+'-01T12:00Z');d.setUTCMonth(d.getUTCMonth()+i);return label(d.toISOString().slice(0,7))}
  const first=path.findIndex(n=>n<0)
  const warning=flow<0?`<div class="warn deficit"><strong>Tekort per maand · ${eur(-flow)}</strong>
    ${first<0?'Het saldo blijft dit jaar niet-negatief.':`<p>Eerste negatieve saldo · ${at(first)} · ${eur(path[first])}</p>
    <strong>Tekort na twaalf maanden · ${eur(-path[12])}</strong>`}</div>`:`<p>Per maand ${eur(flow)}</p>`
  return `${warning}<h2>Spaardoel · ${hit<0?'niet binnen een jaar':hit===0?'al bereikt':'voor het eerst in '+at(hit)}</h2>
  ${view('forecastView')}<div id="forecastViewPanels">${forecastChart(path,wealth,flow,read('goal'))}<div class="scroll">
  <table><caption>Verloop bij gelijkblijvende bedragen</caption><thead><tr><th>Maand</th><th>Saldo</th><th>Vermogen</th></tr></thead>
  <tbody>${path.map((n,i)=>`<tr><th>${at(i)}</th><td class="${n<0?'warn':''}">${eur(n)}</td><td class="${wealth+i*flow<0?'warn':''}">${eur(wealth+i*flow)}</td></tr>`).join('')}</tbody></table></div></div>`
}
function render(){
  say('')
  document.documentElement.dataset.modus=data.theme
  const v=data.months[data.selected]||empty()
  $('#routes').innerHTML=groups.map((group,i)=>group===groups[page]&&['home','pay'].includes(group)?link(i):'').join('')
  host.innerHTML=`<div class="between"><h1 tabindex="-1">${names[page]}</h1>${input('month','Bekijk maand',data.selected,'month')}</div>`+
    [()=>dashboard(v)+chart(),()=>hybrid(v)+dashboard(v),()=>income(v),()=>joint(v),()=>chart()+link(2,'Betaling toevoegen'),
    ()=>'<section><h2>Koopkracht ten opzichte van 2019</h2><p>Geen gevalideerde CPI-reeks. Een hoger loon betekent niet automatisch dat je meer kunt kopen. Bekijk de bedragen zonder inflatiecorrectie.</p>'+link(4)+'</section>',
    ()=>sandbox(v),()=>planning(v),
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
    if(t.id==='copyRates'){
      const prior=data.months[periodAt(-1)]
      $('#rate').value=prior.rate
      $('#partnerRate').value=prior.partnerRate
      say('Controleer beide percentages en bevestig de bijdragen.')
    }
    if(d.go!==undefined)go(+d.go)
    if(d.edit!==undefined){edit=+d.edit;render();$('#net').focus()}
    if(d.month){next.selected=d.month;commit(next,'');go(2)}
    return
  }
  if(e.type==='submit'&&t.id==='salary'&&edit<0){
    next.selected=month($('#day').value.slice(0,7))
  }
  const v=next?.months[next.selected]||empty()
  if(e.type==='change'){
    if(t.id==='day'&&edit<0&&t.validity.valid&&!$('#period').dataset.manual){
      $('#period').value=t.value.slice(0,7)
    }
    if(t.id==='period')t.dataset.manual='true'
    if(['historyView','forecastView'].includes(t.id)){
      const panels=$('#'+t.id+'Panels')
      panels.firstElementChild.hidden=t.value==='Tabel'
      panels.lastElementChild.hidden=t.value==='Grafiek'
      return
    }
    if(['span','second','metric'].includes(t.id)){
      if(t.id==='span'){annual=t.value==='Kalenderjaar';if(!annual)span=parseInt(t.value,10)}
      if(t.id==='second')secondary=t.value
      if(t.id==='metric'){metric=t.value;if(metric===secondary)secondary='Geen'}
      render()
      $('#'+t.id).focus({preventScroll:true})
      return
    }
    if(t.id==='month')next.selected=month(t.value)
    else if(t.id==='theme')next.theme=t.value
    else if(t.id==='extra'){v.extra=t.checked;next.months[next.selected]=v}
    else return
    commit(next,'Bewaard op dit apparaat')
    $('#'+t.id).focus({preventScroll:true})
    return
  }
  if(t.id==='forecast'||t.id==='trial'){
    say('')
    $('#answer').innerHTML=calculate(t.id)
    $('#answer').focus()
    return
  }
  next.months[next.selected]=v
  const val=id=>$('#'+id).value
  if(t.id==='salary'){
    check(val('day').slice(0,7)===next.selected,'Kies een datum in de stortingsmaand.')
    const row={day:Number(val('day').slice(8)),kind:val('kind'),period:val('period')}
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
  $('#'+t.id+' .primary').focus({preventScroll:true})
}
document.addEventListener('input',e=>{
  if(e.target.closest('#trial,#forecast')){$('#answer').replaceChildren();say('')}
})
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
.then(reg=>new Promise((resolve,reject)=>{
  const channel=new MessageChannel()
  const timer=setTimeout(reject,6000)
  channel.port1.onmessage=e=>{
    clearTimeout(timer)
    channel.port1.close()
    if(e.data===true)resolve()
    else reject()
  }
  reg.active.postMessage('check-a3',[channel.port2])
}))
.then(()=>$('#offline').textContent='Offline gereed').catch(()=>$('#offline').textContent='Offline mislukt')
