(function(){
const BASE='vastelasten';
const DKEY=BASE+'.v2';
const CFGKEY=BASE+'.v2.sync';
const UIKEY=BASE+'.ui';
const CORE_MODE_KEY=BASE+'.v3.core';
const CORE_PROFILES_KEY=BASE+'.v3.profiles';
const CORE_ACTIVE_KEY=BASE+'.v3.active-profile';
const CORE_DRAFT_KEY=BASE+'.v3.workspace-draft';
const CORE_STAGING_KEY=BASE+'.v3.legacy-staging';
const CORE_EMPTY_SETUP_KEY=BASE+'.v3.empty-setup';
let coreStagingMerged=false;
let coreProfile=null, coreProfiles=[], coreMode=false, coreSetupMode=false;
try{
  const raw=localStorage.getItem(CORE_MODE_KEY);
  const legacy=raw&&raw!=='1'?JSON.parse(raw):null;
  let stored=[];
  try{stored=JSON.parse(localStorage.getItem(CORE_PROFILES_KEY)||'[]');}catch(e){}
  coreProfiles=Array.isArray(stored)?stored.filter(p=>p&&p.version===1):[];
  if(!coreProfiles.length&&legacy&&legacy.version===1){
    coreProfile={...legacy,id:legacy.id||'default',workspaceId:legacy.workspaceId||'default',name:legacy.name||'Mijn administratie',storageType:legacy.localOnly?'local':'online'};
    coreProfiles=[coreProfile];
    localStorage.setItem(CORE_PROFILES_KEY,JSON.stringify(coreProfiles));
  }
  if(!coreProfiles.length&&raw==='1'){
    coreProfile={version:1,id:'default',workspaceId:'default',name:'Mijn administratie',me:'p1'};
    coreProfiles=[coreProfile];
    localStorage.setItem(CORE_PROFILES_KEY,JSON.stringify(coreProfiles));
  }
  // Open direct de laatst gebruikte administratie; wisselen of een nieuwe maken
  // blijft vanaf het inlogscherm mogelijk via de twee secundaire acties.
  if(coreProfiles.length){
    const activeId=localStorage.getItem(CORE_ACTIVE_KEY);
    let remembered=null;
    try{
      const saved=JSON.parse(localStorage.getItem(CORE_MODE_KEY)||'null');
      if(saved&&saved.version===1) remembered=coreProfiles.find(p=>p.id===saved.id)||null;
    }catch(e){}
    coreProfile=coreProfiles.find(p=>p.id===activeId)||remembered||coreProfiles[0];
    coreMode=true;
    coreSetupMode=false;
    localStorage.setItem(CORE_ACTIVE_KEY,coreProfile.id);
  }else{
    coreProfile=null;
    coreMode=false;
  }
}catch(e){coreProfiles=[];coreProfile=null;coreMode=false;}
let coreRuntime=null, coreRuntimeWorkspaceId=null, pendingWorkspaceId=null;
try{const draft=localStorage.getItem(CORE_DRAFT_KEY);if(!coreProfile&&draft&&/^[a-f0-9-]{8,64}$/i.test(draft))pendingWorkspaceId=draft;}catch(e){}
let coreReady=false, coreConnected=false, corePersistError='';
let coreGateStep='personal', pendingPersonalPassword='', coreSetupTab='new';
let vaultChoiceDismissed=false;
function saveCoreProfile(profile=coreProfile){
  if(!profile) return;
  const normalized={...profile,id:profile.id||profile.workspaceId||'default',workspaceId:profile.workspaceId||'default',
    name:String(profile.name||'Mijn administratie').trim()||'Mijn administratie',
    storageType:profile.localOnly?'local':(profile.storageType||'online')};
  const index=coreProfiles.findIndex(p=>p.id===normalized.id);
  if(index<0) coreProfiles.push(normalized); else coreProfiles[index]=normalized;
  coreProfile=normalized; coreMode=true;
  localStorage.setItem(CORE_PROFILES_KEY,JSON.stringify(coreProfiles));
  localStorage.setItem(CORE_ACTIVE_KEY,normalized.id);
  localStorage.setItem(CORE_MODE_KEY,JSON.stringify(normalized));
}
function selectCoreProfile(id){
  const profile=coreProfiles.find(p=>p.id===id);
  if(!profile) return;
  coreProfile=profile; coreMode=true; coreSetupMode=false; vaultChoiceDismissed=false;
  coreGateStep='personal'; pendingPersonalPassword='';
  coreReady=false; coreConnected=false; corePersistError=''; syncError='';
  pendingWorkspaceId=null; localStorage.removeItem(CORE_DRAFT_KEY);
  cfg=profile.localOnly?null:{owner:profile.owner,repo:profile.repo,me:profile.me,salt:{},iter:{}};
  if(cfg) localStorage.setItem(CFGKEY,JSON.stringify(cfg)); else localStorage.removeItem(CFGKEY);
  ui.me=profile.me||ui.me||'p1'; saveUi();
  localStorage.setItem(CORE_ACTIVE_KEY,profile.id);
  localStorage.setItem(CORE_MODE_KEY,JSON.stringify(profile));
  state={samen:EMPTY(),eigen:EMPTY()};
  renderCoreGate(); renderSyncPanel();
  ensureCoreRuntime().then(()=>renderCoreGate()).catch(e=>{syncError=e.message||'PWA-Core kon niet worden geladen.';renderCoreGate();});
}
function newWorkspaceId(){
  if(globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{
    const r=Math.random()*16|0; return (c==='x'?r:(r&3|8)).toString(16);
  });
}
function coreWorkspaceChooserHtml(){
  if(!coreSetupMode||!coreProfiles.length) return '';
  return '<div class="hist"><h4>Bestaande gegevenskluizen</h4><p class="note">Kies een administratie om te openen. De gegevens blijven gescheiden; teruggaan naar dit scherm wist niets.</p>'+
    coreProfiles.map(p=>'<div class="row" style="grid-template-columns:1fr auto"><div><b>'+esc(p.name||'Mijn administratie')+'</b><div class="meta"><span class="chip info">'+(p.localOnly?'Lokaal op dit apparaat':'Online · privérepository')+'</span>'+(p.repo?'<span>'+esc(p.owner+'/'+p.repo)+'</span>':'')+(!p.localOnly&&p.workspaceId&&p.workspaceId!=='default'?'<span>Kluiscode: <code>'+esc(p.workspaceId)+'</code></span>':'')+'</div></div><button class="btn primary" data-workspace-select="'+esc(p.id)+'">Kies kluis</button></div>').join('')+'</div>';
}
const IS_PWA=!!document.querySelector('link[rel="manifest"]');
const IS_CR06_PREVIEW=location.hostname==='gertjun.github.io'&&location.pathname.startsWith('/vaste-lasten-pr9-preview/');
/* standaardcategorieën; namen en kleuren zijn aan te passen en er kunnen eigen categorieën bij (samen.cats) */
const BASE_CATS=[
  {id:'wonen',name:'Wonen',c:'c1'},
  {id:'verzekering',name:'Verzekeringen',c:'c7'},
  {id:'energie',name:'Energie & water',c:'c4'},
  {id:'abonnement',name:'Abonnementen',c:'c3'},
  {id:'belasting',name:'Belastingen',c:'c8'},
  {id:'vervoer',name:'Vervoer',c:'c6'},
  {id:'overig',name:'Overig',c:'c9'}];
/* acht gecontroleerde kleuren (ook voor kleurenblinden te onderscheiden) plus grijs */
const PALETTE=[['c1','blauw'],['c2','oranje'],['c3','zeegroen'],['c4','geel'],['c5','roze'],['c6','groen'],['c7','paars'],['c8','rood'],['c9','grijs']];
const safeCatColor=(value,fallback='c9')=>PALETTE.some(([token])=>token===value)?value:fallback;
const MONTHS=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
const FREQ={m:'maandelijks',q:'per kwartaal',h:'per half jaar',y:'jaarlijks',o:'eenmalig'};
const PERIOD={m:1,q:3,h:6,y:12};
const PRUNE_DAYS=180;
/* oudste appversie die de huidige gegevens goed begrijpt en veilig terugschrijft (2.20.0).
   Verhoog dit bij een wijziging in het datamodel die een oudere versie verkeerd zou opslaan;
   apparaten met een oudere versie vragen dan eerst om bij te werken en wijzigen niets. */
const DATA_NEEDS='3.1.0';              // Conflictbeoordeling vereist appversie 3.1.0 of nieuwer
const APP_VERSION='3.10.4';         // wordt bij het bouwen ingevuld uit CHANGELOG.md
const WISHLIST=/*WISHLIST*/[{"nr":"1","title":"Bankafschrift importeren","size":"groot","text":"Download een CSV van je bank (ING, Rabobank, ABN AMRO) en laat de app afschrijvingen herkennen: bekende lasten automatisch afvinken en nieuwe terugkerende betalingen voorstellen. Alles wordt op je apparaat verwerkt."},{"nr":"3","title":"Buffer voor de gezamenlijke rekening","size":"middel","text":"Verloop per maand van wat er minimaal op de gezamenlijke rekening moet staan, zodat kwartaal-, halfjaar- en jaarlasten nooit tot een tekort leiden."},{"nr":"5","title":"Herinneringen via je agenda","size":"klein","text":"Agendabestand met alle afschrijvingen als terugkerende afspraken, plus een badge op het app-icoon met het aantal lasten dat nog moet worden afgevinkt."},{"nr":"6","title":"Vergrendelen met Face ID","size":"middel","text":"Ontgrendelen met Face ID of Touch ID, met versleuteling van de gegevens op het apparaat zelf. Eis: na het verwijderen en opnieuw installeren van de app (bijvoorbeeld voor een nieuw icoon) werkt je bestaande passkey meteen weer en vraagt de app niet om een nieuwe. Daarvoor vraagt de app om een passkey voor deze website zonder te weten welke, geeft dezelfde passkey altijd dezelfde sleutel (PRF), en staat de daarmee vergrendelde sleutel versleuteld in je privé-repository. Alleen het GitHub-token vul je na opnieuw installeren nog één keer in."},{"nr":"11","title":"Zien wat je partner heeft gewijzigd","size":"klein","text":"Bij het openen een melding zoals \"Anne heeft Energie aangepast en Hypotheek afgevinkt\", en een logboek van wijzigingen in de gezamenlijke lasten. Eigen lasten blijven privé."}]/*END*/;      // wordt bij het bouwen ingevuld uit WISHLIST.md
const CHANGELOG=/*CHANGELOG*/[{"version":"3.10.4","date":"2 januari 2027","items":["Hersteld: een apparaat met volle opslag kon na heropenen nieuwere gegevens op GitHub overschrijven met zijn oude stand. Dat gebeurt niet meer.","Let op: meldde een apparaat eerder een volle opslag of \"Ontgrendelen mislukte en de sessie kon niet veilig worden vrijgegeven.\" en is de app daarna gesloten, dan herstelt deze update dat apparaat niet. Doe daar dan dit:","Stap 1: Zet internet uit vóór je ontgrendelt. Online ontgrendelen zet de oude stand meteen op GitHub.","Stap 2: Open de app, ontgrendel en maak een back-up als er op dit apparaat wijzigingen staan die nergens anders staan.","Stap 3: Sluit de app en open hem opnieuw, nog steeds zonder internet en zonder te ontgrendelen. Kies “Kies kluis” en daarna “Lokale kluizen van deze administratie vervangen”. Dit wist alleen de kluizen op dit apparaat.","Stap 4: Zet internet aan, kies dezelfde administratie en ontgrendel. De app haalt de gegevens van GitHub op.","Stap 5: Zet de back-up alleen terug als je hem nodig hebt. Terugzetten voegt samen, maar staat een last op beide plekken, dan wint de versie uit de back-up."]},{"version":"3.10.3","date":"28 december 2026","items":["Hersteld: je wachtwoord wijzigen terwijl er nog een wijziging werd opgeslagen, kon die wijziging verloren laten gaan. De app bewaart nu altijd de nieuwste gegevens.","Hersteld: bij het bijwerken haalt de app alle bestanden vers op, zodat er geen oud bestand achterblijft."]},{"version":"3.10.2","date":"2 december 2026","items":["Synchronisatiedetails per actieve kluis in de pilot."]},{"version":"3.10.1","date":"25 november 2026","items":["Hersteld: gedeelde Core-opmaak beperkt tot instellingen en inlogscherm."]},{"version":"3.10.0","date":"25 november 2026","items":["Landings- en inlogscherm en instellingen geharmoniseerd met de andere PWA-Core-apps; twee kluizen en bestaande bediening blijven behouden."]},{"version":"3.9.1","date":"25 november 2026","items":["Hersteld: beide QR-koppelvensters worden op normale breedte getoond; grafiekstijl botst niet meer met Core."]},{"version":"3.9.0","date":"25 november 2026","items":["PWA-Core v1.4.0: koppel beide actieve kluizen met twee QR-codes of tekstcodes, zonder pincode of wachtwoord."]},{"version":"3.8.5","date":"18 november 2026","items":["Beveiliging: de QR-koppeling gebruikt PWA-Core v1.3.0 en draagt uitsluitend GitHub Sync-instellingen over. Kluisgegevens en wachtwoorden worden niet meegestuurd; de gebruiker en wachtwoorden worden op het nieuwe apparaat apart gekozen en ingevoerd."]},{"version":"3.8.4","date":"18 november 2026","items":["Vereenvoudigd: het inlogscherm vraagt eerst alleen om je eigen wachtwoord en pas na een juiste controle om het gezamenlijke wachtwoord.","Verbeterd: één knop Inloggen kiest automatisch online synchroniseren of lokaal ontgrendelen; passkey blijft éénstaps toegang tot beide actieve kluizen.","Verbeterd: andere kluis kiezen en een nieuwe kluis aanmaken zijn aparte, kleinere acties."]},{"version":"3.8.3","date":"18 november 2026","items":["Technisch: bijgewerkt naar de immutable PWA-Core v1.2.2-release. De verwijderafhandeling van Vaste Lasten gebruikt de eigen gegevensvelden del en u; regressietests controleren rechtstreeks de bestaande app-samenvoegfunctie: een aantoonbaar nieuwere hercreatie blijft behouden, terwijl een gelijke timestamp door de verwijdering wordt geblokkeerd."]},{"version":"3.8.2","date":"17 november 2026","items":["Verbeterd: Vaste Lasten gebruikt PWA-Core v1.2.1 voor WebAuthn-passkeys. Nieuwe bundle-passkeys gebruiken een aparte Core-scope; bestaande passkeys blijven herkenbaar."]},{"version":"3.8.1","date":"17 november 2026","items":["Opgelost: nieuwe passkeys gebruiken een compacte WebAuthn-gebruikersidentificatie. Ook lange workspacenamen blijven binnen de limiet van 64 bytes; opnieuw koppelen herkent deze nieuwe identificatie."]},{"version":"3.8.0","date":"17 november 2026","items":["Verbeterd: de QR-koppeling gebruikt nu de generieke, geteste apparaatkoppeling uit PWA-Core v1.2.0.","Beveiliging: de QR-overdracht is aan Vaste Lasten gebonden en de gebruikte-code-markering wordt pas na een geslaagde kluiskoppeling opgeslagen."]},{"version":"3.7.0","date":"17 november 2026","items":["Nieuw: koppel een tweede apparaat met een QR-code. De workspace, kluiskeuze en GitHub Sync-instellingen worden versleuteld overgedragen; op beide apparaten zijn de twee kluiswachtwoorden nodig.","Beveiliging: de QR-code bevat geen leesbare wachtwoorden of GitHub-token, verloopt na drie minuten en is per ontvangend apparaat eenmalig te gebruiken."]},{"version":"3.6.3","date":"17 november 2026","items":["Verbeterd: een fout door een afwijkende workspace-identiteit toont nu het betrokken kluisdomein en de verwachte en aangetroffen kluiscode.","Beveiliging: de validatie blijft strikt; er wordt niets automatisch aangepast of overschreven."]},{"version":"3.6.2","date":"17 november 2026","items":["Opgelost: back-upherstel in benoemde administraties behoudt nu de kluisidentiteit; de beveiligingscontrole blijft verkeerde administraties weigeren.","Nieuw: regressietests controleren de workspace-identiteit en het bestaande gedrag van de standaardadministratie."]},{"version":"3.6.1","date":"17 november 2026","items":["Opgelost: een back-up terugzetten in PWA-Core wacht nu op bevestigde lokale opslag in beide actieve kluizen voordat de app succes meldt.","Verbeterd: een opslagfout wordt apart gemeld en niet langer verward met een ongeldige back-up."]},{"version":"3.6.0","date":"17 november 2026","items":["Nieuw: meerdere benoemde administraties naast elkaar, met een duidelijke keuze voor lokaal of online en een eigen naam per administratie.","Nieuw: online administraties kunnen via een kluiscode op een ander apparaat worden gekoppeld; elke administratie heeft een eigen opslagruimte."]},{"version":"3.5.0","date":"17 november 2026","items":["Nieuw: vanaf het vergrendelscherm kun je terug naar het scherm om een bestaande of nieuwe kluis in te stellen, ook als de wachtwoorden niet werken.","Beveiliging: teruggaan naar instellen verwijdert niets. Lokale Core-kluizen vervangen vereist een aparte bevestiging; alleen de lokale kluizen en passkey-koppeling op dit apparaat worden gewist. GitHub-bestanden en gegevens op andere apparaten blijven behouden."]},{"version":"3.4.0","date":"17 november 2026","items":["Nieuw: een bestaande lokale PWA-Core-kluis veilig aan GitHub Sync koppelen, met behoud van de versleutelde gegevens en wachtwoorden.","Nieuw: op een tweede apparaat rechtstreeks een bestaande PWA-Core-kluis koppelen; de gedeelde kluis wordt opgehaald en alleen de eigen persoonlijke kluis wordt geopend of zo nodig leeg aangemaakt.","Beveiliging: onbekende bestaande GitHub-bestanden worden nooit overschreven; een gedeeltelijke publicatie kan na SHA-controle veilig worden hervat. Oude legacybestanden blijven onaangeraakt."]},{"version":"3.3.0","date":"16 november 2026","items":["Nieuw: bij een niet-gekoppelde installatie eerst expliciet een kluis kiezen: een bestaande kluis via GitHub Sync koppelen of een nieuwe lokale kluis aanmaken.","Nieuw: lokale-only PWA-Core-kluizen kunnen zonder GitHub Sync worden aangemaakt en blijven afzonderlijk versleuteld op dit apparaat.","Beveiliging: bestaande niet-lege lokale kluizen worden nooit overschreven en gedeeltelijke lege starts kunnen veilig worden hervat."]},{"version":"3.2.0","date":"16 november 2026","items":["Nieuw: veilige schone start van Vaste Lasten met drie onafhankelijke lege PWA-Core-kluizen. Het eerste apparaat maakt de gedeelde en eigen kluis aan; het tweede apparaat sluit aan op de gedeelde kluis en maakt alleen de eigen persoonlijke kluis aan.","Beveiliging: bestaande Core-kluizen met inhoud worden geweigerd; er is geen automatische reset of overschrijving. Oude lokale en remote gegevens worden niet geïmporteerd of verwijderd.","Verbeterd: na een schone start worden oude lokale gegevens expliciet buiten de automatische legacy-samenvoeging gehouden totdat de afzonderlijke opruimstap is uitgevoerd."]},{"version":"3.1.1","date":"16 november 2026","items":["Opgelost: fictieve voorbeeldlasten worden bij het koppelen en samenvoegen volledig uit de lokale toestand gefilterd en kunnen geen conflictbeoordelingen veroorzaken.","Verbeterd: eerder opgeslagen reviewtaken die uitsluitend uit voorbeeldlasten bestaan, worden veilig opgeschoond zonder echte conflicten te verwijderen."]},{"version":"3.1.0","date":"16 november 2026","items":["Nieuw: gelijktijdige wijzigingen met dezelfde wijzigingstijd worden bewaard als reviewconflict; kies zelf welke versie leidend wordt.","Nieuw: openstaande conflicten en beslissingen worden per versleutelde kluis gesynchroniseerd en blijven behouden bij offline apparaten.","Verbeterd: voorlopige tie-breakers zijn deterministisch; gelijktijdige, verschillende gebruikerskeuzes leiden tot een nieuw reviewconflict."]},{"version":"3.0.0","date":"14 november 2026","items":["Nieuw: Vaste Lasten gebruikt PWA-Core v1.4.0 met drie onafhankelijke, versleutelde kluizen: gezamenlijk, persoonlijk voor persoon 1 en persoonlijk voor persoon 2.","Nieuw: gegevens worden op het apparaat versleuteld opgeslagen en per actieve kluis gesynchroniseerd. Offline ontgrendelen en werken blijft mogelijk.","Nieuw: ontgrendelen met een passkey of biometrie per kluis, inclusief het opnieuw koppelen van een bestaande passkey na herinstallatie.","Verbeterd: de migratie synchroniseert eerst de bestaande gegevens, plaatst daarna een updatebarrière voor oudere appversies en behoudt de legacybestanden als terugvaloptie.","Let op: migreer ieder apparaat afzonderlijk met de bestaande gezamenlijke en eigen wachtwoorden. Gebruik op alle apparaten dezelfde Core-wachtwoorden. Oudere appversies worden na de eerste migratie geblokkeerd totdat ze zijn bijgewerkt."]},{"version":"2.29.3","date":"12 november 2026","items":["Opgelost: een ontbrekende komma in de ingebouwde changelog is hersteld. Hierdoor kan de app-JavaScript weer correct worden ingelezen.","Nieuw: CI controleert voortaan of de ingebouwde changelog geldige JSON is."]},{"version":"2.29.2","date":"12 november 2026","items":["Verbeterd: de GitHub-token staat niet meer leesbaar in de lokale configuratie. De app bewaart hem versleuteld in IndexedDB met AES-GCM en een niet-exporteerbare sleutel.","Verbeterd: bestaande koppelingen worden bij het openen automatisch naar de nieuwe tokenopslag overgezet. Ontkoppelen wist ook de token en de lokale sleutel."]},{"version":"2.29.1","date":"12 november 2026","items":["Opgelost: synchroniseren meldt nu een fout als GitHub een wijziging na vier pogingen nog niet heeft bevestigd. De app toont dan niet langer ten onrechte 'Gesynchroniseerd'.","Nieuw: automatische tests controleren de uitkomsten van synchroniseren bij conflicten en herhaalde pogingen."]},{"version":"2.29.0","date":"10 november 2026","items":["Verbeterd: sterkere versleuteling, net als in je andere apps. Een nieuw wachtwoord (bij Wachtwoord wijzigen of een nieuwe koppeling) wordt voortaan met 600.000 rondes omgezet in een sleutel, in plaats van 310.000. Dat maakt raden ruim twee keer zo traag.","Verbeterd: je huidige bestanden en wachtwoorden blijven gewoon werken. Elk bestand onthoudt zelf met hoeveel rondes het versleuteld is.","Let op: werk eerst ook het apparaat van Wies bij voordat een van jullie het gezamenlijke wachtwoord wijzigt. Een oudere versie kan een bestand met het nieuwe aantal rondes niet openen en zegt dan dat het wachtwoord niet klopt. Na bijwerken werkt het weer; er gaat niets verloren."]},{"version":"2.28.1","date":"10 november 2026","items":["Verbeterd: de wishlist heeft bij #6 Vergrendelen met Face ID een extra eis: verwijder je de app en installeer je hem opnieuw, bijvoorbeeld voor een nieuw icoon, dan werkt je bestaande passkey meteen weer en hoef je geen nieuwe aan te maken."]},{"version":"2.28.0","date":"10 november 2026","items":["Nieuw: maken jullie ieder een vast percentage over naar de gezamenlijke rekening, dan rekent de app jullie aandeel in de gezamenlijke lasten zelf uit op basis van wat ieder overmaakt. Maak jij € 3.123,56 over en Wies € 1.678,00, dan is jouw aandeel 65%. Dat werkt ook met een ingevuld bedrag voor je partner.","Verbeterd: het berekende aandeel geldt overal waar het vaste percentage gold: de labels Samen · jij, Inzicht, Wat als en verrekenen. Een eigen verdeling bij een last blijft voorgaan.","Verbeterd: jullie inkomens zijn voortaan zichtbaar voor elkaar. Het vinkje Deel mijn inkomen is weg; een ingevuld inkomen staat versleuteld in jullie gezamenlijke bestand, zodat beide apparaten met dezelfde bedragen rekenen. Je eigen lasten blijven alleen voor jou.","Let op: werk ook het apparaat van je partner bij. Een oudere versie rekent nog met het vaste percentage."]},{"version":"2.27.0","date":"10 november 2026","items":["Nieuw: deelt je partner het inkomen niet, vul dan zelf in hoeveel je partner per maand naar de gezamenlijke rekening overmaakt. Dat doe je onder Instellingen → Huishouden → Verdeling. Het blok Gezamenlijke rekening rekent daar dan mee, met het label Ingevuld.","Verbeterd: het ingevulde bedrag is gedeeld, dus je partner ziet het ook en kan het aanpassen. Deelt je partner later het inkomen, dan rekent de app weer met het afgesproken percentage daarvan.","Opgelost: een bedrag met een punt als duizendtal, zoals 1.800, werd gelezen als € 1,80. Nu is het € 1.800,00, in alle bedragvelden. Een bedrag als 152.35 blijft € 152,35."]},{"version":"2.26.1","date":"10 november 2026","items":["Verbeterd: de handleiding (README.md) zegt nu dat je het percentage voor de gezamenlijke rekening bij Verdeling invult, en dat dat percentage gedeeld is en je inkomen niet."]},{"version":"2.26.0","date":"10 november 2026","items":["Nieuw: het percentage van jullie netto inkomen dat ieder naar de gezamenlijke rekening overmaakt, stel je nu samen in onder Instellingen → Huishouden → Verdeling. Het geldt voor jullie allebei; je hoeft het maar één keer in te vullen.","Nieuw: het blok Gezamenlijke rekening in het Overzicht toont dan wat ieder overmaakt, en of dat samen genoeg is voor de gezamenlijke lasten: wat er per maand overblijft of hoeveel er tekortkomt.","Verbeterd: het bedrag van je partner zie je zodra je partner het inkomen deelt onder Inkomen. Je eigen inkomen blijft privé tot je zelf kiest voor delen.","Let op: had je in 2.25.0 een percentage ingevuld bij Inkomen, dan staat dat nu bij Verdeling. Tik daar op Verdeling opslaan, dan geldt het ook voor je partner."]},{"version":"2.25.0","date":"10 november 2026","items":["Nieuw: maken jullie elk een vast deel van je netto inkomen over naar de gezamenlijke rekening, vul dat percentage dan in bij Instellingen → Huishouden → Inkomen, bijvoorbeeld 75. Inzicht rekent je vaste lasten dan als die bijdrage plus je eigen lasten, in plaats van je deel van de gezamenlijke lasten.","Verbeterd: onder Inkomen en wat overblijft zie je hoe je vaste lasten zijn opgebouwd: je bijdrage aan de gezamenlijke rekening en je eigen lasten. Wat als rekent vrij te besteden op dezelfde manier.","Verbeterd: de bijdrage staat net als je inkomen alleen in je eigen versleutelde bestand. Laat je het veld leeg, dan blijft alles zoals het was."]},{"version":"2.24.4","date":"9 november 2026","items":["Verbeterd: op de laptop en de iPad liggend staat de knop Nieuwe last in de zijbalk, onder de naam van de app en boven Overzicht. Ingeklapt is het een plusknop.","Verbeterd: de synchronisatiestatus staat in de zijbalk direct onder het versienummer. Ingeklapt zie je hem als gekleurde stip; wijs hem aan voor de status. Boven het werkvlak staat nu alleen de naam van het onderdeel.","Opgelost: op de iPad liggend stond het pictogram van de app in de ingeklapte zijbalk niet precies in het midden."]},{"version":"2.24.3","date":"9 november 2026","items":["Verbeterd: de code voor de overstap van versie 1 naar 2 uit oktober is opgeruimd, want alle apparaten zijn al over. Een back-up van vóór die tijd kun je nog steeds terugzetten."]},{"version":"2.24.2","date":"9 november 2026","items":["Verbeterd: overbodige regels uit het sjabloon waarmee de app ooit begon, zijn opgeruimd. Je ziet geen verschil."]},{"version":"2.24.1","date":"9 november 2026","items":["Verbeterd: opmaak die nergens meer gebruikt werd, is uit de app gehaald. Je ziet geen verschil."]},{"version":"2.24.0","date":"5 november 2026","items":["Nieuw: Wachtwoord wijzigen onder Instellingen → Synchronisatie. Kies het gezamenlijke of je eigen wachtwoord, vul het huidige in en twee keer het nieuwe. De app versleutelt je gegevens in GitHub opnieuw met het nieuwe wachtwoord.","Nieuw: is een wachtwoord op een ander apparaat gewijzigd, dan vraagt de app één keer om het nieuwe wachtwoord, alleen dat ene. Wat je op dat apparaat had gewijzigd blijft bewaard.","Verbeterd: een vorige versie van vóór een wachtwoordwijziging kun je nog terugzetten op apparaten die toen al gekoppeld waren.","Let op: werk eerst alle apparaten bij, ook die van je partner, voordat je het gezamenlijke wachtwoord wijzigt. Een oudere versie vraagt je anders om te ontkoppelen en opnieuw te koppelen."]},{"version":"2.23.3","date":"5 november 2026","items":["Verbeterd: op de laptop staan de blokken in Instellingen netjes in een raster. Blokken naast elkaar zijn even hoog en hun knoppen, zoals Inkomen opslaan en Loondag opslaan, staan onderaan op één lijn.","Opgelost: bij Over de app stond het blok Op je startscherm iets lager dan het blok met de versie."]},{"version":"2.23.2","date":"5 november 2026","items":["Verbeterd: op de laptop staat Instellingen nu als een lijst. Links de koppen Synchronisatie, Huishouden, Weergave, Gegevens en Over de app, met een korte omschrijving en de status; rechts, over twee kolommen, de blokken van de kop die je kiest. Op een breed scherm staan die blokken naast elkaar. De app onthoudt je keuze per apparaat.","Verbeterd: op de iPhone en de iPad staand blijft Instellingen zoals het was, met groepen die je in- en uitklapt."]},{"version":"2.23.1","date":"5 november 2026","items":["Verbeterd: de labels Samen en Eigen zijn beter van elkaar te onderscheiden. Samen is nu gevuld in je accentkleur, Eigen blijft omlijnd. Dat werkt in elke accentkleur, ook Leisteen, en in licht en donker."]},{"version":"2.23.0","date":"4 november 2026","items":["Verbeterd: op de laptop en de iPad liggend is de zijbalk een eigen vlak over de volle hoogte van het scherm, smaller en rustiger, met de versie onder de naam. Op de iPhone en de iPad staand blijft alles zoals het was.","Nieuw: boven het werkvlak staat nu de naam van het onderdeel, met rechts de synchronisatiestatus en de knop Nieuwe last.","Nieuw: klap de zijbalk in met het pijltje bovenin of de toets [. Je ziet dan alleen de pictogrammen en het werkvlak wordt breder; wijs een pictogram aan om de naam te zien. De app onthoudt je keuze per apparaat."]},{"version":"2.22.2","date":"4 november 2026","items":["Opgelost: op de laptop sprongen de groepen in Instellingen naar een andere kolom als je er een in- of uitklapte. Elke groep heeft nu een vaste plek: Synchronisatie en Huishouden links, Weergave, Gegevens en Over de app rechts, en op een breed scherm Huishouden in een eigen kolom ertussen. Uitklappen maakt alleen die kolom langer."]},{"version":"2.22.1","date":"30 oktober 2026","items":["Verbeterd: in Maand en het Overzicht zijn alle afschrijvingen even hoog, ook als er geen jouw deel onder het bedrag staat. Een heel lange naam wordt na twee regels afgekort; tik erop om hem helemaal te zien."]},{"version":"2.22.0","date":"30 oktober 2026","items":["Nieuw: tik in Lasten op het gekleurde bolletje voor een categorie om meteen een andere kleur te kiezen. De blokken en het bolletje krijgen direct de nieuwe kleur, en je partner ziet hem ook.","Verbeterd: de kleurvakjes bij Instellingen → Huishouden → Categorieën zijn groter, zodat je ze op de iPhone makkelijker raakt."]},{"version":"2.21.1","date":"30 oktober 2026","items":["Verbeterd: in Lasten krijgt elk blok een lichte tint van de kleur van zijn categorie, net als het bolletje bij de categorie. Zo zie je in één oogopslag waar een last bij hoort, ook als je op bedrag of naam sorteert."]},{"version":"2.21.0","date":"30 oktober 2026","items":["Nieuw: Vorige versie herstellen onder Instellingen → Synchronisatie. Elke synchronisatie bewaart een versie in GitHub; kies een moment en zet je gezamenlijke of eigen lasten, afvinkjes, categorieën, verrekeningen en scenario's terug zoals ze toen waren. Ook op het apparaat van je partner.","Verbeterd: terugzetten is zelf ook een nieuwe versie, dus je kunt het weer ongedaan maken. Namen, verdeling, inkomen en loondag blijven zoals ze nu zijn."]},{"version":"2.20.0","date":"30 oktober 2026","items":["Nieuw: je gegevens onthouden welke versie van de app ze minstens nodig hebben. Heeft een ander apparaat ze opgeslagen met een nieuwere versie, dan vraagt de app eerst om bij te werken, met een knop Nu bijwerken. Tot die tijd synchroniseert hij niet en kun je niets wijzigen, zodat een oudere versie niets verkeerd kan opslaan.","Let op: werk alle apparaten bij, ook dat van je partner. Deze bescherming werkt pas op apparaten met versie 2.20.0 of nieuwer."]},{"version":"2.19.0","date":"30 oktober 2026","items":["Nieuw: bij het koppelen kies je een wachtwoord van minstens 12 tekens dat niet makkelijk te raden is. Een meter laat zien of het Zwak, Redelijk of Sterk is. Een wachtzin van vier losse woorden, zoals fiets regen koffie lantaarn, is sterk en makkelijk te onthouden.","Nieuw: tik op het oogje naast een wachtwoordveld om te zien wat je typt.","Verbeterd: je huidige wachtwoorden blijven gewoon werken, ook op een nieuw apparaat. De strengere eis geldt alleen voor een nieuw wachtwoord."]},{"version":"2.18.5","date":"30 oktober 2026","items":["Verbeterd: op de iPhone en iPad opent een back-up, Excel-bestand of CSV nu het deelmenu. Kies Bewaar in Bestanden of AirDrop naar je laptop; je loopt niet meer vast in een voorbeeldscherm. Op de laptop blijft het een gewone download."]},{"version":"2.18.4","date":"30 oktober 2026","items":["Verbeterd: de app onthoudt welke lasten, categorieën, verrekeningen en scenario's je hebt verwijderd, zodat ze niet terugkomen via een ander apparaat. Die aantekeningen worden nu na 180 dagen opgeruimd, zodat je gegevens niet blijven groeien.","Let op: heeft een apparaat langer dan een half jaar niet gesynchroniseerd, open het dan eerst en laat het bijwerken. Anders kan een last die je in die tijd hebt verwijderd terugkomen."]},{"version":"2.18.3","date":"30 oktober 2026","items":["Verbeterd: de app wacht na een wijziging tien seconden voordat hij synchroniseert. Vink je vijf lasten achter elkaar af, dan gaat dat in één keer naar GitHub in plaats van in vijf aparte opslagmomenten, zodat je data-repository niet onnodig groeit.","Verbeterd: verlaat je de app of ga je naar een ander tabblad, dan synchroniseert hij meteen. Zolang een wijziging wacht, staat er Wacht op synchroniseren."]},{"version":"2.18.2","date":"30 oktober 2026","items":["Opgelost: had je de app in twee tabbladen of vensters open, bijvoorbeeld op je laptop, dan kon het ene tabblad de wijzigingen van het andere overschrijven. Tabbladen nemen elkaars wijzigingen nu direct over.","Verbeterd: de app vraagt de browser je gegevens blijvend te bewaren, zodat iOS ze niet opruimt als er weinig ruimte is. Onder Instellingen → Gegevens zie je of dat gelukt is."]},{"version":"2.18.1","date":"30 oktober 2026","items":["Verbeterd: op een breed scherm, zoals een laptop of externe monitor, gebruikt de app nu de volle breedte. De zijbalk is wat smaller.","Verbeterd: op een heel breed scherm staat het Overzicht in drie kolommen, zodat je alles in één keer ziet."]},{"version":"2.18.0","date":"29 oktober 2026","items":["Nieuw: stel onder Instellingen → Huishouden je loondag in. Valt die in het weekend of op een feestdag, dan rekent de app met de werkdag ervoor, zoals vrijdag 23 oktober in plaats van zondag 25 oktober.","Nieuw: Tot je loon in het Overzicht. Je ziet hoeveel er tot je volgende loon nog van je eigen rekening afgaat: je eigen lasten en gezamenlijke lasten die je zelf betaalt. Gezamenlijke lasten van de gezamenlijke rekening tellen niet mee.","Verbeterd: met een loondag loopt Eerstvolgende in het Overzicht door tot je volgende loon, in plaats van twee weken vooruit.","Verbeterd: je loondag staat net als je inkomen alleen in je eigen versleutelde bestand."]},{"version":"2.17.0","date":"29 oktober 2026","items":["Nieuw: thema's. Kies onder Instellingen → Weergave tussen Automatisch, Licht en Donker. Automatisch volgt je iPhone, iPad of laptop.","Nieuw: een accentkleur: Petrol, Blauw, Paars, Terracotta of Leisteen. Knoppen, tabbladen en het label Samen kleuren mee; de kleuren van categorieën, grafieken en meldingen blijven gelijk.","Verbeterd: je thema geldt alleen voor het apparaat waarop je het kiest, zodat je partner haar eigen keuze houdt."]},{"version":"2.16.1","date":"29 oktober 2026","items":["Verbeterd: eigen lasten hebben nu ook een label, Eigen, net zoals gezamenlijke lasten het label Samen hebben. In Maand, het Overzicht en Lasten zie je zo meteen wat van jou alleen is."]},{"version":"2.16.0","date":"29 oktober 2026","items":["Nieuw: het tabblad Inzicht, tussen Lasten en Instellingen. Daar staan de jaargrafiek, de vergelijking met vorig jaar, per categorie, inkomen en wat overblijft, en Wat als. Het filter Alles, Gezamenlijk, Eigen werkt er ook.","Verbeterd: het Overzicht is korter en laat zien wat er nu moet gebeuren: contracten die aandacht vragen, deze maand, de afschrijvingen om af te vinken, de gezamenlijke rekening en verrekenen.","Verbeterd: het Overzicht heeft een huisje als pictogram; Inzicht krijgt de grafiek. Op de laptop openen de toetsen 1 tot en met 5 de onderdelen."]},{"version":"2.15.1","date":"29 oktober 2026","items":["Verbeterd: Instellingen is ingedeeld in vier groepen die je in- en uitklapt: Synchronisatie, Huishouden, Gegevens en Over de app. De app onthoudt welke je open hebt.","Verbeterd: Synchronisatie staat bovenaan, met in de kop of je gekoppeld bent. Is er een wachtwoord nodig, dan klapt de groep vanzelf open.","Verbeterd: exporteren en back-up staan samen onder Gegevens."]},{"version":"2.15.0","date":"29 oktober 2026","items":["Nieuw: Datum voorbij. Lasten waarvan de datum geweest is en die je nog niet hebt afgevinkt, staan in Maand en het Overzicht apart bovenaan. Zo zie je meteen wat je nog moet controleren.","Nieuw: aan het eind van de maand toont het Overzicht bij Eerstvolgende ook de afschrijvingen van de komende twee weken in de volgende maand. Die kun je daar meteen afvinken.","Nieuw: in de eerste twee weken van een maand zie je ook wat er van eind vorige maand nog niet is afgevinkt."]},{"version":"2.14.4","date":"29 oktober 2026","items":["Verbeterd: afschrijvingen in Maand en het Overzicht nemen minder ruimte in. Naam en bedrag staan bovenaan, met jouw deel onder het bedrag, en de labels over de volle breedte eronder. Op de iPhone zie je zo veel meer lasten tegelijk.","Verbeterd: het label Nog afvinken is weg; het lege vinkje zegt hetzelfde."]},{"version":"2.14.3","date":"29 oktober 2026","items":["Verbeterd: op de iPhone en iPad staat de knop Nieuwe last bij Lasten, naast het zoekveld. Hij zweeft niet meer over de afschrijvingen, zodat je elk vinkje kunt raken. Op de laptop staat hij zoals altijd in de zijbalk."]},{"version":"2.14.2","date":"29 oktober 2026","items":["Verbeterd: de knoppen Alles, Gezamenlijk en Eigen staan nu bij de inhoud waar ze op werken: bij Maand naast de maandkiezer, bij Overzicht en Lasten bovenaan. Bij Instellingen verdwijnen ze, omdat ze daar niets doen."]},{"version":"2.14.1","date":"27 oktober 2026","items":["Verbeterd: de handleiding in de download heet nu README.md in plaats van LEESMIJ.md, zodat GitHub hem op de pagina van je repository toont. Het oude bestand LEESMIJ.md kun je uit de repository verwijderen."]},{"version":"2.14.0","date":"27 oktober 2026","items":["Nieuw: exporteren onder Instellingen → Exporteren. Het Excel-bestand bevat al je lasten, alle afschrijvingen van het gekozen jaar met gepland en werkelijk bedrag, een overzicht per maand en per categorie.","Nieuw: een CSV met alle afschrijvingen van een jaar, met puntkomma's en komma's zodat Excel in het Nederlands hem goed opent.","Verbeterd: bij Wat als staat de knop Weg op de telefoon naast het bedrag."]},{"version":"2.13.0","date":"27 oktober 2026","items":["Nieuw: Wat als in het Overzicht. Reken een verandering door zonder je lasten aan te passen: een ander bedrag voor bestaande lasten, lasten die vervallen of nieuwe lasten erbij.","Nieuw: je ziet direct het verschil in totale vaste lasten, jouw deel, de inleg per persoon en, als je je inkomen hebt ingevuld, wat je vrij te besteden hebt. Scenario's bewaar je met een naam; ze staan in je eigen bestand en zijn alleen voor jou zichtbaar.","Opgelost: op de iPhone was de pagina bij Overzicht en Instellingen iets breder dan het scherm, waardoor Safari een beetje uitzoomde. Dat kwam door verborgen tooltips in de grafiek en de keuzerondjes bij de standaardverdeling."]},{"version":"2.12.0","date":"27 oktober 2026","items":["Nieuw: het Overzicht vergelijkt je kosten met vorig jaar: hoeveel procent duurder of goedkoper, de grootste stijgers en dalers per last en de verschillen per categorie.","Nieuw: de jaargrafiek toont vorig jaar als gestippelde omtrek achter elke balk, zodra er verschil is."]},{"version":"2.11.0","date":"27 oktober 2026","items":["Nieuw: tik in Maand of Overzicht op het bedrag van een afschrijving om het werkelijk afgeschreven bedrag in te vullen, bijvoorbeeld bij een variabele rekening. De last wordt dan meteen afgevinkt en het geplande bedrag staat doorgestreept ernaast.","Nieuw: Eenmalig bij Hoe vaak, voor een afrekening, naheffing of andere afschrijving die één keer voorkomt. Die telt mee in de maand zelf en in het jaar, maar niet als vaste last per maand. Bij Lasten staan ze onder Eenmalig.","Nieuw: Maand en het Overzicht tonen gepland tegenover werkelijk als die verschillen. De jaargrafiek en het verrekenen rekenen met het werkelijke bedrag.","Let op: werk alle apparaten bij, ook dat van je partner. Een versie ouder dan 2.11.0 toont een eenmalige post als maandelijkse last."]},{"version":"2.10.0","date":"27 oktober 2026","items":["Nieuw: kies bij een gezamenlijke last wie hem betaalt: de gezamenlijke rekening, of één van jullie van een eigen rekening.","Nieuw: het Overzicht houdt bij wat de ander moet bijdragen, bijvoorbeeld Anne betaalt jou € 572,50, met de laatste betalingen. Met Markeer als verrekend zet je het saldo op nul; dat kun je ongedaan maken.","Nieuw: bij het afvinken legt de app vast wie betaalde, het bedrag en de verdeling op dat moment. Latere wijzigingen aan de last veranderen het saldo dus niet.","Verbeterd: de inleg op de gezamenlijke rekening telt alleen lasten die van die rekening gaan."]},{"version":"2.9.0","date":"27 oktober 2026","items":["Nieuw: vul onder Instellingen → Huishouden je netto inkomen in. Het staat versleuteld in je eigen bestand en is alleen voor jou zichtbaar.","Nieuw: het Overzicht toont welk deel van je inkomen naar vaste lasten gaat en wat er per maand vrij te besteden is.","Nieuw: gezamenlijke lasten naar inkomen verdelen. Delen jullie allebei je inkomen, dan berekent de app de standaardverdeling automatisch. Tot die tijd geldt het vaste percentage.","Verbeterd: de namen van categorieën in Instellingen staan in gewone tekstkleur."]},{"version":"2.8.0","date":"27 oktober 2026","items":["Nieuw: eigen categorieën. Onder Instellingen → Huishouden voeg je categorieën toe, zoals Kinderopvang of Huisdieren, en wijzig je de naam en kleur van elke categorie. Ze worden gedeeld met je partner.","Nieuw: een categorie verwijderen kan ook; de lasten erin gaan dan naar Overig.","Verbeterd: nieuwe kleuren voor de categorieën, die ook voor kleurenblinden goed van elkaar te onderscheiden zijn.","Let op: werk alle apparaten bij, ook dat van je partner. Een versie ouder dan 2.6.2 toont de eigen categorieën als Overig."]},{"version":"2.7.0","date":"27 oktober 2026","items":["Nieuw: zoeken in Lasten op naam, notitie of contract- en polisnummer. Hoofdletters en accenten maken niet uit, en de zoekterm wordt gemarkeerd.","Nieuw: sorteren in Lasten per categorie, op bedrag, naam, dag van afschrijving of einddatum van het contract. Je keuze wordt onthouden.","Nieuw: sneltoets / om op de laptop direct te zoeken; Esc maakt het zoekveld leeg."]},{"version":"2.6.2","date":"27 oktober 2026","items":["Verbeterd: het blok Per categorie in het Overzicht volgt het filter, net als het kostenblok. Bij Alles en Gezamenlijk tellen gezamenlijke lasten volledig mee, bij Eigen zie je je eigen kosten. De percentages tellen op tot 100%.","Verbeterd: de app bewaart voortaan gegevens die een nieuwere versie toevoegt, ook op een apparaat dat nog niet is bijgewerkt. Zo raak je bij volgende uitbreidingen niets kwijt.","Verbeterd: wishlistpunten houden een vast nummer, ook in de app."]},{"version":"2.6.1","date":"27 oktober 2026","items":["Verbeterd: de balken in de kostengrafiek van het Overzicht tonen in groen wat in die maand is betaald en in blauw wat nog open staat, met een legenda. De tooltip en de schermlezer noemen beide bedragen.","Verbeterd: de wishlist heeft vijf nieuwe punten (10 tot en met 14)."]},{"version":"2.6.0","date":"26 oktober 2026","items":["Nieuw: prijswijzigingen met ingangsdatum. Pas je het bedrag van een bestaande last aan, dan kies je vanaf welke maand het nieuwe bedrag geldt; eerdere maanden houden het oude bedrag. Ook een aangekondigde verhoging per januari kun je alvast invoeren.","Nieuw: de prijsgeschiedenis per last staat in het formulier, met de mogelijkheid een wijziging te verwijderen.","Nieuw: bij Lasten zie je een komende prijswijziging en hoeveel een last ten opzichte van vorig jaar is gestegen of gedaald. De jaargrafiek en de maandlijsten rekenen per maand met het juiste bedrag.","Let op: werk alle apparaten bij, ook dat van je partner. Een oudere versie toont alleen het huidige bedrag en kan de prijsgeschiedenis wissen als je daar een last bewerkt."]},{"version":"2.5.0","date":"26 oktober 2026","items":["Nieuw: per last een einddatum, opzegtermijn, contract- of polisnummer en de website van de aanbieder, onder Contract en looptijd in het formulier.","Nieuw: het Overzicht waarschuwt bij contracten die binnen twee maanden opgezegd moeten worden of aflopen, en bij een contract dat net is verlopen.","Nieuw: kies Stopt na de einddatum voor een last die daarna vervalt, zoals een afgeloste lening. Na die maand telt hij niet meer mee en staat hij bij Lasten onder Beëindigd.","Let op: werk alle apparaten bij, ook dat van je partner. Een oudere versie kan de contractgegevens wissen als je daar een last bewerkt."]},{"version":"2.4.1","date":"26 oktober 2026","items":["Verbeterd: het kostenblok in het Overzicht volgt het filter. Bij Alles heet het Totale kosten, bij Gezamenlijk Gezamenlijke kosten en bij Eigen Jouw kosten. De bedragen en de jaargrafiek tellen gezamenlijke lasten dan volledig mee; daaronder staat wat jouw deel daarvan is."]},{"version":"2.4.0","date":"26 oktober 2026","items":["Nieuw: vier onderdelen in een logischere volgorde: Overzicht, Maand, Lasten en Instellingen. De app opent op het Overzicht.","Nieuw: het Overzicht toont de stand van deze maand, de eerstvolgende afschrijvingen om meteen af te vinken, jouw kosten met een jaargrafiek per maand, de gezamenlijke rekening en de verdeling per categorie.","Nieuw: Instellingen bundelt huishouden (namen en verdeling), dit apparaat en synchronisatie, back-up en informatie over de app.","Verbeterd: de maandkiezer en de maandsamenvatting staan alleen nog bij Maand, waar de maand ertoe doet. De samenvatting toont jouw deel van die maand in plaats van een jaargemiddelde.","Verbeterd: tik op de naam van een last in Maand of Overzicht om hem te bewerken.","Verbeterd: het filter Alles, Gezamenlijk, Eigen verdwijnt bij Instellingen, waar het niets doet."]},{"version":"2.3.0","date":"26 oktober 2026","items":["Nieuw: het versienummer staat klein naast de naam, linksboven. Tik erop om te zien wat er veranderde.","Nieuw: staat er een nieuwere versie klaar, dan verandert het label in Update beschikbaar. Tik erop en de app werkt zichzelf bij; je hoeft hem niet meer af te sluiten en opnieuw te openen.","Nieuw: het bestand version.json, waarmee de app controleert of er een nieuwe versie is. Upload het voortaan mee."]},{"version":"2.2.0","date":"26 oktober 2026","items":["Nieuw: bij Hoe vaak kun je kiezen voor Per half jaar. Je kiest de eerste maand van afschrijving; de last komt daarna elke zes maanden terug.","Nieuw: het versienummer en deze lijst met wijzigingen staan in de app onder Overzicht.","Let op: werk alle apparaten bij, ook dat van je partner. Een oudere versie toont halfjaarlijkse lasten maar één keer per jaar."]},{"version":"2.1.0","date":"26 oktober 2026","items":["Nieuw: indeling per schermgrootte. iPhone: tabbladen in een balk onderin en grotere tikvlakken. iPad staand: brede samenvatting en twee kolommen. iPad liggend en laptop: vaste zijbalk met een werkvlak van twee tot drie kolommen.","Nieuw: Deze maand is gesplitst in Nog te betalen en Betaald, elk met aantal en totaal.","Nieuw: sneltoetsen op de laptop: N nieuwe last, pijltjes voor de maand, 1 2 3 voor de tabbladen.","Verbeterd: invoervelden zoomen op de iPhone niet meer in."]},{"version":"2.0.0","date":"21 oktober 2026","items":["Nieuw: elke last is Eigen of Gezamenlijk, met per last een eigen verdeling of de standaardverdeling.","Nieuw: filter Alles, Gezamenlijk of Eigen op alle schermen.","Nieuw: overzicht van de maandelijkse inleg per persoon op de gezamenlijke rekening.","Nieuw: synchronisatie gesplitst in een gezamenlijk bestand en een eigen bestand per persoon, elk met een eigen wachtwoord. Je partner ziet jouw eigen lasten niet.","Let op: opnieuw koppelen nodig. Bestaande lasten staan daarna onder Eigen."]},{"version":"1.1.0","date":"15 oktober 2026","items":["Nieuw: synchronisatie tussen apparaten via een privé GitHub-repository, versleuteld met een wachtwoord."]},{"version":"1.0.0","date":"15 oktober 2026","items":["Eerste versie: vaste lasten per maand, kwartaal of jaar bijhouden, per maand afvinken, overzicht per categorie, back-up en installeren als app."]}]/*END*/;
const STORES=['samen','eigen'];
const eur=new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'});
const $=id=>document.getElementById(id);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const clampPct=v=>{v=Math.round(+v); return isFinite(v)?Math.min(100,Math.max(0,v)):50;};

/* ---------- voorbeelden ---------- */
const mk=(arr,prefix)=>arr.map(([name,amount,cat,freq,day,month],n)=>({id:prefix+n,name,amount,cat,freq,day,month:month||1,note:'',example:true,u:0,split:null}));
const EX_SAMEN=[['Hypotheek',1145,'wonen','m',1],['Opstal- en inboedelverzekering',28.40,'verzekering','m',5],['Energie (termijnbedrag)',165,'energie','m',15],
  ['Water',22.10,'energie','m',15],['Internet & tv',58.50,'abonnement','m',20],['Gemeentelijke belastingen',78.25,'belasting','m',28],['Doorlopende reisverzekering',39.50,'verzekering','y',12,3]];
const EX_EIGEN=[['Zorgverzekering',152.35,'verzekering','m',1],['Telefoonabonnement',18.50,'abonnement','m',8],['Autoverzekering',61.20,'verzekering','m',25],
  ['Sportschool',34.95,'abonnement','m',27],['Motorrijtuigenbelasting',142,'belasting','q',10,1]];

/* ---------- datamodel ----------
   state = {samen: Store, eigen: Store}
   Store = {items, del, paid, meta}
     items: [{id,name,amount,cat,freq,day,month,note,example,u,split}]
            u = laatst gewijzigd (ms); split = deel van persoon 1 in % (null = standaard)
     del:   {id: ms}               verwijderd of verplaatst
     paid:  {'2026-10': {id:{p,u}}}
     meta:  alleen in samen: {p1,p2,split,u}  namen en standaardverdeling   */
const EMPTY=()=>({items:[],del:{},paid:{},meta:null});
const DEFAULT_META={p1:'Ik',p2:'Partner',split:50,u:0};

/* prijsgeschiedenis: prices = [{from:'',a:bedrag},{from:'2027-01',a:bedrag},...]; from '' betekent altijd al */
function normPrices(p){
  if(!Array.isArray(p)) return null;
  const out=p.filter(x=>x&&(x.from===''||/^\d{4}-\d{2}$/.test(x.from))&&+x.a>0)
    .map(x=>({from:x.from,a:Math.round(+x.a*100)/100})).sort((a,b)=>a.from<b.from?-1:a.from>b.from?1:0);
  if(!out.length) return null;
  out[0].from='';
  return out.length>1?out:null;
}
const KNOWN_KEYS=['items','del','paid','meta'];
function migStore(d){
  if(!d||!Array.isArray(d.items)) return null;
  if(Object.hasOwn(d,'monthClosures')) globalThis.VasteLastenMonthClose.validate(d.monthClosures);
  const s=EMPTY();
  for(const k in d) if(!KNOWN_KEYS.includes(k)) s[k]=d[k];   // onderdelen van een nieuwere versie blijven bewaard
  s.items=d.items.map(i=>({...i,id:String(i.id),name:String(i.name||''),amount:+i.amount||0,
    end:/^\d{4}-\d{2}-\d{2}$/.test(i.end||'')?i.end:'',after:i.after==='stop'?'stop':'door',
    notice:Math.max(0,Math.min(999,parseInt(i.notice,10)||0)),noticeU:i.noticeU==='d'?'d':'m',ref:String(i.ref||''),url:String(i.url||''),prices:normPrices(i.prices),cat:i.cat||'overig',freq:PERIOD[i.freq]||i.freq==='o'?i.freq:'m',ym:/^\d{4}-\d{2}$/.test(i.ym||'')?i.ym:'',day:+i.day||1,month:+i.month||1,note:i.note||'',example:!!i.example,u:+i.u||0,
    split:(i.split==null||i.split==='')?null:clampPct(i.split)}));
  if(d.del&&typeof d.del==='object') for(const id in d.del) s.del[id]=+d.del[id]||0;
  const p=d.paid||{};
  for(const k in p){
    s.paid[k]={};
    if(Array.isArray(p[k])) p[k].forEach(id=>s.paid[k][id]={p:true,u:0});
    else for(const id in p[k]) s.paid[k][id]={...p[k][id],p:!!p[k][id].p,u:+p[k][id].u||0};
  }
  if(d.meta&&typeof d.meta==='object') s.meta={...d.meta,p1:String(d.meta.p1||'Ik'),p2:String(d.meta.p2||'Partner'),split:clampPct(d.meta.split),u:+d.meta.u||0};
  return s;
}
function migrateAll(d){
  if(!d||typeof d!=='object') return null;
  if(d.samen||d.eigen) return {samen:migStore(d.samen)||EMPTY(),eigen:migStore(d.eigen)||EMPTY()};
  const e=migStore(d); // oude versie: alles was één lijst, wordt "eigen"
  return e?{samen:EMPTY(),eigen:e}:null;
}
function load(){
  if(coreMode) return {samen:EMPTY(),eigen:EMPTY()};
  try{const r=localStorage.getItem(DKEY); if(r){const s=migrateAll(JSON.parse(r)); if(s) return s;}}catch(e){}
  const ex={samen:{...EMPTY(),items:mk(EX_SAMEN,'vbs')},eigen:{...EMPTY(),items:mk(EX_EIGEN,'vbe')}};
  /* voorbeeldcontracten, gerekend vanaf vandaag: energie loopt over ruim twee maanden af, telefoon over een half jaar */
  const iso=days=>{const d=new Date(); d.setDate(d.getDate()+days); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
  Object.assign(ex.samen.items[2],{end:iso(75),after:'door',notice:1,noticeU:'m',ref:'EN-204815',url:'https://www.example.nl'});
  Object.assign(ex.eigen.items[1],{end:iso(180),after:'door',notice:1,noticeU:'m'});
  /* voorbeeldprijzen: internet werd twee maanden geleden duurder, energie wordt per januari duurder */
  const ym=d=>{const n=new Date(); const x=new Date(n.getFullYear(),n.getMonth()+d,1); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0');};
  const nextJan=(new Date().getFullYear()+1)+'-01';
  ex.samen.items[4].prices=[{from:'',a:54},{from:ym(-2),a:58.5}];
  ex.samen.items[2].prices=[{from:'',a:165},{from:nextJan,a:172.5}];
  return ex;
}
let state=load(); STORES.forEach(st=>prune(state[st]));
function saveLocal(){
  if(coreMode){
    if(!coreReady||!coreRuntime) return;
    const snapshot=structuredClone(state);
    coreRuntime.persistState(snapshot).then(()=>{corePersistError='';}).catch(e=>{
      corePersistError=e.message||'Lokaal opslaan in de Core-kluis is mislukt.';
      syncError=corePersistError; setPill('err','Opslagfout',corePersistError); renderSyncPanel();
    });
    return;
  }
  try{localStorage.setItem(DKEY,JSON.stringify(state));}catch(e){}
}
function save(){
  if(coreMode&&!coreReady){toast('Ontgrendel eerst de Core-kluizen.');return;}
  if(needVer){   // gegevens van een nieuwere versie: niets opslaan, de wijziging terugdraaien
    try{const s=migrateAll(JSON.parse(localStorage.getItem(DKEY))); if(s) state=s;}catch(e){}
    render(); needToast(); return;
  }
  saveLocal(); scheduleSync();
}
/* bijwerken verplicht als de gegevens van een nieuwere versie komen (2.20.0) */
let needVer=null;
const needToast=()=>toast('Werk de app eerst bij. Tot die tijd kun je niets wijzigen.');
function showNeed(){
  const el=$('needUpd'); el.hidden=!needVer; if(!needVer) return;
  el.innerHTML='<p><b>Werk de app bij.</b> Op een ander apparaat zijn je gegevens opgeslagen met versie '+esc(needVer)+' of nieuwer. Deze versie ('+esc(APP_VERSION)+') kan ze verkeerd opslaan, dus wijzigen en synchroniseren kan pas na het bijwerken.</p><button class="btn primary" id="needBtn">Nu bijwerken</button>';
}

let ui={tab:'maand',filter:'alle',me:'p1'};
try{Object.assign(ui,JSON.parse(localStorage.getItem(UIKEY)||'{}'));}catch(e){}
const amountsHidden=()=>ui.privateAmounts===true;
document.documentElement.toggleAttribute('data-private-amounts',amountsHidden());
function saveUi(){try{localStorage.setItem(UIKEY,JSON.stringify(ui));}catch(e){}}

/* weergave: modus en accentkleur, per apparaat (in ui, niet gesynchroniseerd) */
const MODES=[['auto','Automatisch'],['light','Licht'],['dark','Donker']];
const ACCENTS=[['petrol','Petrol','#0d6570','#4cb0bb'],['blauw','Blauw','#2456a6','#79a6ee'],['paars','Paars','#6b3fb2','#b49cf2'],
  ['terracotta','Terracotta','#a6462a','#ee9a7a'],['leisteen','Leisteen','#3e4c58','#aebdc9']];
const HOST_THEME=document.documentElement.getAttribute('data-theme');   // bijvoorbeeld gezet door de Claude-weergave
let themeSet=false;
function applyTheme(){
  const r=document.documentElement;
  if(!MODES.some(m=>m[0]===ui.mode)) ui.mode='auto';
  if(!ACCENTS.some(a=>a[0]===ui.accent)) ui.accent='petrol';
  if(ui.mode!=='auto'){r.setAttribute('data-theme',ui.mode); themeSet=true;}
  else if(themeSet){ if(HOST_THEME) r.setAttribute('data-theme',HOST_THEME); else r.removeAttribute('data-theme'); themeSet=false; }
  if(ui.accent==='petrol') r.removeAttribute('data-accent'); else r.setAttribute('data-accent',ui.accent);
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta) meta.setAttribute('content',ACCENTS.find(a=>a[0]===ui.accent)[2]);
}
applyTheme();
/* zijbalk op laptop en iPad liggend: uit- of ingeklapt, per apparaat onthouden (ui.side) */
const WIDE=window.matchMedia('(min-width:1000px)');
function applySide(){
  const mini=ui.side==='mini', b=$('sideTog'), l=mini?'Zijbalk uitklappen':'Zijbalk inklappen';
  document.documentElement.classList.toggle('side-mini',mini);
  b.setAttribute('aria-expanded',String(!mini)); b.setAttribute('aria-label',l); b.title=l+' ([)';
}
function toggleSide(){ ui.side=ui.side==='mini'?'':'mini'; saveUi(); applySide(); }
/* de synchronisatiestatus staat op de telefoon bovenin, op een breed scherm in de zijbalk naast het versienummer (2.24.4) */
function placePill(){
  const p=$('syncPill'), home=WIDE.matches?$('brandMeta'):document.querySelector('header.top');
  if(p.parentNode!==home) home.appendChild(p);
}
applySide(); placePill();
(WIDE.addEventListener?WIDE.addEventListener('change',placePill):WIDE.addListener(placePill));
$('sideTog').onclick=toggleSide;

/* samenvoegen: per last, per vinkje en voor de verdeling wint de nieuwste wijziging */
function merge(a,b){
  const out=EMPTY(), review=globalThis.VasteLastenConflictReview;
  const cleanConflictState=input=>{
    if(!review) return input;
    const normalized=review.mergeConflictState(input,review.empty());
    const isExampleConflict=conflict=>conflict&&typeof conflict.path==='string'&&conflict.path.startsWith('items:')&&
      Array.isArray(conflict.alternatives)&&conflict.alternatives.some(value=>value&&
        (value.example===true||(value.kind==='record'&&value.value&&value.value.example===true)));
    const ids=new Set([...Object.values(normalized.records||{}),...Object.values(normalized.pending||{})]
      .filter(isExampleConflict).map(conflict=>conflict.id));
    for(const id of ids){delete normalized.pending[id];delete normalized.records[id];delete normalized.decisions[id];}
    return normalized;
  };
  // Voorbeeldlasten zijn alleen lokale demonstratiedata: ze mogen nooit meedoen aan merges of reviewtaken.
  a={...a,items:(a.items||[]).filter(item=>!item?.example),__conflicts:cleanConflictState(a.__conflicts)};
  b={...b,items:(b.items||[]).filter(item=>!item?.example),__conflicts:cleanConflictState(b.__conflicts)};
  let conflicts=review?review.mergeConflictState(a.__conflicts,b.__conflicts):null;
  const register=(path,kind,left,right,stamp)=>{
    if(!review||canon(left)===canon(right)) return;
    const item=review.createConflict({domain:a.domain||b.domain||'shared',path,kind,left,right,timestamp:stamp||0});
    if(item&&!conflicts.decisions[item.id]?.length) conflicts.pending[item.id]=item;
  };
  for(const source of [a,b]) for(const id in source.del||{}) out.del[id]=Math.max(out.del[id]||0,source.del[id]);
  const map=new Map();
  for(const source of [a,b]) for(const item of source.items||[]){
    const cur=map.get(item.id);
    if(cur&&(+cur.u||0)===(+item.u||0)&&canon(cur)!==canon(item))
      register('items:'+item.id,'content',{kind:'record',value:cur},{kind:'record',value:item},item.u);
    if(!cur||(+item.u||0)>(+cur.u||0)||((+item.u||0)===(+cur.u||0)&&canon(item)<canon(cur))) map.set(item.id,item);
  }
  for(const item of map.values()){
    const deleted=out.del[item.id]||0, edited=+item.u||0;
    if(deleted===edited&&deleted>0)
      register('items:'+item.id,'delete-vs-edit',{kind:'record',value:item},{kind:'delete',value:deleted},deleted);
    if(!(deleted>=edited)) out.items.push({...item});
  }
  for(const source of [a,b]) for(const month in source.paid||{}){
    out.paid[month]=out.paid[month]||{};
    for(const id in source.paid[month]){
      const value=source.paid[month][id], current=out.paid[month][id];
      if(current&&(+current.u||0)===(+value.u||0)&&canon(current)!==canon(value))
        register('paid:'+month+':'+id,'content',current,value,value.u);
      if(!current||(+value.u||0)>(+current.u||0)||((+value.u||0)===(+current.u||0)&&canon(value)<canon(current))) out.paid[month][id]={...value};
    }
  }
  const ma=a.meta, mb=b.meta;
  if(ma&&mb&&(+ma.u||0)===(+mb.u||0)&&canon(ma)!==canon(mb)) register('meta','content',ma,mb,ma.u);
  out.meta=!ma?(mb?{...mb}:null):!mb?{...ma}:(mb.u>ma.u?{...mb}:mb.u<ma.u?{...ma}:(canon(mb)<canon(ma)?{...mb}:{...ma}));
  for(const key of ['cats','settle','scen']) for(const [id,x] of Object.entries(a[key]||{})){
    const y=(b[key]||{})[id];
    if(x&&y&&(+x.u||0)===(+y.u||0)&&canon(x)!==canon(y)) register(key+':'+id,'content',x,y,x.u);
  }
  for(const person of ['p1','p2']){
    const x=a.inc&&a.inc[person], y=b.inc&&b.inc[person];
    if(x&&y&&(+x.u||0)===(+y.u||0)&&canon(x)!==canon(y)) register('inc:'+person,'content',x,y,x.u);
  }
  if(a.prof&&b.prof&&(+a.prof.u||0)===(+b.prof.u||0)&&canon(a.prof)!==canon(b.prof))
    register('prof','content',a.prof,b.prof,a.prof.u);
  for(const key of new Set([...Object.keys(a),...Object.keys(b)])){
    if(key in out||key==='__conflicts') continue;
    out[key]=MERGE[key]?MERGE[key](a[key],b[key]):(b[key]!==undefined?b[key]:a[key]);
  }
  if(review) out.__conflicts=conflicts;
  return prune(out);
}/* verwijdermarkeringen opruimen (2.18.4). Een markering zorgt dat een verwijderde last niet terugkomt via een apparaat
   dat hem nog had. Na 180 dagen zijn alle apparaten bijgewerkt; daarna is hij niet meer nodig.
   Verwijderde standaardcategorieën blijven gemarkeerd, anders zouden ze terugkomen. */
function prune(s){
  const lim=Date.now()-PRUNE_DAYS*864e5;
  for(const id in s.del) if(s.del[id]<lim) delete s.del[id];
  for(const k of ['cats','settle','scen']){
    const o=s[k]; if(!o||typeof o!=='object') continue;
    for(const id in o){const v=o[id]; if(v&&v.del&&(+v.u||0)<lim&&!(k==='cats'&&BASE_CATS.some(b=>b.id===id))) delete o[id];}
  }
  return s;
}
/* samenvoegregels voor onderdelen die later zijn toegevoegd */
function mergeById(x,y){            // {id:{...,u}}: nieuwste wint; gelijke tijden kiezen canoniek dezelfde voorlopige versie
  const out={};
  for(const src of [x||{},y||{}]) for(const id in src){const v=src[id],cur=out[id]; if(v&&(!cur||(+v.u||0)>(+cur.u||0)||((+v.u||0)===(+cur.u||0)&&canon(v)<canon(cur)))) out[id]={...v};}
  return out;
}
const newest=(x,y)=>!x?(y?{...y}:undefined):!y?{...x}:((+y.u||0)>(+x.u||0)?{...y}:(+y.u||0)<(+x.u||0)?{...x}:(canon(y)<canon(x)?{...y}:{...x}));
const MERGE={
  cats:mergeById,                                                     // samen: categorieën
  inc:(x,y)=>({p1:newest(x&&x.p1,y&&y.p1),p2:newest(x&&x.p2,y&&y.p2)}),  // samen: gedeeld inkomen per persoon
  prof:newest,                                                        // eigen: jouw inkomen (privé)
  settle:mergeById,                                                   // samen: verrekeningen tussen jullie
  minApp:(x,y)=>!x?y:!y?x:(cmpVer(x,y)>=0?x:y),                       // beide: de hoogste vereiste appversie
  monthClosures:(a,b)=>globalThis.VasteLastenMonthClose.merge(a,b),
  scen:mergeById                                                      // eigen: scenario's (privé)
};
const withoutExamples=s=>({...s,items:s.items.filter(i=>!i.example),minApp:MERGE.minApp(s.minApp,(Object.hasOwn(s,'monthClosures')||s.items.some(i=>!i.example&&i.startYm))?APP_VERSION:DATA_NEEDS)});   // zo gaat het naar GitHub
function canon(v){
  if(Array.isArray(v)) return '['+v.map(canon).join(',')+']';
  if(v&&typeof v==='object') return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}';
  return JSON.stringify(v===undefined?null:v);
}
const canonStore=s=>canon({...s,items:[...s.items].sort((x,y)=>x.id<y.id?-1:1),meta:s.meta||null});

/* ---------- afgeleide waarden ---------- */
const now=new Date();
let view={y:now.getFullYear(),m:now.getMonth()};
let editing=null;
let cfg=null;
try{cfg=JSON.parse(localStorage.getItem(CFGKEY)||'null');}catch(e){}
if(coreMode&&coreProfile){
  if(coreProfile.localOnly){
    cfg=null;
    try{localStorage.removeItem(CFGKEY);}catch(e){}
  }else if(coreProfile.owner&&coreProfile.repo&&['p1','p2'].includes(coreProfile.me)){
    cfg={owner:coreProfile.owner,repo:coreProfile.repo,me:coreProfile.me,salt:{},iter:{}};
    try{localStorage.setItem(CFGKEY,JSON.stringify(cfg));}catch(e){}
  }
}

const mkey=(y,m)=>y+'-'+String(m+1).padStart(2,'0');
const daysIn=(y,m)=>new Date(y,m+1,0).getDate();
const validStartYm=k=>typeof k==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(k);
const startedBy=(i,y,m)=>!validStartYm(i.startYm)||i.startYm<=mkey(y,m);
const monthly=i=>{const t=today();return i.freq==='o'||!startedBy(i,t.y,t.m)?0:i.amount/(PERIOD[i.freq]||1);};   // eenmalige posten tellen niet mee als vaste last per maand
const occurs=(i,m)=>{const p=PERIOD[i.freq]||1; return p===1||(((m-(i.month-1))%p)+p)%p===0;};
/* looptijd: een last met "stopt" na de einddatum heeft na de maand van de einddatum geen afschrijvingen meer */
const parseDate=s=>{const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d);};
const fmtDate=(dt,year)=>dt.toLocaleDateString('nl-NL',year?{day:'numeric',month:'long',year:'numeric'}:{day:'numeric',month:'long'});
function endedBy(i,y,m){
  if(i.after!=='stop'||!i.end) return false;
  const e=parseDate(i.end); return y>e.getFullYear()||(y===e.getFullYear()&&m>e.getMonth());
}
const priceList=i=>Array.isArray(i.prices)&&i.prices.length?i.prices:[{from:'',a:+i.amount||0}];
function amountAt(i,y,m){const k=mkey(y,m); let a=priceList(i)[0].a; for(const p of priceList(i)) if(p.from===''||p.from<=k) a=p.a; return a;}
function curAmount(i){const t=new Date(); return amountAt(i,t.getFullYear(),t.getMonth());}
const ymLabel=k=>MONTHS[+k.slice(5)-1]+' '+k.slice(0,4);
const occursYM=(i,y,m)=>i.freq==='o'?i.ym===mkey(y,m):startedBy(i,y,m)&&occurs(i,m)&&!endedBy(i,y,m);
/* werkelijk afgeschreven bedrag: staat bij het vinkje van die maand; anders geldt het geplande bedrag */
function paidEntry(i,k){const p=state[i.joint?'samen':'eigen'].paid[k]; return p&&p[i.id];}
function amountFor(i,y,m){const e=paidEntry(i,mkey(y,m)); return e&&e.p&&e.a!=null?+e.a:amountAt(i,y,m);}
function isEnded(i){const t=new Date(); return endedBy(i,t.getFullYear(),t.getMonth());}
function noticeDate(i){
  if(!i.end||!i.notice) return null;
  const d=parseDate(i.end);
  if(i.noticeU==='d') d.setDate(d.getDate()-i.notice); else d.setMonth(d.getMonth()-i.notice);
  return d;
}
/* status van het contract: level warn = actie nodig, info = ter informatie, ended = afgelopen */
function contractStatus(i){
  if(!i.end) return null;
  const now=new Date(); now.setHours(0,0,0,0);
  const e=parseDate(i.end), n=noticeDate(i), days=d=>Math.round((d-now)/864e5);
  if(e<now) return i.after==='stop'
    ?{level:'ended',short:'Beëindigd',text:'is beëindigd op '+fmtDate(e,true)}
    :(days(e)>=-60?{level:'info',short:'Contract verlopen',text:'contract liep af op '+fmtDate(e,true)+'; controleer de nieuwe voorwaarden'}:null);
  if(n&&n>=now&&days(n)<=60) return {level:'warn',short:'Opzeggen uiterlijk '+fmtDate(n),text:'uiterlijk opzeggen op '+fmtDate(n,true)+', loopt af op '+fmtDate(e,true)};
  if(days(e)<=60) return {level:'warn',short:(i.after==='stop'?'Stopt ':'Loopt af ')+fmtDate(e),text:(i.after==='stop'?'stopt op ':'loopt af op ')+fmtDate(e,true)+(n?'; de opzegtermijn is verstreken':'')};
  return {level:'none',short:'Tot '+fmtDate(e,true)};
}
let _cats=null;
function cats(){
  if(_cats) return _cats;
  const over=state.samen.cats||{}, out=[];
  for(const b of BASE_CATS){const o=over[b.id]; if(o&&o.del&&b.id!=='overig') continue;
    out.push({id:b.id,name:(o&&o.name)||b.name,c:'--'+safeCatColor(o&&o.c,b.c),base:true});}
  Object.values(over).filter(o=>o&&!o.del&&!BASE_CATS.some(b=>b.id===o.id)).sort((a,b)=>(a.ord||0)-(b.ord||0))
    .forEach(o=>out.push({id:o.id,name:o.name,c:'--'+safeCatColor(o.c,'c9')}));
  const ov=out.findIndex(c=>c.id==='overig'); out.push(out.splice(ov,1)[0]);   // Overig altijd onderaan
  return _cats=out;
}
const cat=id=>cats().find(c=>c.id===id)||cats().find(c=>c.id==='overig');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>eur.format(n);

const meta=()=>state.samen.meta||DEFAULT_META;
const me=()=>cfg&&cfg.me?cfg.me:(ui.me==='p2'?'p2':'p1');
const other=()=>me()==='p1'?'p2':'p1';
const nameOf=p=>meta()[p]||(p==='p1'?'Ik':'Partner');
/* standaardverdeling: vast percentage, of naar inkomen als jullie dat kiezen en allebei je inkomen delen */
function sharedInc(p){const v=state.samen.inc&&state.samen.inc[p]; return v&&+v.a>0?+v.a:0;}
/* sinds 2.28.0 is het inkomen altijd gedeeld met je partner (versleuteld in het gezamenlijke bestand); een inkomen dat nog alleen
   in je eigen bestand staat, gaat bij het opstarten en na synchroniseren mee naar het gezamenlijke bestand */
function shareMyIncome(){
  const a=+((state.eigen.prof||{}).income)||0; if(!(a>0)||sharedInc(me())===a) return false;
  state.samen.inc={...(state.samen.inc||{}),[me()]:{a,u:Date.now()}}; return true;
}
const byIncomeReady=()=>!!(meta().byIncome&&sharedInc('p1')&&sharedInc('p2'));
/* naar bijdrage (sinds 2.28.0): met een gedeeld percentage volgt de verdeling wat ieder overmaakt. Alleen gedeelde gegevens tellen
   (gedeeld inkomen × percentage, anders het ingevulde bedrag), want het percentage komt in het gedeelde bestand en mag geen privé-inkomen verraden */
const sharedBij=p=>{const c=okPct(meta().contrib); if(c==null) return 0; const i=sharedInc(p); return i>0?i*c/100:estOf(p);};
const byContribReady=()=>okPct(meta().contrib)!=null&&sharedBij('p1')>0&&sharedBij('p2')>0;
const effSplit=()=>byContribReady()?Math.round(sharedBij('p1')/(sharedBij('p1')+sharedBij('p2'))*100)
  :byIncomeReady()?Math.round(sharedInc('p1')/(sharedInc('p1')+sharedInc('p2'))*100):meta().split;
const myIncome=()=>{const p=state.eigen.prof; return p&&+p.income>0?+p.income:0;};
/* vast deel van het netto inkomen dat ieder naar de gezamenlijke rekening overmaakt; null = rekenen met jouw deel van de gezamenlijke lasten.
   Sinds 2.26.0 gedeeld in meta.contrib; staat daar nog niets, dan geldt de privé-waarde van 2.25.0 (prof.contrib) */
const okPct=v=>v!=null&&v!==''&&+v>=0&&+v<=100?+v:null;
/* zelf ingevuld bedrag per maand voor de gezamenlijke rekening, als het inkomen van die persoon niet bekend is (gedeeld in meta.est, sinds 2.27.0) */
const estOf=p=>{const e=meta().est, v=e&&e[p]; return v!=null&&+v>0?+v:0;};
const myContrib=()=>{const m=state.samen.meta; if(m&&('contrib' in m)) return okPct(m.contrib); const p=state.eigen.prof; return okPct(p&&p.contrib);};
const viaJointAcc=i=>i.joint&&i.payer!=='p1'&&i.payer!=='p2';
const pctFmt=v=>(Math.round(v*10)/10).toString().replace('.',',');
const p1pct=i=>i.split!=null?i.split:effSplit();
const myPct=i=>!i.joint?100:(me()==='p1'?p1pct(i):100-p1pct(i));
const myDefault=()=>me()==='p1'?effSplit():100-effSplit();
const myAmt=(i,a)=>a*myPct(i)/100;
const stOf=i=>i.joint?'samen':'eigen';
function all(){return state.samen.items.map(i=>({...i,joint:true,amount:curAmount(i)})).concat(state.eigen.items.map(i=>({...i,joint:false,amount:curAmount(i)})));}
function shown(){const f=ui.filter; return all().filter(i=>f==='alle'||(f==='samen')===i.joint);}
function findItem(id){for(const st of STORES){const item=state[st].items.find(i=>i.id===id); if(item) return {st,item};} return null;}
function isPaid(i,k){const p=state[stOf(i)].paid[k]; return !!(p&&p[i.id]&&p[i.id].p);}

/* afvinken: legt bij een gezamenlijke last die één van jullie betaalt vast wie betaalde, het bedrag en de verdeling op dat moment */
function setPaid(f,k,on,patch){
  const P=state[f.st].paid; P[k]=P[k]||{};
  const e={...(P[k][f.item.id]||{}),...(patch||{}),p:on,u:Date.now()};
  if(e.a==null) delete e.a;
  const y=+k.slice(0,4), m=+k.slice(5)-1;
  if(f.st==='samen'&&on&&(f.item.payer==='p1'||f.item.payer==='p2')){
    e.by=f.item.payer; e.sh=p1pct(f.item); e.amt=e.a!=null?+e.a:amountAt(f.item,y,m);
  }else{delete e.by; delete e.sh; delete e.amt;}
  P[k][f.item.id]=e;
}
/* saldo tussen jullie: positief betekent dat persoon 2 persoon 1 nog iets moet betalen */
function settleState(){
  const P=state.samen.paid||{}, ev=[]; let net=0;
  for(const k in P) for(const id in P[k]){
    const e=P[k][id]; if(!e||!e.p||!e.by) continue;
    const amt=+e.amt||0, sh=e.sh==null?50:+e.sh, owe=e.by==='p1'?amt*(100-sh)/100:-amt*sh/100;
    net+=owe;
    const it=state.samen.items.find(i=>i.id===id);
    ev.push({t:+e.u||0,kind:'pay',k,by:e.by,name:it?it.name:'Verwijderde last',share:Math.abs(owe)});
  }
  const S=state.samen.settle||{};
  for(const id in S){const s=S[id]; if(!s||s.del) continue; net+=s.from==='p2'?-s.a:s.a; ev.push({t:+s.u||0,kind:'settle',id,from:s.from,to:s.to,a:+s.a});}
  ev.sort((a,b)=>b.t-a.t);
  return {net:Math.round(net*100)/100,ev};
}

/* ---------- weergave ---------- */
const eur0=new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR',maximumFractionDigits:0});
function today(){const t=new Date(); return {y:t.getFullYear(),m:t.getMonth(),d:t.getDate()};}
function monthList(items,y,m){
  const k=mkey(y,m), dim=daysIn(y,m);
  return items.filter(i=>occursYM(i,y,m)).map(i=>({...i,amount:amountFor(i,y,m),planned:amountAt(i,y,m),d:Math.min(i.day,dim),paid:isPaid(i,k)}))
    .sort((a,b)=>a.d-b.d||a.name.localeCompare(b.name));
}
const closureEvents=(scope,key)=>state[scope].monthClosures?.[key]||{};
function editablePayment(scope,key){
  const events=closureEvents(scope,key), heads=globalThis.VasteLastenMonthClose.heads(events);
  if(!heads.length||(heads.length===1&&events[heads[0]].rows===null)) return true;
  toast('Open deze maand in de betrokken kluis om een betaling te wijzigen.');
  return false;
}
function displayedMonth(items,y,m){
  const key=mkey(y,m), live=monthList(items,y,m), rows=[];
  for(const scope of STORES){
    if(ui.filter!=='alle'&&ui.filter!==scope) continue;
    const events=closureEvents(scope,key), heads=globalThis.VasteLastenMonthClose.heads(events);
    if(heads.length>1) continue;
    const closed=events[heads[0]]?.rows;
    if(closed) rows.push(...closed.map(row=>({...row,joint:scope==='samen',closed:true})));
    else rows.push(...live.filter(row=>stOf(row)===scope));
  }
  return rows.sort((a,b)=>a.d-b.d||a.name.localeCompare(b.name));
}
function closureBlock(scope,key){
  const events=closureEvents(scope,key), heads=globalThis.VasteLastenMonthClose.heads(events);
  const versions=Object.entries(events).sort(([,a],[,b])=>b.at-a.at);
  const label=scope==='samen'?'Gezamenlijke kluis':'Eigen kluis';
  const date=at=>new Date(at).toLocaleString('nl-NL',{dateStyle:'short',timeStyle:'short'});
  const button=(action,text)=>'<button type="button" class="btn small" data-month-close="'+scope+
    '" data-month-action="'+esc(action)+'">'+text+'</button>';
  const list=rows=>rows.length?'<ul class="movers">'+rows.map(row=>'<li><span>'+esc(row.name)+
    ' · '+esc(row.category)+' · '+(row.paid?'betaald':'open')+'</span><span class="num">'+fmt(row.amount)+
    ' (gepland '+fmt(row.planned)+')</span></li>').join('')+'</ul>':
    '<p class="note">Geen afschrijvingen.</p>';
  const closed=events[heads[0]]?.rows!==null&&heads.length===1;
  let control;
  if(heads.length>1){
    control='<p role="status">Er zijn meerdere versies. Kies welke versie voor deze kluis geldt.</p>'+
      heads.map(id=>'<details><summary>'+date(events[id].at)+' · '+(events[id].rows?'Afgesloten':'Heropend')+
        '</summary>'+(events[id].rows?list(events[id].rows):'')+button(id,'Deze versie kiezen')+'</details>').join('');
  }else if(closed){
    control='<p class="note">Afgesloten · '+date(events[heads[0]].at)+'</p>'+button('reopen','Maand heropenen');
  }else control=key<=mkey(today().y,today().m)?button('close','Maand afsluiten'):'';
  const history=versions.filter(([id,event])=>event.rows&&(!closed||id!==heads[0]));
  if(!control&&!history.length) return '';
  return '<div class="panel"><h4>'+label+'</h4>'+control+(history.length?
    '<details><summary>Eerdere afsluitingen ('+history.length+')</summary>'+
    history.map(([,event])=>'<details><summary>'+date(event.at)+'</summary>'+list(event.rows)+'</details>').join('')+
    '</details>':'')+'</div>';
}
function changeMonthClosure(button){
  if(needVer){needToast();return;}
  if(!coreMode||!coreReady) return;
  const scope=button.dataset.monthClose, action=button.dataset.monthAction, key=mkey(view.y,view.m);
  if(!STORES.includes(scope)) return;
  const events=closureEvents(scope,key), api=globalThis.VasteLastenMonthClose, heads=api.heads(events);
  let rows;
  if(action==='close'&&heads.length<=1&&(!heads.length||events[heads[0]].rows===null)&&key<=mkey(today().y,today().m)){
    rows=monthList(all().filter(item=>!item.example&&stOf(item)===scope),view.y,view.m).map(item=>({
      id:item.id,name:item.name,category:cat(item.cat).name,amount:item.amount,planned:item.planned,
      split:item.joint?p1pct(item):100,d:item.d,paid:item.paid
    }));
  }else if(action==='reopen'&&heads.length===1&&events[heads[0]].rows!==null) rows=null;
  else if(heads.length>1&&heads.includes(action)) rows=events[action].rows;
  else return;
  state[scope].monthClosures={...state[scope].monthClosures,[key]:api.append(events,crypto.randomUUID(),rows)};
  state[scope].minApp=MERGE.minApp(state[scope].minApp,APP_VERSION);
  save(); render();
}
const sumAmt=a=>a.reduce((s,i)=>s+i.amount,0);
/* dagen tot een afschrijving (negatief = datum voorbij) */
function daysUntil(y,m,d){const T=today(); return Math.round((Date.UTC(y,m,d)-Date.UTC(T.y,T.m,T.d))/864e5);}
const nextYM=(y,m)=>m===11?{y:y+1,m:0}:{y,m:m+1};
const prevYM=(y,m)=>m===0?{y:y-1,m:11}:{y,m:m-1};
/* ---------- loondag (privé): weekend en feestdagen schuiven naar de werkdag ervoor ---------- */
function easter(y){            // eerste paasdag (gregoriaans)
  const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),
    h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;
  return new Date(y,Math.floor(n/31)-1,n%31+1);
}
const dkey=d=>mkey(d.getFullYear(),d.getMonth())+'-'+String(d.getDate()).padStart(2,'0');
const _hol={};
function holidays(y){           // feestdagen waarop banken in Nederland geen loon verwerken
  if(_hol[y]) return _hol[y];
  const E=easter(y), rel=(n,name)=>{const d=new Date(E); d.setDate(d.getDate()+n); return [d,name];};
  const kd=new Date(y,3,27); if(kd.getDay()===0) kd.setDate(26);
  const out={};
  [[new Date(y,0,1),'Nieuwjaarsdag'],rel(-2,'Goede Vrijdag'),rel(0,'Eerste Paasdag'),rel(1,'Tweede Paasdag'),[kd,'Koningsdag'],
   rel(39,'Hemelvaartsdag'),rel(49,'Eerste Pinksterdag'),rel(50,'Tweede Pinksterdag'),[new Date(y,11,25),'Eerste Kerstdag'],[new Date(y,11,26),'Tweede Kerstdag']]
    .forEach(([d,n])=>{out[dkey(d)]=n;});
  return _hol[y]=out;
}
const holidayName=d=>holidays(d.getFullYear())[dkey(d)]||'';
const myPayday=()=>{const p=state.eigen.prof, v=p&&+p.payday; return v>=1&&v<=31?v:0;};
/* loondatum in een maand: de ingestelde dag (of de laatste dag van de maand); in het weekend of op een feestdag de werkdag ervoor */
function payDate(y,m,day){
  const want=new Date(y,m,Math.min(day,daysIn(y,m))), d=new Date(want);
  const why=holidayName(want)||(want.getDay()===6?'zaterdag':want.getDay()===0?'zondag':'');
  while(d.getDay()===0||d.getDay()===6||holidayName(d)) d.setDate(d.getDate()-1);
  return {d,want,why};
}
/* vorige en volgende loondatum rond vandaag (een loondag die vandaag valt, telt als vorige) */
function payPeriod(){
  const day=myPayday(); if(!day) return null;
  const T=today(), t=new Date(T.y,T.m,T.d);
  const ps=[-1,0,1,2].map(o=>{const x=new Date(T.y,T.m+o,1); return payDate(x.getFullYear(),x.getMonth(),day);});
  return {last:ps.filter(p=>p.d<=t).pop(),next:ps.find(p=>p.d>t)};
}
const daysTo=d=>daysUntil(d.getFullYear(),d.getMonth(),d.getDate());
function payTxt(p,withWhy){
  const T=today(), d=p.d;
  let s=d.toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long'})+(d.getFullYear()!==T.y?' '+d.getFullYear():'');
  if(withWhy&&p.why) s+=' ('+fmtDate(p.want)+(p.why==='zaterdag'||p.why==='zondag'?' valt op een '+p.why:' is '+p.why)+')';
  return s;
}
/* afschrijvingen van je eigen rekening tussen je vorige en volgende loon: eigen lasten en gezamenlijke lasten die jij zelf betaalt */
function untilPay(P){
  const mine=all().filter(i=>!i.joint||i.payer===me()), out=[];
  for(let x=new Date(P.last.d.getFullYear(),P.last.d.getMonth(),1); x<=P.next.d; x=new Date(x.getFullYear(),x.getMonth()+1,1)){
    const y=x.getFullYear(), m=x.getMonth();
    monthList(mine,y,m).forEach(i=>{const dt=new Date(y,m,i.d); if(dt>=P.last.d&&dt<P.next.d) out.push({...i,_y:y,_m:m});});
  }
  return out;
}

/* wat er af te vinken valt: lasten met een voorbije datum (vorige en deze maand) en wat er binnenkort komt:
   tot je volgende loon als je een loondag hebt ingesteld, en minstens twee weken vooruit */
function dueLists(items){
  const T=today(), P=prevYM(T.y,T.m), N=nextYM(T.y,T.m), PP=payPeriod();
  const ahead=Math.max(14,PP?daysTo(PP.next.d)-1:0);
  const tag=(arr,y,m)=>arr.map(i=>({...i,_y:y,_m:m}));
  const cur=tag(monthList(items,T.y,T.m).filter(i=>!i.paid),T.y,T.m);
  const late=tag(monthList(items,P.y,P.m).filter(i=>!i.paid&&daysUntil(P.y,P.m,i.d)>=-14),P.y,P.m).concat(cur.filter(i=>i.d<T.d));
  const soon=cur.filter(i=>i.d>=T.d).concat(tag(monthList(items,N.y,N.m).filter(i=>!i.paid&&daysUntil(N.y,N.m,i.d)<=ahead),N.y,N.m));
  return {late,soon,curLeft:cur.filter(i=>i.d>=T.d).length,toPay:!!PP&&ahead>14};
}

function renderConflictReview(){
  const host=$('conflictReview'); if(!host) return;
  const tasks=[];
  for(const store of STORES){
    const domain=store==='samen'?'shared':'personal-'+(cfg&&cfg.me||'p1');
    const data=state[store]||{};
    for(const item of (globalThis.VasteLastenConflictReview?.pendingConflicts(data.__conflicts)||[])) tasks.push({store,domain,item});
  }
  if(!tasks.length){host.hidden=true;host.innerHTML='';return;}
  host.hidden=false;
  host.innerHTML='<h2>Gegevens vragen om jouw beoordeling ('+tasks.length+')</h2>'+
    '<p>Op twee apparaten zijn verschillende wijzigingen met hetzelfde wijzigingsmoment gevonden. Beide versies zijn bewaard. Kies per conflict welke versie leidend moet worden; die keuze wordt als nieuwe wijziging gesynchroniseerd.</p>'+
    tasks.map(({store,domain,item})=>{
      const title=esc(item.path.replace(/^(items|paid|meta|cats|settle|scen|inc|prof):?/,'').replaceAll(':',' · ')||'Gegevens');
      const choices=item.alternatives.map((value,index)=>{
        const label=value&&value.kind==='delete'?'Verwijderen':'Versie '+(index+1);
        const display=value&&value.kind==='record'?value.value:value&&value.kind==='delete'?'Verwijderd':value;
        return '<div><div class="conflict-value"><b>'+label+'</b><br>'+esc(JSON.stringify(display,null,2))+'</div><button class="btn primary conflict-choice" data-conflict-domain="'+store+'" data-conflict-id="'+item.id+'" data-conflict-choice="'+index+'">Kies deze versie</button></div>';
      }).join('');
      return '<section class="conflict-task"><b>'+title+'</b> <span class="chip">'+(domain==='shared'?'Gezamenlijke kluis':'Persoonlijke kluis')+'</span>'+
        (item.kind==='concurrent-review'?'<p>Op twee apparaten is een verschillende keuze gemaakt. Beoordeel deze keuzes opnieuw.</p>':'')+
        '<div class="conflict-choices">'+choices+'</div></section>';
    }).join('');
}
function renderCr06Fixture(){
  const host=$('cr06Fixture'); if(!host) return;
  const allowed=IS_CR06_PREVIEW&&coreMode&&coreReady&&!!coreRuntime&&cfg&&['p1','p2'].includes(cfg.me);
  host.hidden=!allowed;
  if(!allowed){host.innerHTML='';return;}
  host.innerHTML='<h2>CR06 · synthetische testgegevens</h2>'+
    '<p>Maakt zes gezamenlijke en één persoonlijk synthetisch reviewconflict aan. Bestaande reviewtaken blijven behouden. Alleen beschikbaar in deze PR-preview.</p>'+
    '<button class="btn primary" id="cr06Seed" type="button">CR06-testconflicten aanmaken / aanvullen</button>';
}
$('cr06Fixture')?.addEventListener('click',async event=>{
  const button=event.target.closest('#cr06Seed'); if(!button)return;
  if(!IS_CR06_PREVIEW||!coreMode||!coreReady||!coreRuntime||!cfg||!['p1','p2'].includes(cfg.me))return;
  button.disabled=true; button.textContent='Testgegevens worden lokaal opgeslagen…';
  try{
    const fixture=globalThis.VasteLastenCr06Fixture.createCr06Fixture({me:cfg.me});
    state.samen.__conflicts=globalThis.VasteLastenConflictReview.mergeConflictState(state.samen.__conflicts,fixture.shared);
    state.eigen.__conflicts=globalThis.VasteLastenConflictReview.mergeConflictState(state.eigen.__conflicts,fixture.personal);
    await coreRuntime.persistState(structuredClone(state));
    await coreRuntime.flushLocal();
    render(); renderSyncPanel(); scheduleSync();
    toast('CR06-testconflicten lokaal opgeslagen. Synchronisatie volgt automatisch.');
  }catch(error){
    toast('CR06-testgegevens konden niet worden opgeslagen: '+(error.message||error));
    renderCr06Fixture();
  }
});
function applyConflictChoice(store,item,value){
  const data=state[store], now=Date.now(), parts=item.path.split(':');
  if(parts[0]==='items'){
    const id=parts[1];
    if(value&&value.kind==='delete'){data.items=data.items.filter(x=>x.id!==id);data.del={...(data.del||{}),[id]:now};}
    else if(value&&value.kind==='record'){data.items=data.items.filter(x=>x.id!==id);data.items.push({...value.value,u:now});}
  }else if(parts[0]==='paid'){
    const month=parts[1],id=parts.slice(2).join(':');data.paid=data.paid||{};data.paid[month]=data.paid[month]||{};data.paid[month][id]={...value,u:now};
  }else if(parts[0]==='meta') data.meta={...value,u:now};
  else if(['cats','settle','scen'].includes(parts[0])){
    const key=parts[0],id=parts.slice(1).join(':');data[key]=data[key]||{};data[key][id]={...value,u:now};
  }else if(parts[0]==='inc'){const person=parts[1];data.inc=data.inc||{};data.inc[person]={...value,u:now};}
  else if(parts[0]==='prof') data.prof={...value,u:now};
}
function resolveAppConflict(store,id,choice){
  const data=state[store],review=globalThis.VasteLastenConflictReview;
  const task=review.pendingConflicts(data.__conflicts).find(x=>x.id===id); if(!task)return;
  const selected=task.alternatives[choice];
  data.__conflicts=review.resolveConflictState(data.__conflicts,id,choice,{at:Date.now(),deviceId:(cfg&&cfg.me||'device')});
  applyConflictChoice(store,task,selected);
  saveLocal(); render(); scheduleSync();
}
$('conflictReview')?.addEventListener('click',event=>{
  const button=event.target.closest('[data-conflict-id]');if(!button)return;
  resolveAppConflict(button.dataset.conflictDomain,button.dataset.conflictId,+button.dataset.conflictChoice);
});

function render(){
  _cats=null;
  updatePrivacyView();
  document.querySelectorAll('#filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===ui.filter)));
  const items=shown();
  /* maand */
  const T=today();
  $('monthLabel').textContent=MONTHS[view.m]+' '+view.y;
  $('thisMonth').hidden=view.y===T.y&&view.m===T.m;
  const key=mkey(view.y,view.m);
  const scopes=STORES.filter(scope=>ui.filter==='alle'||scope===ui.filter);
  const panel=$('monthClosePanel');
  const panelOpen=panel.querySelector('details')?.open||scopes.some(scope=>Object.keys(closureEvents(scope,key)).length);
  const controls=coreMode&&coreReady?scopes.map(scope=>closureBlock(scope,key)).join(''):'';
  panel.innerHTML=controls?'<details'+(panelOpen?' open':'')+'><summary>Maandafsluiting</summary>'+controls+'</details>':'';
  const list=displayedMonth(items,view.y,view.m);
  const hasClosureConflict=scopes.some(scope=>globalThis.VasteLastenMonthClose.heads(closureEvents(scope,key)).length>1);
  $('v-maand').querySelector('.summary').hidden=hasClosureConflict;
  const total=sumAmt(list), paid=sumAmt(list.filter(i=>i.paid));
  const mine=list.reduce((s,i)=>s+myAmt(i,i.amount),0);
  $('dueLbl').textContent={alle:'Af te schrijven',samen:'Gezamenlijk af te schrijven',eigen:'Eigen lasten af te schrijven'}[ui.filter];
  $('dueTotal').textContent=fmt(total);
  const planned=list.reduce((s,i)=>s+i.planned,0), dv=total-planned;
  $('planNote').textContent=Math.abs(dv)>=0.005?'Gepland '+fmt(planned)+', werkelijk '+fmt(Math.abs(dv))+(dv>0?' hoger':' lager'):'';
  $('paidAmt').textContent=fmt(paid);
  $('openAmt').textContent=fmt(total-paid);
  $('avgAmt').textContent=fmt(mine);
  $('paidBar').value=total?paid/total*100:0;
  const nPaid=list.filter(i=>i.paid).length;
  $('countNote').textContent=list.length?nPaid+' van '+list.length+' afgevinkt':'';
  if(hasClosureConflict) $('maandList').innerHTML=''; else renderMonth(list);
  renderLasten(items); renderOverview(items);
  renderDevicePanel(); renderInstall(); renderSetState(); renderConflictReview(); renderCr06Fixture();
  if(!$('splitPanel').contains(document.activeElement)) renderSplitPanel();
  renderCatPanel(); renderIncomePanel(); renderPayPanel(); fillYears();
}

const CHECK='<svg viewBox="0 0 24 24" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const PEN='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg>';
const exChip=i=>i.example?'<span class="chip ex">Voorbeeld</span>':'';
const jointChip=i=>i.joint?'<span class="chip samen" title="Gezamenlijk, jouw deel '+myPct(i)+'%">Samen · jij '+myPct(i)+'%</span>'+(i.payer==='p1'||i.payer==='p2'?'<span class="chip plain">betaalt '+esc(i.payer===me()?'jij':nameOf(i.payer))+'</span>':''):'<span class="chip eigen" title="Eigen last, alleen voor jou zichtbaar">Eigen</span>';
function priceChip(i){
  const ps=priceList(i); if(ps.length<2) return '';
  const T=today(), k=mkey(T.y,T.m);
  const next=ps.find(p=>p.from&&p.from>k);
  if(next) return '<span class="chip info">Vanaf '+ymLabel(next.from)+': '+fmt(next.a)+'</span>';
  const prev=amountAt(i,T.y-1,T.m), cur=amountAt(i,T.y,T.m);
  if(prev>0&&Math.abs(cur-prev)>=0.005){
    const pct=(cur-prev)/prev*100, n=Math.abs(pct);
    return '<span class="chip plain">'+(pct>0?'+':'−')+(n<10?n.toFixed(1):n.toFixed(0)).replace('.',',')+'% t.o.v. vorig jaar</span>';
  }
  return '';
}
function contractChip(i){
  const s=contractStatus(i); if(!s) return '';
  const cls={warn:'chip warn',info:'chip info',ended:'chip ex',none:'chip plain'}[s.level];
  return '<span class="'+cls+'">'+esc(s.short)+'</span>';
}
const catTag=i=>{const c=cat(i.cat); return '<span><span class="dot" style="background:var('+c.c+')"></span>'+esc(c.name)+'</span>';};

function statusChip(i,y,m){
  if(i.paid) return '<span class="chip ok">Betaald</span>';
  const diff=daysUntil(y,m,i.d);
  if(diff===0) return '<span class="chip warn">Vandaag</span>';
  if(diff>0&&diff<=3) return '<span class="chip warn">Over '+diff+(diff===1?' dag':' dagen')+'</span>';
  return '';
}
const ADDBTN='<div class="btns"><button class="btn primary" type="button" data-add>Nieuwe last</button></div>';
const emptyMsg=()=>({alle:'Nog geen vaste lasten. Voeg je hypotheek, verzekeringen of abonnementen toe.',
  samen:'Nog geen gezamenlijke lasten. Voeg er een toe en kies <b>Gezamenlijk</b>.',
  eigen:'Nog geen eigen lasten. Voeg er een toe en kies <b>Eigen</b>.'}[ui.filter])+ADDBTN;

/* één regel in een maandlijst; tik op de naam om te bewerken, op het vakje om af te vinken */
function rowHtml(i,y,m){
  const k=mkey(y,m), pl=Math.abs(i.amount-i.planned)>=0.005;
  if(i.closed) return '<div class="row mrow'+(i.paid?' paid':'')+'">'+
    '<div class="day"><span class="num">'+i.d+'</span><small>'+MONTHS[m].slice(0,3)+'</small></div>'+
    '<div class="mid"><span class="name">'+esc(i.name)+'</span><span class="amts"><span class="amt num">'+fmt(i.amount)+'</span>'+
    (pl?'<span class="sub num">Gepland '+fmt(i.planned)+'</span>':'')+
    (i.joint?'<span class="sub num">jij '+fmt(myAmt(i,i.amount))+'</span>':'')+'</span>'+
    '<span class="meta">'+esc(i.category)+' · '+(i.paid?'Betaald':'Open')+'</span></div></div>';
  return '<div class="row mrow'+(i.paid?' paid':'')+'">'+
    '<div class="day"><span class="num">'+i.d+'</span><small>'+MONTHS[m].slice(0,3)+'</small></div>'+
    '<div class="mid">'+
      '<button class="info" data-edit="'+esc(i.id)+'" title="Bewerken"><span class="name">'+esc(i.name)+'</span></button>'+
      '<span class="amts"><button class="amt-btn" data-amt="'+esc(i.id)+'" data-key="'+k+'" title="Werkelijk bedrag aanpassen" aria-label="'+esc(i.name)+': '+fmt(i.amount)+'. Werkelijk bedrag aanpassen"><span class="amt num">'+fmt(i.amount)+'</span></button>'+
        (pl?'<span class="sub num planned">'+fmt(i.planned)+'</span>':'')+(i.joint?'<span class="sub num">jij '+fmt(myAmt(i,i.amount))+'</span>':'')+(pl||i.joint?'':'<span class="sub spacer" aria-hidden="true">&nbsp;</span>')+'</span>'+
      '<span class="meta">'+catTag(i)+(i.freq!=='m'?'<span>'+FREQ[i.freq]+'</span>':'')+jointChip(i)+statusChip(i,y,m)+exChip(i)+'</span>'+
    '</div>'+
    '<button class="check" data-toggle="'+esc(i.id)+'" data-key="'+k+'" aria-pressed="'+i.paid+'" aria-label="'+esc(i.name)+(i.paid?' als niet betaald markeren':' als betaald markeren')+'">'+CHECK+'</button></div>';
}
function renderMonth(list){
  const el=$('maandList');
  if(!list.length&&!shown().length){el.innerHTML='<div class="empty">'+emptyMsg()+'</div>';return;}
  if(!list.length){el.innerHTML='<div class="empty">Geen afschrijvingen in '+MONTHS[view.m]+'.</div>';return;}
  const open=list.filter(i=>!i.paid), done=list.filter(i=>i.paid);
  const T=today(), past=view.y*12+view.m<T.y*12+T.m, now=view.y===T.y&&view.m===T.m;
  const late=past?open:now?open.filter(i=>i.d<T.d):[], rest=open.filter(i=>!late.includes(i));
  const rows=arr=>'<div class="list mlist">'+arr.map(i=>rowHtml(i,view.y,view.m)).join('')+'</div>';
  const head=(title,arr,cls)=>'<h3 class="colh'+(cls?' '+cls:'')+'"><span>'+title+'</span><span class="num">'+arr.length+' · '+fmt(sumAmt(arr))+'</span></h3>';
  const col=(title,arr,empty)=>'<div class="mcol">'+head(title,arr)+(arr.length?rows(arr):'<div class="empty small">'+empty+'</div>')+'</div>';
  const openCol=late.length
    ?'<div class="mcol">'+head('Datum voorbij',late,'late')+'<p class="note late-note">Nog niet afgevinkt. Is het bedrag al afgeschreven, vink het dan af.</p>'+rows(late)+
      (rest.length?'<div class="gap"></div>'+head('Nog te betalen',rest)+rows(rest):'')+'</div>'
    :col('Nog te betalen',open,'Alles is betaald.');
  el.innerHTML='<div class="mcols">'+openCol+col('Betaald',done,'Nog niets afgevinkt.')+'</div>';
}

/* zoeken: hoofdletters en accenten tellen niet mee */
const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function hl(text,q){      // zoekterm markeren in de naam
  if(!q) return esc(text);
  const f=fold(text), i=f.indexOf(fold(q));
  return i<0?esc(text):esc(text.slice(0,i))+'<mark>'+esc(text.slice(i,i+q.length))+'</mark>'+esc(text.slice(i+q.length));
}
let lq='';
const SORTS={
  amount:(a,b)=>monthly(b)-monthly(a)||a.name.localeCompare(b.name,'nl'),
  name:(a,b)=>a.name.localeCompare(b.name,'nl'),
  day:(a,b)=>a.day-b.day||a.name.localeCompare(b.name,'nl'),
  end:(a,b)=>(a.end?0:1)-(b.end?0:1)||(a.end<b.end?-1:a.end>b.end?1:0)||a.name.localeCompare(b.name,'nl')
};
function renderLasten(items){
  const el=$('lastenList');
  $('l-sort').value=SORTS[ui.sort]?ui.sort:'cat';
  if(!items.length){el.innerHTML='<div class="empty">'+emptyMsg()+'</div>';return;}
  const q=lq.trim();
  if(q){const fq=fold(q); items=items.filter(i=>fold(i.name+' '+(i.note||'')+' '+(i.ref||'')).includes(fq));}
  let html='';
  if(all().some(i=>i.example)) html+='<div class="panel"><div class="note">De lijst is gevuld met voorbeeldbedragen zodat je ziet hoe het werkt. Voorbeelden worden niet gesynchroniseerd. Pas ze aan of wis ze en begin met je eigen lasten.</div><div class="btns"><button class="btn" id="clearEx">Voorbeelden wissen</button></div></div>';
  html+='<div class="groups">';
  const lastRow=i=>'<div class="row tint'+(isEnded(i)?' ended':'')+'" style="grid-template-columns:1fr auto;--cat:var('+cat(i.cat).c+')">'+
        '<button class="info" data-edit="'+esc(i.id)+'" title="Bewerken"><span class="name">'+hl(i.name,q)+'</span><span class="meta"><span>'+FREQ[i.freq]+(i.freq==='m'?' op de '+i.day+'e':i.freq==='o'?' · '+(i.ym?ymLabel(i.ym):'')+', dag '+i.day:' · vanaf '+MONTHS[i.month-1]+', dag '+i.day)+'</span>'+(i.note?'<span>'+esc(i.note)+'</span>':'')+jointChip(i)+priceChip(i)+contractChip(i)+exChip(i)+'</span></button>'+
        '<div class="right"><div class="amt-wrap"><div class="amt num">'+fmt(i.amount)+'</div>'+
          (i.joint?'<div class="sub num">jij '+fmt(myAmt(i,i.amount))+'</div>':'')+
          (i.freq!=='m'&&i.freq!=='o'?'<div class="sub num">≈ '+fmt(monthly(i))+' p/m</div>':'')+
        '</div><button class="edit" data-edit="'+esc(i.id)+'" aria-label="'+esc(i.name)+' bewerken">'+PEN+'</button></div></div>';
  const once=items.filter(i=>i.freq==='o').sort((a,b)=>a.ym<b.ym?-1:a.ym>b.ym?1:a.day-b.day);
  const active=items.filter(i=>!isEnded(i)&&i.freq!=='o'), ended=items.filter(i=>isEnded(i)&&i.freq!=='o');
  if(q&&!items.length){el.innerHTML=html+'<div class="empty">Geen lasten gevonden voor <b>'+esc(q)+'</b>.</div>';return;}
  if(q||SORTS[ui.sort]){   // platte lijst bij zoeken of een andere sortering
    const list=[...items].sort(SORTS[ui.sort]||SORTS.amount);
    const sum=active.filter(i=>items.includes(i)).reduce((s,i)=>s+monthly(i),0);
    el.innerHTML=html.replace('<div class="groups">','')+'<div class="lsum"><span>'+list.length+(list.length===1?' last':' lasten')+'</span><span class="num">'+fmt(sum)+' p/m</span></div><div class="list">'+list.map(lastRow).join('')+'</div>';
    return;
  }
  cats().forEach(c=>{
    const g=active.filter(i=>cat(i.cat).id===c.id).sort((a,b)=>monthly(b)-monthly(a));
    if(!g.length) return;
    const sum=g.reduce((s,i)=>s+monthly(i),0);
    html+='<div class="group"><h3><span><button class="catdot" data-catpick="'+esc(c.id)+'" aria-expanded="'+(catPickOpen===c.id)+'" aria-label="Kleur van '+esc(c.name)+' kiezen"><span class="dot" style="background:var('+c.c+')"></span></button>'+esc(c.name)+'</span><span class="num">'+fmt(sum)+' p/m</span></h3>'+
      (catPickOpen===c.id?catPickHtml(c):'')+'<div class="list">'+g.map(lastRow).join('')+'</div></div>';
  });
  if(once.length) html+='<div class="group"><h3><span>Eenmalig</span><span class="note">telt mee in de maand zelf</span></h3><div class="list">'+once.map(lastRow).join('')+'</div></div>';
  if(ended.length) html+='<div class="group"><h3><span>Beëindigd</span><span class="note">telt niet meer mee</span></h3><div class="list">'+ended.map(lastRow).join('')+'</div></div>';
  el.innerHTML=html+'</div>';
}

/* ---------- overzicht (startscherm) ---------- */
function niceStep(v){
  if(!(v>0)) return 1;
  const e=Math.pow(10,Math.floor(Math.log10(v))), f=v/e;
  return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*e;
}
function chartHtml(vals,avg,T,title,paid,prev){
  const ghost=prev&&prev.some((v,m)=>Math.abs(v-vals[m])>=0.005);
  const max=Math.max(...vals,...(ghost?prev:[])); if(!(max>0)) return '';
  const step=niceStep(max/3), top=step*Math.ceil(max/step-1e-9);
  const ticks=[]; for(let v=0;v<=top+1e-6;v+=step) ticks.push(v);
  const pc=v=>(v/top*100).toFixed(2)+'%';
  return '<div class="legend" aria-hidden="true"><span><i class="sw p"></i>Betaald</span><span><i class="sw o"></i>Nog open</span><span><i class="sw avg"></i>Gemiddelde</span>'+(ghost?'<span><i class="sw prev"></i>'+(T.y-1)+'</span>':'')+'</div>'+
    '<div class="chart">'+
    '<div class="yax" aria-hidden="true">'+ticks.map(v=>'<span style="bottom:'+pc(v)+'">'+eur0.format(v)+'</span>').join('')+'</div>'+
    '<div class="plot">'+ticks.slice(1).map(v=>'<i class="gl" style="bottom:'+pc(v)+'"></i>').join('')+
      '<i class="avg" style="bottom:'+pc(avg)+'"></i>'+
      '<div class="bars" role="group" aria-label="'+title+' per maand in '+T.y+'">'+vals.map((v,m)=>
        '<button data-month="'+m+'" style="--h:'+pc(v)+(ghost?';--g:'+pc(prev[m]):'')+'"'+(m===T.m?' aria-current="date"':'')+(m<3?' class="tl"':m>8?' class="tr"':'')+
        ' aria-label="'+MONTHS[m]+': '+fmt(v)+(paid[m]>0?', waarvan '+fmt(paid[m])+' betaald':'')+(ghost?', '+(T.y-1)+': '+fmt(prev[m]):'')+'. Open deze maand.">'+(ghost?'<span class="ghost"></span>':'')+
        /* gestapelde balk: onderaan groen voor wat betaald is, daarboven blauw voor wat nog open staat */
        '<span class="vl-chart-stack">'+(v-paid[m]>0.005?'<i class="o" style="flex-grow:'+(v-paid[m]).toFixed(2)+'"></i>':'')+(paid[m]>0.005?'<i class="p" style="flex-grow:'+paid[m].toFixed(2)+'"></i>':'')+'</span>'+
        '<span class="tip" aria-hidden="true">'+MONTHS[m].slice(0,3)+' · '+fmt(v)+(paid[m]>0?' · betaald '+fmt(paid[m]):'')+(ghost?' · '+(T.y-1)+' '+fmt(prev[m]):'')+'</span></button>').join('')+
      '</div></div>'+
    '<div class="xax" aria-hidden="true">'+MONTHS.map((n,m)=>'<span'+(m===T.m?' class="cur"':'')+'><span class="x3">'+n.slice(0,3)+'</span><span class="x1">'+n[0]+'</span></span>').join('')+'</div>'+
  '</div>';
}
function renderOverview(items){
  const el=$('ov-dyn'), ins=$('in-dyn');
  if(!items.length){el.innerHTML=ins.innerHTML='<div class="empty">'+emptyMsg()+'</div>';return;}
  const T=today(), mName=MONTHS[T.m];
  const list=monthList(items,T.y,T.m), open=list.filter(i=>!i.paid);
  const total=sumAmt(list), paid=total-sumAmt(open);
  /* deze maand */
  const hMonth='<div class="card ov-month"><h3>Deze maand <span class="note" style="text-transform:capitalize">'+mName+' '+T.y+'</span></h3>'+
    (list.length
      ?'<div><div class="big">'+fmt(total-paid)+'</div><div class="note">'+(open.length?'nog af te schrijven, '+open.length+' van '+list.length+' lasten':'alles is betaald')+'</div></div>'+
       '<div class="bar" aria-hidden="true"><b style="width:'+(total?paid/total*100:0)+'%"></b></div>'+
       '<div class="note num">'+fmt(paid)+' van '+fmt(total)+' betaald'+(Math.abs(total-list.reduce((s,i)=>s+i.planned,0))>=0.005?' (gepland '+fmt(list.reduce((s,i)=>s+i.planned,0))+')':'')+'</div>'
      :'<div class="note">Geen afschrijvingen in '+mName+'.</div>')+
    '<button class="link" data-goto="maand">Naar '+mName+' →</button></div>';
  /* eerstvolgende afschrijvingen */
  const D=dueLists(items), late=D.late.slice(0,5), nxt=D.soon.slice(0,5), nRow=i=>rowHtml(i,i._y,i._m);
  const lateMore=D.late.length-late.length, curShown=nxt.filter(i=>i._m===T.m).length;
  const hNext='<div class="card ov-next"><h3>Afschrijvingen</h3>'+
    (late.length?'<h4 class="subh late"><span>Datum voorbij</span><span class="num">'+D.late.length+' · '+fmt(sumAmt(D.late))+'</span></h4>'+
       '<div class="list mlist">'+late.map(nRow).join('')+'</div>'+
       (lateMore>0?'<button class="link" data-goto="maand">Nog '+lateMore+' meer in Maand →</button>':''):'')+
    '<h4 class="subh"><span>Eerstvolgende</span></h4>'+
    (nxt.length?'<div class="list mlist">'+nxt.map(nRow).join('')+'</div>'+
       (D.curLeft>curShown?'<button class="link" data-goto="maand">Nog '+(D.curLeft-curShown)+' meer in '+mName+' →</button>':'')
      :'<div class="empty small">'+(open.length?(D.toPay?'Tot je loon staat er niets meer gepland.':'De komende twee weken staat er niets meer gepland.'):'Alles voor '+mName+' is betaald.')+'</div>')+'</div>';
  /* tot je loon: wat er nog van je eigen rekening afgaat (los van het filter, niet bij Gezamenlijk) */
  let hPay='';
  const PP=payPeriod();
  if(PP&&ui.filter!=='samen'){
    const L=untilPay(PP), po=L.filter(i=>!i.paid), tOpen=sumAmt(po), tDone=sumAmt(L.filter(i=>i.paid));
    const own=sumAmt(po.filter(i=>!i.joint)), self=tOpen-own, pLate=po.filter(i=>daysUntil(i._y,i._m,i.d)<0);
    const dd=daysTo(PP.next.d), n=po.length;
    hPay='<div class="card ov-pay"><h3>Tot je loon <span class="note">'+(dd===1?'morgen':'over '+dd+' dagen')+'</span></h3>'+
      '<div><div class="big">'+fmt(tOpen)+'</div><div class="note">'+(n?'gaat nog van je eigen rekening af, '+n+(n===1?' last':' lasten'):'Er gaat tot je loon niets meer van je eigen rekening af.')+'</div></div>'+
      (tOpen+tDone>0?'<div class="bar" aria-hidden="true"><b style="width:'+(tDone/(tOpen+tDone)*100)+'%"></b></div>'+
        '<div class="note num">'+fmt(tDone)+' afgeschreven sinds je loon op '+fmtDate(PP.last.d)+'</div>':'')+
      (self>=0.005?'<div class="note">Eigen lasten <b class="num">'+fmt(own)+'</b>, gezamenlijke lasten die jij betaalt <b class="num">'+fmt(self)+'</b>.</div>':'')+
      (pLate.length?'<div class="note">'+pLate.length+(pLate.length===1?' last heeft':' lasten hebben')+' een datum die voorbij is. Is het bedrag al afgeschreven, vink het dan af.</div>':'')+
      '<div class="note">Volgende loon: <b>'+esc(payTxt(PP.next,true))+'</b>. Gezamenlijke lasten gaan van de gezamenlijke rekening en tellen hier niet mee.</div></div>';
  }
  /* kosten + jaargrafiek: titel en bedragen volgen het filter */
  const full=ui.filter!=='eigen';                       // bij Alles en Gezamenlijk tellen gezamenlijke lasten volledig mee
  const perMonthY=(y,f)=>MONTHS.map((_,m)=>items.filter(i=>occursYM(i,y,m)).reduce((s,i)=>s+f({...i,amount:amountFor(i,y,m)}),0));
  const perMonth=f=>perMonthY(T.y,f);
  const vals=perMonth(i=>full?i.amount:myAmt(i,i.amount));
  const paidVals=MONTHS.map((_,m)=>items.filter(i=>occursYM(i,T.y,m)&&isPaid(i,mkey(T.y,m)))
    .reduce((s,i)=>{const a=amountFor(i,T.y,m); return s+(full?a:myAmt(i,a));},0));
  const year=vals.reduce((a,b)=>a+b,0), avg=year/12;
  const basis=i=>full?i.amount:myAmt(i,i.amount);
  const prevVals=perMonthY(T.y-1,basis), prevYear=prevVals.reduce((a,b)=>a+b,0);
  const active=items.filter(i=>!isEnded(i));
  const myAvg=perMonth(i=>myAmt(i,i.amount)).reduce((a,b)=>a+b,0)/12;
  let pk=0; vals.forEach((v,m)=>{if(v>vals[pk]) pk=m;});
  const costTitle={alle:'Totale kosten',samen:'Gezamenlijke kosten',eigen:'Jouw kosten'}[ui.filter];
  const costNote={alle:'Gezamenlijke lasten tellen volledig mee, plus je eigen lasten.',
    samen:'De volledige bedragen van jullie gezamenlijke lasten.',
    eigen:'Alleen je eigen lasten.'}[ui.filter];
  let hi='';   // Inzicht
  hi+='<div class="card ov-cost"><h3>'+costTitle+' <span class="note">'+T.y+'</span></h3>'+
    '<div class="tiles"><div><span class="lbl">Gemiddeld per maand</span><span class="num">'+fmt(avg)+'</span></div>'+
    '<div><span class="lbl">Per jaar</span><span class="num">'+fmt(year)+'</span></div>'+
    '<div><span class="lbl">Duurste maand</span><span class="val">'+(vals[pk]>0?MONTHS[pk]+' <span class="num" style="display:inline;font-weight:500;color:var(--muted)">'+eur0.format(vals[pk])+'</span>':'–')+'</span></div></div>'+
    (full&&Math.abs(myAvg-avg)>0.005?'<div class="note">Jouw deel hiervan: <b class="num">'+fmt(myAvg)+'</b> per maand, <span class="num">'+fmt(myAvg*12)+'</span> per jaar.</div>':'')+
    chartHtml(vals,avg,T,costTitle,paidVals,prevVals)+
    '<div class="note">'+costNote+' Tik op een maand om hem te openen.</div></div>';
  /* wat als: opgeslagen scenario's */
  const base=scenCalc(null), scs=scenAll();
  const dtxt=d=>Math.abs(d)<0.005?'geen verschil':(d>0?'+':'−')+fmt(Math.abs(d));
  hi+='<div class="card ov-scen"><h3>Wat als <span class="note">alleen voor jou</span></h3>'+
    (scs.length?'<div class="scen-list">'+scs.map(sc=>{const r=scenCalc(sc); return '<button class="scen-item" data-scen="'+esc(sc.id)+'"><b>'+esc(sc.name)+'</b><span class="num '+(r.total-base.total>0.005?'up':r.total-base.total<-0.005?'down':'')+'">'+dtxt(r.total-base.total)+' p/m</span>'+
      '<span class="note">Jouw deel '+dtxt(r.mine-base.mine)+(r.free!=null?', vrij te besteden '+fmt(r.free):'')+'</span></button>';}).join('')+'</div>'
      :'<div class="note">Reken een verandering door zonder je lasten aan te passen, zoals een hogere hypotheekrente na de rentevaste periode of kinderopvang erbij.</div>')+
    '<div class="btns"><button class="btn" data-scen="">Scenario doorrekenen</button></div></div>';
  /* jaarvergelijking: dit jaar tegenover vorig jaar, per last en per categorie */
  let priceDelta=0, scheduleDelta=0;
  const diffs=items.map(i=>{
    let a=0, b=0;
    for(let m=0;m<MONTHS.length;m++){
      const current=occursYM(i,T.y,m), previous=occursYM(i,T.y-1,m);
      if(!current&&!previous) continue;
      const planned=current?basis({...i,amount:amountAt(i,T.y,m)}):0;
      const priorPlanned=previous?basis({...i,amount:amountAt(i,T.y-1,m)}):0;
      if(current&&previous) priceDelta+=planned-priorPlanned;
      else scheduleDelta+=planned-priorPlanned;
      if(current) a+=basis({...i,amount:amountFor(i,T.y,m)});
      if(previous) b+=basis({...i,amount:amountFor(i,T.y-1,m)});
    }
    return {i,a,b,d:a-b};
  }).filter(x=>Math.abs(x.d)>=0.005);
  const dy=year-prevYear, dpct=prevYear>0?dy/prevYear*100:0;
  const pctTxt=p=>(p>0?'+':'−')+Math.abs(p).toFixed(Math.abs(p)<10?1:0).replace('.',',')+'%';
  const eurTxt=v=>(v>0?'+':'−')+fmt(Math.abs(v));
  const drivers=[
    ['Prijswijzigingen',priceDelta],
    ['Andere of eenmalige afschrijvingen',scheduleDelta],
    ['Afwijkingen van geplande bedragen',dy-priceDelta-scheduleDelta]
  ].filter(([,delta])=>Math.abs(delta)>=0.005);
  const catD={}; diffs.forEach(x=>{const c=cat(x.i.cat); catD[c.id]=catD[c.id]||{c,d:0}; catD[c.id].d+=x.d;});
  const catList=Object.values(catD).filter(x=>Math.abs(x.d)>=0.005).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d)).slice(0,4);
  const up=diffs.filter(x=>x.d>0).sort((a,b)=>b.d-a.d).slice(0,3), down=diffs.filter(x=>x.d<0).sort((a,b)=>a.d-b.d).slice(0,2);
  const mover=x=>'<li><button class="info" data-edit="'+esc(x.i.id)+'"><span>'+esc(x.i.name)+'</span></button><span class="num '+(x.d>0?'up':'down')+'">'+eurTxt(x.d)+(x.b>0?' ('+pctTxt(x.d/x.b*100)+')':'')+'</span></li>';
  hi+='<div class="card ov-yoy"><h3>Vergelijking met '+(T.y-1)+'</h3>'+
    (Math.abs(dy)<0.005?'<div class="note">Je kosten voor '+T.y+' zijn gelijk aan die van '+(T.y-1)+'.</div>':
      '<div class="yoy-big"><span class="big '+(dy>0?'up':'down')+'">'+(prevYear>0?pctTxt(dpct):eurTxt(dy))+'</span><span class="note num">'+fmt(year)+' in '+T.y+', '+fmt(prevYear)+' in '+(T.y-1)+'</span></div>'+
      (up.length?'<div><div class="lbl">Grootste stijgers</div><ul class="movers">'+up.map(mover).join('')+'</ul></div>':'')+
      (down.length?'<div><div class="lbl">Gedaald</div><ul class="movers">'+down.map(mover).join('')+'</ul></div>':'')+
      (catList.length>1?'<div><div class="lbl">Per categorie</div><ul class="movers">'+catList.map(x=>'<li><span><span class="dot" style="background:var('+x.c.c+')"></span>'+esc(x.c.name)+'</span><span class="num '+(x.d>0?'up':'down')+'">'+eurTxt(x.d)+'</span></li>').join('')+'</ul></div>':''))+
    (drivers.length?'<div><div class="lbl">Opbouw van het verschil</div><ul class="movers yoy-drivers">'+
      drivers.map(([label,delta])=>'<li><span>'+label+'</span><span class="num">'+eurTxt(delta)+'</span></li>').join('')+
      '</ul><div class="note">Prijswijzigingen vergelijken geplande bedragen voor dezelfde last in dezelfde maand van beide jaren.</div></div>':'')+
    '<div class="note">Op basis van je prijsgeschiedenis, eenmalige posten en ingevulde werkelijke bedragen. Terugkerende lasten zonder ingangsmaand tellen voor '+(T.y-1)+' mee alsof ze toen ook liepen.</div></div>';
  /* inkomen en wat er overblijft: altijd jouw deel van al je lopende lasten, los van het filter */
  let hIncome='';
  const inc=myIncome();
  if(inc>0){
    const act=all().filter(i=>!isEnded(i)), ctr=myContrib();
    const bij=ctr!=null?inc*ctr/100:0;                                   // vaste bijdrage aan de gezamenlijke rekening
    const ownE=act.filter(i=>!i.joint).reduce((s,i)=>s+monthly(i),0);
    const persJ=act.filter(i=>i.joint&&!viaJointAcc(i)).reduce((s,i)=>s+myAmt(i,monthly(i)),0);
    const mine=ctr!=null?bij+ownE+persJ:act.reduce((s,i)=>s+myAmt(i,monthly(i)),0), free=inc-mine, pct=mine/inc*100;
    const how=ctr!=null?'Je bijdrage aan de gezamenlijke rekening is <b class="num">'+fmt(bij)+'</b> ('+pctFmt(ctr)+'% van je inkomen), je eigen lasten zijn <b class="num">'+fmt(ownE)+'</b>'+
        (persJ>=0.005?' en jouw deel van gezamenlijke lasten die één van jullie zelf betaalt is <b class="num">'+fmt(persJ)+'</b>':'')+'.'
      :'Gezamenlijke lasten tellen voor jouw deel mee.';
    hIncome='<div class="card ov-income"><h3>Inkomen en wat overblijft <span class="note">per maand</span></h3>'+
      '<div class="tiles"><div><span class="lbl">Netto inkomen</span><span class="num">'+fmt(inc)+'</span></div>'+
      '<div><span class="lbl">Jouw vaste lasten</span><span class="num">'+fmt(mine)+'</span></div>'+
      '<div><span class="lbl">Vrij te besteden</span><span class="num"'+(free<0?' style="color:var(--bad)"':'')+'>'+fmt(free)+'</span></div></div>'+
      '<div class="income-bar" role="img" aria-label="'+Math.round(pct)+'% van je inkomen gaat naar vaste lasten"><i class="lasten" style="width:'+Math.min(100,pct).toFixed(1)+'%"></i>'+(free>0?'<i class="vrij" style="flex:1"></i>':'')+'</div>'+
      '<div class="note">'+Math.round(pct)+'% van je inkomen gaat naar vaste lasten'+(free<0?'; dat is meer dan je inkomen.':'.')+' '+how+'</div></div>';
  }
  /* gezamenlijke rekening */
  let hInleg='';
  const js=state.samen.items.filter(i=>!isEnded(i)&&i.payer!=='p1'&&i.payer!=='p2').map(i=>({...i,joint:true,amount:curAmount(i)}));
  const viaPerson=state.samen.items.filter(i=>!isEnded(i)&&(i.payer==='p1'||i.payer==='p2')).length;
  if(js.length&&ui.filter!=='eigen'){
    const tot=js.reduce((s,i)=>s+monthly(i),0), a=js.reduce((s,i)=>s+monthly(i)*p1pct(i)/100,0);
    const tag=p=>esc(nameOf(p))+(p===me()?' (jij)':'');
    const ctr=myContrib();
    if(ctr==null){
    hInleg='<div class="card ov-inleg"><h3>Gezamenlijke rekening</h3>'+
      '<div class="note">Gezamenlijke lasten gemiddeld <b class="num">'+fmt(tot)+'</b> per maand. Dit maakt ieder maandelijks over:</div>'+
      '<div class="inleg"><div><span class="lbl">'+tag('p1')+'</span><span class="num">'+fmt(a)+'</span></div><div><span class="lbl">'+tag('p2')+'</span><span class="num">'+fmt(tot-a)+'</span></div></div>';
    } else {
      /* vaste bijdrage: ieder ctr% van het netto inkomen (sinds 2.26.0); van de ander bekend als die het inkomen heeft ingevuld */
      const incOf=p=>p===me()?(myIncome()||sharedInc(p)):sharedInc(p);   // je eigen inkomen staat ook in het gezamenlijke bestand (sinds 2.28.0)
      const isEst=p=>!(incOf(p)>0)&&estOf(p)>0;
      const amt=p=>incOf(p)>0?incOf(p)*ctr/100:(estOf(p)||null), b1=amt('p1'), b2=amt('p2');
      const cell=(p,v)=>'<div><span class="lbl">'+tag(p)+(isEst(p)?' · ingevuld':'')+'</span><span class="num">'+(v!=null?fmt(v):'onbekend')+'</span></div>';
      const notes=[];
      if(b1!=null&&b2!=null){
        const d=b1+b2-tot;
        notes.push('Samen <b class="num">'+fmt(b1+b2)+'</b> per maand voor <b class="num">'+fmt(tot)+'</b> aan gezamenlijke lasten. '+
          (d>-0.005?'Er blijft <b class="num">'+fmt(d)+'</b> per maand over op de rekening.':'<span class="inleg-tekort">Dat is <b class="num">'+fmt(-d)+'</b> per maand te weinig.</span>'));
      } else notes.push('Gezamenlijke lasten gemiddeld <b class="num">'+fmt(tot)+'</b> per maand.');
      if(incOf(me())<=0&&!isEst(me())) notes.push('Vul je inkomen in onder Instellingen → Huishouden om je bijdrage te zien.');
      const on=esc(nameOf(other()));
      if(isEst(other())) notes.push('Het bedrag van '+on+' is ingevuld onder Verdeling. Vult '+on+' het inkomen in, dan rekent de app met '+pctFmt(ctr)+'% daarvan.');
      else if(incOf(other())<=0) notes.push('Het bedrag van '+on+' zie je zodra '+on+' het inkomen invult onder Inkomen. Je kunt ook zelf een bedrag invullen onder Verdeling.');
      hInleg='<div class="card ov-inleg"><h3>Gezamenlijke rekening <span class="note">ieder '+pctFmt(ctr)+'% van het inkomen</span></h3>'+
        '<div class="note">Dit maakt ieder maandelijks over:</div>'+
        '<div class="inleg">'+cell('p1',b1)+cell('p2',b2)+'</div>'+
        notes.map(n=>'<div class="note">'+n+'</div>').join('');
    }
    hInleg+=
      '<div class="note">Kwartaal-, halfjaar- en jaarbedragen zijn gespreid, zodat er genoeg op de rekening staat als ze worden afgeschreven.'+
      (viaPerson?' '+viaPerson+(viaPerson===1?' last betaalt':' lasten betaalt')+' één van jullie zelf; die lopen via Verrekenen.':'')+'</div></div>';
  }
  /* verrekenen tussen jullie */
  let hSettle='';
  const ss=settleState();
  if(ui.filter!=='eigen'&&(viaPerson||ss.ev.length)){
    const debtor=ss.net>0?'p2':'p1', cred=debtor==='p1'?'p2':'p1', amt=Math.abs(ss.net);
    const who=p=>p===me()?'jij':esc(nameOf(p)), Who=p=>p===me()?'Jij':esc(nameOf(p));
    const line=amt<0.005?'Jullie staan quitte.':(debtor===me()?'Jij betaalt '+esc(nameOf(cred)):Who(debtor)+' betaalt '+(cred===me()?'jou':esc(nameOf(cred))))+' <span class="num">'+fmt(amt)+'</span>';
    hSettle='<div class="card ov-settle"><h3>Verrekenen</h3><div class="settle-big">'+line+'</div>'+
      (amt>=0.005?'<div class="btns"><button class="btn" id="settleBtn" data-a="'+amt+'" data-from="'+debtor+'" data-to="'+cred+'">Markeer als verrekend</button></div>':'')+
      (ss.ev.length?'<ul class="evlist">'+ss.ev.slice(0,6).map(x=>x.kind==='pay'
        ?'<li><span>'+esc(x.name)+' · '+MONTHS[+x.k.slice(5)-1]+', betaald door '+(x.by===me()?'jou':esc(nameOf(x.by)))+'</span><span class="num">'+fmt(x.share)+'</span></li>'
        :'<li><span>Verrekend: '+who(x.from)+' → '+who(x.to)+' <button class="linkbtn" data-unsettle="'+esc(x.id)+'">Ongedaan maken</button></span><span class="num">'+fmt(x.a)+'</span></li>').join('')+'</ul>':'')+
      '<div class="note">Bedragen naast een betaling zijn het deel van de ander. Kies bij een gezamenlijke last wie hem betaalt.</div></div>';
  }
  /* per categorie */
  /* per categorie: rekent zoals het kostenblok (volledig bij Alles en Gezamenlijk, jouw deel bij Eigen) */
  const catAmt=i=>full?monthly(i):myAmt(i,monthly(i));
  const rows=cats().map(c=>({c,sum:active.filter(i=>cat(i.cat).id===c.id).reduce((s,i)=>s+catAmt(i),0)})).filter(r=>r.sum>0).sort((a,b)=>b.sum-a.sum);
  const catTotal=rows.reduce((s,r)=>s+r.sum,0)||1, max=rows.length?rows[0].sum:1;
  hi+='<div class="card ov-cats"><h3>Per categorie <span class="note">'+{alle:'totaal per maand',samen:'gezamenlijk per maand',eigen:'jouw kosten per maand'}[ui.filter]+'</span></h3>'+
    rows.map(r=>'<div class="cat-row"><span><span class="dot" style="background:var('+r.c.c+')"></span>'+esc(r.c.name)+'</span><span class="num">'+fmt(r.sum)+' <span class="note">('+Math.round(r.sum/catTotal*100)+'%)</span></span><div class="bar"><b style="width:'+(r.sum/max*100)+'%;background:var('+r.c.c+')"></b></div></div>').join('')+'</div>';
  /* contracten die aandacht vragen */
  const alerts=items.map(i=>({i,s:contractStatus(i)})).filter(x=>x.s&&(x.s.level==='warn'||x.s.level==='info'));
  const hAlert=alerts.length?'<div class="card ov-alert"><h3>Contracten <span class="note">'+alerts.length+(alerts.length===1?' vraagt':' vragen')+' aandacht</span></h3><ul class="alerts">'+
    alerts.map(x=>'<li class="'+x.s.level+'"><button class="info" data-edit="'+esc(x.i.id)+'"><span class="name">'+esc(x.i.name)+'</span><span class="note">'+esc(x.s.text)+'</span></button></li>').join('')+'</ul></div>':'';
  const support=hInleg+hSettle;
  el.innerHTML='<div class="ov"><div class="ov-left">'+hAlert+hPay+hMonth+'</div>'+hNext+
    (support?'<div class="ov-support">'+support+'</div>':'')+'</div>';
  if(!ins.contains(document.activeElement)) ins.innerHTML='<div class="ins">'+hIncome+hi+'</div>';
}

let installEvt=null;
function renderInstall(){
  $('ov-install').innerHTML=installEvt?'<div class="panel" id="installPanel"><h4>Op je startscherm</h4><div class="note">Installeer Vaste Lasten als app, dan werkt hij ook offline.</div><div class="btns"><button class="btn primary" id="installBtn">Installeren</button></div></div>':'';
}
function renderDevicePanel(){
  const el=$('devicePanel'); if(el.contains(document.activeElement)) return;
  const m=meta();
  el.innerHTML='<h4>Dit apparaat</h4>'+(cfg
    ?'<div class="ok-line">Dit apparaat hoort bij <b>'+esc(nameOf(cfg.me))+'</b>.</div><div class="note">Dat ligt vast sinds het koppelen. Wil je het wijzigen, ontkoppel dan hieronder en koppel opnieuw.</div>'
    :'<div class="field"><label for="d-me">Van wie is dit apparaat?</label><select id="d-me"><option value="p1"'+(me()==='p1'?' selected':'')+'>'+esc(m.p1)+'</option><option value="p2"'+(me()==='p2'?' selected':'')+'>'+esc(m.p2)+'</option></select></div>'+
     '<div class="note">Bepaalt wat de app als jouw deel toont.</div>');
}

function renderAbout(){
  const el=$('aboutPanel'), key=APP_VERSION+'|'+(newVersion||'');
  if(!el||el.dataset.v===key) return;
  const wasOpen=!!el.querySelector('details[open]');
  el.dataset.v=key;
  el.innerHTML='<h4>Versie '+esc(APP_VERSION)+'</h4>'+
    (newVersion?'<div class="update-line"><span>Versie <b class="num">'+esc(newVersion)+'</b> staat klaar.</span><button class="btn primary" data-update>Nu bijwerken</button></div>'
      :(CHANGELOG[0]?'<div class="note">Bijgewerkt op '+esc(CHANGELOG[0].date)+'.</div>':''))+
    '<details><summary>Wat is er veranderd</summary><div class="log">'+
    CHANGELOG.map(r=>'<div><div class="log-h"><b class="num">'+esc(r.version)+'</b><span class="note">'+esc(r.date)+'</span></div><ul>'+r.items.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>').join('')+
    '</div></details>'+
    (WISHLIST.length?'<details class="wish"><summary>Op de wishlist ('+WISHLIST.length+')</summary><ul class="log wl">'+
      WISHLIST.map(w=>'<li><b>#'+esc(w.nr)+' '+esc(w.title)+'</b> <span class="note">'+esc(w.size)+'</span><div class="note">'+esc(w.text)+'</div></li>').join('')+'</ul></details>':'');
  if(wasOpen) el.querySelector('details').open=true;
}

/* ---------- versielabel en updates ---------- */
let newVersion=null, lastCheck=0, updating=false;
function cmpVer(a,b){
  a=String(a).split('.').map(Number); b=String(b).split('.').map(Number);
  for(let i=0;i<3;i++){const d=(a[i]||0)-(b[i]||0); if(d) return d;}
  return 0;
}
function renderVer(){
  const b=$('verBtn');
  if(newVersion){
    b.dataset.update='1';
    b.innerHTML='<span aria-hidden="true">↑</span> Update<span class="ver-long"> beschikbaar</span>';
    b.title='Versie '+newVersion+' staat klaar. Tik om bij te werken.';
    b.setAttribute('aria-label','Versie '+newVersion+' staat klaar, tik om bij te werken');
  }else{
    delete b.dataset.update;
    b.textContent='v'+APP_VERSION;
    b.title='Versie '+APP_VERSION+'. Tik om te zien wat er veranderde.';
    b.setAttribute('aria-label','Versie '+APP_VERSION+', bekijk wat er veranderde');
  }
  renderAbout();
}
async function checkUpdate(force){
  if(!IS_PWA||!navigator.onLine) return;
  if(!force&&Date.now()-lastCheck<5*60*1000) return;
  lastCheck=Date.now();
  try{
    // de tijd in de url zorgt dat ook een oudere service worker het bestand niet uit de cache haalt
    const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});
    if(!r.ok) return;
    const j=await r.json();
    const v=j&&typeof j.version==='string'&&cmpVer(j.version,APP_VERSION)>0?j.version:null;
    if(v!==newVersion){newVersion=v; renderVer();}
  }catch(e){}
}
async function applyUpdate(){
  if(updating) return; updating=true;
  const b=$('verBtn'); b.disabled=true; b.textContent='Bijwerken…';
  if(timer&&cfg&&hasKeys()){clearTimeout(timer); try{await sync();}catch(e){}}   // openstaande wijzigingen eerst wegschrijven
  try{const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration(); if(reg) await reg.update();}catch(e){}
  location.reload();
}
function showVersionInfo(){
  showTab('instellingen'); openGroup('over');
  const d=$('aboutPanel').querySelector('details'); if(d) d.open=true;
  $('aboutPanel').scrollIntoView({behavior:'smooth',block:'start'});
}

function renderSplitPanel(){
  const m=meta();
  $('splitPanel').innerHTML='<h4>Verdeling gezamenlijke lasten</h4>'+
    '<div class="two"><div class="field"><label for="m-p1">Naam persoon 1</label><input id="m-p1" value="'+esc(m.p1)+'" autocomplete="off"></div>'+
    '<div class="field"><label for="m-p2">Naam persoon 2</label><input id="m-p2" value="'+esc(m.p2)+'" autocomplete="off"></div></div>'+
    '<div class="field split-choice"><span class="flabel">Standaardverdeling</span>'+
      '<label class="check-line"><input type="radio" name="m-mode" value="vast"'+(m.byIncome?'':' checked')+'> <span>Vast percentage</span></label>'+
      '<label class="check-line"><input type="radio" name="m-mode" value="inkomen"'+(m.byIncome?' checked':'')+'> <span>Naar inkomen'+
        (byIncomeReady()?': '+esc(m.p1)+' '+effSplit()+'%, '+esc(m.p2)+' '+(100-effSplit())+'%':'')+'</span></label></div>'+
    '<div class="two bottom"><div class="field"><label for="m-split">Deel persoon 1 bij een vast percentage (%)</label><input id="m-split" type="number" min="0" max="100" inputmode="numeric" value="'+m.split+'"></div>'+
      '<div class="field"><label for="m-ctr">Ieder maakt over naar de gezamenlijke rekening (% van netto inkomen)</label><input id="m-ctr" inputmode="decimal" placeholder="bijv. 75" autocomplete="off" value="'+(myContrib()!=null?pctFmt(myContrib()):'')+'"></div></div>'+
    (byContribReady()?'<div class="note"><b>Volgt jullie bijdragen:</b> '+esc(m.p1)+' '+effSplit()+'%, '+esc(m.p2)+' '+(100-effSplit())+'%. Omdat ieder '+pctFmt(okPct(m.contrib))+'% overmaakt, rekent de app het aandeel zelf uit op basis van wat ieder overmaakt. Verandert een bedrag, dan verandert het aandeel mee. De keuze hierboven geldt pas weer als een bedrag ontbreekt.</div>'
      :okPct(m.contrib)!=null?'<div class="note"><b>Nog niet naar bijdrage.</b> De app rekent het aandeel uit zodra van '+['p1','p2'].filter(p=>!sharedBij(p)).map(p=>esc(nameOf(p))).join(' en ')+' een bedrag bekend is: een inkomen onder Inkomen, of een ingevuld bedrag hieronder.</div>':'')+
    (m.byIncome&&!byIncomeReady()&&!byContribReady()?'<div class="note"><b>Nog niet actief.</b> Verdelen naar inkomen werkt zodra '+[['p1',m.p1],['p2',m.p2]].filter(x=>!sharedInc(x[0])).map(x=>esc(x[1])).join(' en ')+' het inkomen invult onder Inkomen. Tot die tijd geldt het vaste percentage.</div>':'')+
    '<div class="note">Persoon 2 betaalt de rest. Bij een last kun je van de standaard afwijken. Namen en verdeling worden gedeeld met je partner.</div>'+
    '<div class="two bottom"><div class="field"><label for="m-est">Bedrag dat '+esc(nameOf(other()))+' overmaakt per maand (€)</label><input id="m-est" inputmode="decimal" placeholder="0,00" autocomplete="off" value="'+(estOf(other())?estOf(other()).toFixed(2).replace('.',','):'')+'"></div><div></div></div>'+
    '<div class="note">Maken jullie elk een vast deel van je netto inkomen over naar de gezamenlijke rekening, vul dan dat percentage in. Het Overzicht laat zien wat ieder overmaakt en of dat genoeg is voor de gezamenlijke lasten, en Inzicht rekent je vaste lasten als die bijdrage plus je eigen lasten. Leeg laten kan ook. Heeft '+esc(nameOf(other()))+' nog geen inkomen ingevuld, vul dan zelf een bedrag in om mee te rekenen.</div>'+
    '<div class="err" id="m-err"></div><div class="btns"><button class="btn" id="m-save">Verdeling opslaan</button></div>';
}
/* ---------- inkomen (privé, met optie om te delen voor de verdeling) ---------- */
function renderIncomePanel(){
  const el=$('incomePanel'); if(el.contains(document.activeElement)) return;
  const inc=myIncome(), partner=esc(nameOf(other()));
  el.innerHTML='<h4>Inkomen</h4>'+
    '<div class="two"><div class="field"><label for="i-inc">Jouw netto inkomen per maand (€)</label><input id="i-inc" inputmode="decimal" placeholder="0,00" autocomplete="off" value="'+(inc?inc.toFixed(2).replace('.',','):'')+'"></div><div></div></div>'+
    '<div class="note">'+partner+' ziet je inkomen ook; voor de buitenwereld staat het versleuteld. Inzicht laat zien welk deel naar vaste lasten gaat en wat er overblijft, en met een afgesproken percentage onder Verdeling rekent de app jullie bijdragen en aandeel uit.</div>'+
    '<div class="err" id="i-err"></div><div class="btns"><button class="btn" id="i-save">Inkomen opslaan</button></div>';
}
/* ---------- loondag (privé) ---------- */
function renderPayPanel(){
  const el=$('payPanel'); if(el.contains(document.activeElement)) return;
  const day=myPayday(), P=payPeriod();
  el.innerHTML='<h4>Loondag</h4>'+
    '<div class="two"><div class="field"><label for="p-day">Dag waarop je loon binnenkomt</label><input id="p-day" inputmode="numeric" placeholder="bijv. 25" maxlength="2" autocomplete="off" value="'+(day||'')+'"></div><div></div></div>'+
    '<div class="note">Valt die dag in het weekend of op een feestdag, dan rekent de app met de werkdag ervoor. '+
      (P?'Je volgende loon: <b>'+esc(payTxt(P.next,true))+'</b>.':'Het Overzicht laat dan zien wat er tot je loon nog van je eigen rekening afgaat.')+
      ' Alleen voor jou zichtbaar.</div>'+
    '<div class="err" id="p-err"></div><div class="btns"><button class="btn" id="p-save">Loondag opslaan</button></div>';
}
function savePayday(){
  const v=$('p-day').value.trim(), n=v===''?0:Number(v);
  if(v!==''&&!(Number.isInteger(n)&&n>=1&&n<=31)){$('p-err').textContent='Vul een dag in van 1 tot en met 31, bijvoorbeeld 25.';return;}
  state.eigen.prof={...(state.eigen.prof||{}),payday:n||null,u:Date.now()};
  $('p-err').textContent=''; document.activeElement&&document.activeElement.blur&&document.activeElement.blur();
  save(); render(); renderPayPanel(); toast(n?'Loondag opgeslagen':'Loondag verwijderd');
}
function saveIncome(){
  const v=$('i-inc').value.trim(), a=v===''?0:parseAmount(v);
  if(v!==''&&!(a>=0)){$('i-err').textContent='Vul een bedrag in, bijvoorbeeld 3.250,00.';return;}
  const t=Date.now();
  state.eigen.prof={...(state.eigen.prof||{}),income:a||null,u:t};
  state.samen.inc=state.samen.inc||{};
  state.samen.inc[me()]={a:a||null,u:t};
  $('i-err').textContent=''; document.activeElement&&document.activeElement.blur&&document.activeElement.blur();
  save(); render(); renderIncomePanel(); renderSplitPanel(); toast('Inkomen opgeslagen');
}

/* ---------- categorieën beheren ---------- */
let catOpen=null, catDelArmed=null;
function renderCatPanel(){
  const el=$('catPanel'); if(el.contains(document.activeElement)&&/^(INPUT)$/.test(document.activeElement.tagName)&&document.activeElement.type!=='radio') return;
  const use={}; all().forEach(i=>{const id=cat(i.cat).id; use[id]=(use[id]||0)+1;});
  el.innerHTML='<h4>Categorieën</h4><div class="note">Gedeeld met je partner. Tik op een categorie om de naam of kleur te wijzigen.</div><div class="catlist">'+
    cats().map(c=>'<details class="catrow" data-cat="'+esc(c.id)+'"'+(catOpen===c.id?' open':'')+'><summary><span class="dot" style="background:var('+c.c+')"></span><span class="cn">'+esc(c.name)+'</span><span class="note">'+(use[c.id]||0)+(use[c.id]===1?' last':' lasten')+'</span></summary>'+
      '<div class="catedit"><div class="field"><label for="cn-'+esc(c.id)+'">Naam</label><input id="cn-'+esc(c.id)+'" value="'+esc(c.name)+'" maxlength="30" autocomplete="off"></div>'+
      '<div class="field"><span class="flabel">Kleur</span><div class="swatches" role="radiogroup" aria-label="Kleur">'+
        PALETTE.map(([p,n])=>'<label class="swatch" title="'+n+'"><input type="radio" name="cc-'+esc(c.id)+'" value="'+p+'"'+(c.c==='--'+p?' checked':'')+'><span style="background:var(--'+p+')"></span><span class="sr">'+n+'</span></label>').join('')+'</div></div>'+
      '<div class="btns"><button class="btn primary small" data-catsave="'+esc(c.id)+'">Opslaan</button>'+(c.id!=='overig'?'<button class="btn danger small" data-catdel="'+esc(c.id)+'">Verwijderen</button>':'')+'</div>'+
      '<div class="err" id="ce-'+esc(c.id)+'"></div></div></details>').join('')+'</div>'+
    '<div class="catnew"><input id="cat-new" placeholder="Nieuwe categorie, bijv. Kinderopvang" maxlength="30" aria-label="Naam nieuwe categorie" autocomplete="off"><button class="btn" id="cat-add">Toevoegen</button></div><div class="err" id="cat-err"></div>';
}
/* kleur kiezen vanaf het bolletje in Lasten (2.22.0) */
let catPickOpen=null;
const swatchesHtml=(c,name)=>'<div class="swatches" role="radiogroup" aria-label="Kleur">'+
  PALETTE.map(([p,n])=>'<label class="swatch" title="'+n+'"><input type="radio" name="'+name+'" value="'+p+'"'+(c.c==='--'+p?' checked':'')+'><span style="background:var(--'+p+')"></span><span class="sr">'+n+'</span></label>').join('')+'</div>';
const catPickHtml=c=>'<div class="catpick" id="catPick" role="group" aria-label="Kleur voor '+esc(c.name)+'" data-cat="'+esc(c.id)+'">'+swatchesHtml(c,'catpick')+
  '<p class="note">Gedeeld met je partner. Naam wijzigen of een categorie toevoegen doe je bij Instellingen → Huishouden.</p></div>';
function closeCatPick(){ if(catPickOpen){catPickOpen=null; renderLasten(shown());} }
function setCat(id,patch){
  const over=state.samen.cats=state.samen.cats||{};
  over[id]={...(over[id]||{id}),...patch,id,u:Date.now()};
  _cats=null; save(); render(); renderCatPanel();
}
function catAction(e){
  const sv=e.target.closest('[data-catsave]'), dl=e.target.closest('[data-catdel]');
  if(sv){
    const id=sv.dataset.catsave, name=$('cn-'+id).value.trim(), col=(document.querySelector('input[name="cc-'+id+'"]:checked')||{}).value;
    if(!name){$('ce-'+id).textContent='Vul een naam in.';return true;}
    if(cats().some(c=>c.id!==id&&fold(c.name)===fold(name))){$('ce-'+id).textContent='Er is al een categorie met deze naam.';return true;}
    catOpen=null; setCat(id,{name,c:col||'c9',del:false}); toast('Categorie opgeslagen'); return true;
  }
  if(dl){
    const id=dl.dataset.catdel, n=all().filter(i=>cat(i.cat).id===id).length;
    if(catDelArmed!==id){catDelArmed=id; dl.classList.add('armed'); dl.textContent=n?'Zeker weten? '+n+(n===1?' last gaat':' lasten gaan')+' naar Overig':'Zeker weten? Tik nogmaals'; return true;}
    catDelArmed=null; catOpen=null; setCat(id,{del:true}); toast('Categorie verwijderd'); return true;
  }
  if(e.target.id==='cat-add'){
    const name=$('cat-new').value.trim();
    if(!name){$('cat-err').textContent='Vul een naam in voor de nieuwe categorie.';return true;}
    if(cats().some(c=>fold(c.name)===fold(name))){$('cat-err').textContent='Er is al een categorie met deze naam.';return true;}
    const used=new Set(cats().map(c=>c.c.slice(2))), free=PALETTE.map(p=>p[0]).find(p=>p!=='c9'&&!used.has(p))||'c9';
    setCat('k'+uid(),{name,c:free,ord:Date.now()}); toast(name+' toegevoegd'); return true;
  }
  return false;
}
function saveSplit(){
  const p1=$('m-p1').value.trim(), p2=$('m-p2').value.trim(), sp=$('m-split').value.trim();
  if(!p1||!p2){$('m-err').textContent='Vul voor beide personen een naam in.';return;}
  if(sp===''||!(+sp>=0&&+sp<=100)){$('m-err').textContent='Kies een percentage tussen 0 en 100.';return;}
  const cv=$('m-ctr').value.trim().replace('%','').trim(), c=cv===''?null:Number(cv.replace(',','.'));
  if(cv!==''&&!(c>=0&&c<=100)){$('m-err').textContent='Vul bij de gezamenlijke rekening een percentage in van 0 tot en met 100, bijvoorbeeld 75.';return;}
  const ev=$('m-est').value.trim(), ea=ev===''?0:parseAmount(ev);
  if(ev!==''&&!(ea>=0)){$('m-err').textContent='Vul bij het bedrag van '+nameOf(other())+' een bedrag in, bijvoorbeeld 2.100,00.';return;}
  const mode=(document.querySelector('input[name="m-mode"]:checked')||{}).value;
  state.samen.meta={...meta(),p1,p2,split:clampPct(sp),byIncome:mode==='inkomen',contrib:c,est:{...(meta().est||{}),[other()]:ea||null},u:Date.now()};
  if(state.eigen.prof&&state.eigen.prof.contrib!=null) state.eigen.prof={...state.eigen.prof,contrib:null,u:Date.now()};   // privé-waarde van 2.25.0 is nu gedeeld
  $('m-err').textContent='';
  document.activeElement&&document.activeElement.blur&&document.activeElement.blur();
  save(); render(); renderSplitPanel(); toast('Verdeling opgeslagen');
}

/* ================= SYNC ================= */
/* PBKDF2-iteraties (2.29.0): nieuwe wachtwoorden en nieuwe bestanden 600.000 (OWASP, zoals de andere apps).
   Elk bestand bewaart zijn eigen aantal in kdf.iter; bestanden van vóór 2.29.0 gebruiken 310.000 tot je het wachtwoord wijzigt. */
const ITER=600000, ITER_OLD=310000;
const iterOf=env=>(env&&env.kdf&&env.kdf.iter)||ITER_OLD;
const cfgIter=(c,st)=>(c&&c.iter&&c.iter[st])||ITER_OLD;
const te=new TextEncoder(), td=new TextDecoder();
const fileOf=(st,c)=>st==='samen'?'samen.json':'eigen-'+(c||cfg).me+'.json';
let keys={samen:null,eigen:null};
let syncing=false, again=false, timer=null, lastSync=null, syncError='';
function saveCfg(){try{if(!cfg){localStorage.removeItem(CFGKEY);return;} const {token,...safe}=cfg; localStorage.setItem(CFGKEY,JSON.stringify(safe));}catch(e){}}

function idb(mode,fn){return new Promise((res,rej)=>{
  try{const r=indexedDB.open('vaste-lasten',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('kv');
    r.onerror=()=>rej(r.error);
    r.onsuccess=()=>{const tx=r.result.transaction('kv',mode),st=tx.objectStore('kv'),q=fn(st);
      tx.oncomplete=()=>res(q&&q.result);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error||new Error('Opslagtransactie afgebroken.'));};
  }catch(e){rej(e);}});}
const keyGet=n=>idb('readonly',s=>s.get(n)).catch(()=>null);
const keySet=(n,k)=>idb('readwrite',s=>s.put(k,n)).catch(()=>null);
const keyDel=n=>idb('readwrite',s=>s.delete(n)).catch(()=>null);
const keyClear=()=>idb('readwrite',s=>s.clear()).catch(()=>null);
const KEYN={samen:'kSamen',eigen:'kEigen'};
/* na een wachtwoordwijziging blijft de oude sleutel bewaard onder 'k:<salt>', zodat oudere versies uit de geschiedenis nog terug te zetten zijn (2.24.0) */
const oldKeyName=salt=>'k:'+salt;

function b64(bytes){let s='';const c=0x8000;for(let i=0;i<bytes.length;i+=c)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+c));return btoa(s);}
function unb64(str){const s=atob(str.replace(/\s/g,''));const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b;}
const newSalt=()=>b64(crypto.getRandomValues(new Uint8Array(16)));
async function deriveKey(pass,saltB64,iter){
  const base=await crypto.subtle.importKey('raw',te.encode(pass),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt:unb64(saltB64),iterations:iter||ITER_OLD,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function seal(obj,key,saltB64,iter){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,te.encode(JSON.stringify(obj))));
  return {app:'vaste-lasten',v:2,kdf:{name:'PBKDF2',hash:'SHA-256',iter:iter||ITER_OLD,salt:saltB64},alg:'AES-GCM',iv:b64(iv),ct:b64(ct)};
}
async function openEnv(env,key){
  const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(env.iv)},key,unb64(env.ct));
  return migStore(JSON.parse(td.decode(pt)))||EMPTY();
}

class SyncError extends Error{}
async function tokenFor(c){
  const stored=await keyGet('githubToken'), key=await keyGet('githubTokenKey');
  let token=null;
  if(stored&&key){
    try{const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(stored.iv)},key,unb64(stored.ct));token=td.decode(raw);}
    catch(e){throw new SyncError('De lokaal beveiligde GitHub-token kan niet worden geopend. Koppel opnieuw met je token.');}
  }else token=c&&c.token||null; // alleen voor migratie van oudere koppelingen
  if(!token) throw new SyncError('De GitHub-token ontbreekt op dit apparaat. Vul hem opnieuw in bij het koppelen.');
  return token;
}
async function storeToken(c){
  const stored=await keyGet('githubToken'), key=await keyGet('githubTokenKey');
  let token=null;
  if(stored&&key){
    token=await tokenFor(c);
  }else token=c&&c.token||null;
  if(!token) throw new SyncError('De GitHub-token ontbreekt op dit apparaat. Vul hem opnieuw in bij het koppelen.');
  if(!stored||!key){
    const k=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,te.encode(token));
    await idb('readwrite',s=>s.put(k,'githubTokenKey'));
    await idb('readwrite',s=>s.put({iv:b64(iv),ct:b64(new Uint8Array(ct))},'githubToken'));
  }
  if(c&&c.token) delete c.token;
  saveCfg();
  return token;
}
async function gh(method,path,body,c){
  let r;
  const token=await tokenFor(c);
  try{r=await fetch('https://api.github.com'+path,{method,cache:'no-store',headers:{'Authorization':'Bearer '+token,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});}
  catch(e){throw new SyncError(navigator.onLine?'GitHub is niet bereikbaar. Probeer het later opnieuw.':'offline');}
  if(r.status===401) throw new SyncError('De token is ongeldig of verlopen. Maak een nieuwe token aan en koppel opnieuw.');
  return r;
}
const cpath=(c,file)=>'/repos/'+encodeURIComponent(c.owner)+'/'+encodeURIComponent(c.repo)+'/contents/'+file;

async function readRemote(c,file,ref){
  const r=await gh('GET',cpath(c,file)+(ref?'?ref='+encodeURIComponent(ref):''),null,c);
  if(r.status===404) return {env:null,sha:undefined};
  if(r.status===403) throw new SyncError('De token heeft geen toegang tot deze repository. Controleer of hij leesrechten heeft op Contents.');
  if(!r.ok) throw new SyncError('GitHub gaf een foutmelding ('+r.status+').');
  const j=await r.json();
  let env; try{env=JSON.parse(atob(j.content.replace(/\s/g,'')));}catch(e){throw new SyncError('Het bestand '+file+' in de repository is beschadigd of niet door deze app gemaakt.');}
  if(!env||!env.kdf||!env.kdf.salt||!env.iv||!env.ct) throw new SyncError('Het bestand '+file+' in de repository is niet door deze app gemaakt.');
  return {env,sha:j.sha};
}
const corePathRoot=()=>coreProfile?.workspaceId&&coreProfile.workspaceId!=='default'?`workspaces/${coreProfile.workspaceId}/pwa-core-v1`:'pwa-core-v1';
const corePathFor=st=>st==='samen'?`${corePathRoot()}/samen.json`:`${corePathRoot()}/eigen-${cfg.me}.json`;
async function readCoreRemote(c,file,ref){
  const r=await gh('GET',cpath(c,file)+(ref?'?ref='+encodeURIComponent(ref):''),null,c);
  if(r.status===404) return {env:null,sha:undefined};
  if(r.status===403) throw new SyncError('De token heeft geen toegang tot deze repository.');
  if(!r.ok) throw new SyncError('GitHub gaf een foutmelding ('+r.status+').');
  const j=await r.json();
  let content=j.content;
  if(j.encoding!=='base64'||!content){
    const blob=await gh('GET','/repos/'+encodeURIComponent(c.owner)+'/'+encodeURIComponent(c.repo)+'/git/blobs/'+j.sha,null,c);
    if(!blob.ok) throw new SyncError('De Core-back-up kon niet worden opgehaald.');
    const data=await blob.json(); content=data.content;
  }
  let env;
  try{
    const bytes=Uint8Array.from(atob(content.replace(/\s/g,'')),char=>char.charCodeAt(0));
    env=JSON.parse(new TextDecoder().decode(bytes));
  }catch(e){throw new SyncError('De Core-back-up is beschadigd.');}
  if(!env||env.format!=='pwa-vault'||!env.kdf||!env.payload||!env.wrappedKey) throw new SyncError('Dit is geen geldig PWA-Core-kluisbestand.');
  return {env,sha:j.sha};
}
async function writeRemote(obj,sha,c,file,key,salt,iter){
  const env=await seal(obj,key,salt,iter);
  const r=await gh('PUT',cpath(c,file),{message:'Vaste lasten bijgewerkt',content:btoa(JSON.stringify(env)),...(sha?{sha}:{})},c);
  if(r.status===409||r.status===422) return null; // iemand anders was net eerder: opnieuw samenvoegen
  if(r.status===403||r.status===404) throw new SyncError('De token mag niet schrijven in deze repository. Geef hem schrijfrechten op Contents.');
  if(!r.ok) throw new SyncError('Opslaan in GitHub mislukte ('+r.status+').');
  return (await r.json()).content.sha;
}

const PILL_SHORT={'Bijwerken nodig':'Bijwerken','Wacht op synchroniseren':'Sync…','Wachtwoord nodig':'Slot','Offline':'Offline','Gesynchroniseerd':'Sync','Synchroniseren…':'Sync…','Sync-fout':'Fout'};
function setPill(s,text,title){
  const p=$('syncPill'); if(!cfg){p.hidden=true;return;}
  p.hidden=false; p.dataset.s=s; p.title=text+(title?'. '+title:'');   // de stip in de ingeklapte zijbalk noemt zo ook de status (2.24.4)
  p.setAttribute('aria-label',text+(title?'. '+title:''));
  p.innerHTML='<span class="pill-long">'+esc(text)+'</span><span class="pill-short" aria-hidden="true">'+esc(PILL_SHORT[text]||text)+'</span>';
}
const hasKeys=()=>!!(keys.samen&&keys.eigen);
function pillIdle(){
  if(coreMode){
    if(!cfg) return setPill();
    if(!coreReady) return setPill('warn','Core vergrendeld','Ontgrendel beide Core-kluizen');
    if(syncError||corePersistError) return setPill('err','Sync-fout',syncError||corePersistError);
    if(!navigator.onLine||!coreConnected) return setPill('warn','Alleen lokaal','Wijzigingen zijn versleuteld opgeslagen; synchroniseer zodra je verbindt');
    if(timer) return setPill('busy','Wacht op synchroniseren','Je wijzigingen worden gebundeld');
    return setPill('ok','PWA-Core actief',lastSync?'Laatst: '+lastSync.toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'}):'');
  }
  if(!cfg) return setPill();
  if(!hasKeys()) return setPill('warn','Wachtwoord nodig','Tik om de synchronisatie te ontgrendelen');
  if(needVer) return setPill('warn','Bijwerken nodig','Werk de app bij; tot die tijd synchroniseert hij niet');
  if(!navigator.onLine) return setPill('warn','Offline','Wijzigingen worden gesynchroniseerd zodra je weer online bent');
  if(timer) return setPill('busy','Wacht op synchroniseren','Je wijzigingen gaan over enkele seconden naar GitHub, of meteen als je de app verlaat');
  setPill('ok','Gesynchroniseerd',lastSync?'Laatst: '+lastSync.toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'}):'');
}
/* wijzigingen worden gebundeld: de app wacht even na de laatste wijziging (minder commits in GitHub),
   en synchroniseert direct als je de app verlaat of naar een ander tabblad gaat (2.18.3) */
const SYNC_DELAY=10000;
function syncCoreWhenPossible(){
  if(!coreReady||!coreRuntime) return Promise.resolve();
  if(!navigator.onLine) return coreRuntime.flushLocal();
  return coreConnected?sync():connectCore();
}
function scheduleSync(){
  if(coreMode){
    if(!coreReady||!navigator.onLine){if(timer){clearTimeout(timer);timer=null;} pillIdle(); return;}
    clearTimeout(timer); timer=setTimeout(()=>{
      timer=null;
      syncCoreWhenPossible().catch(e=>{
        syncError=e.message||'Synchroniseren via PWA-Core is mislukt.';
        setPill('err','Sync-fout',syncError); renderSyncPanel();
      });
    },SYNC_DELAY);
    if(!syncing) pillIdle();
    return;
  }
  if(!cfg||!hasKeys()) return;
  clearTimeout(timer); timer=setTimeout(()=>{timer=null; sync();},SYNC_DELAY);
  if(!syncing) pillIdle();
}
function syncNow(){
  if(coreMode){
    if(timer){clearTimeout(timer);timer=null;}
    if(coreReady) syncCoreWhenPossible().catch(e=>{
      corePersistError=e.message||'Lokaal opslaan is mislukt.'; syncError=corePersistError; setPill('err','Opslagfout',corePersistError); renderSyncPanel();
    });
    return;
  }
  if(timer){clearTimeout(timer); timer=null; sync();}
}

async function syncStore(st){
  const file=fileOf(st);
  for(let attempt=0;attempt<4;attempt++){
    const {env,sha}=await readRemote(cfg,file);
    let remote=EMPTY();
    if(env){
      if(env.kdf.salt!==cfg.salt[st]){
        /* het wachtwoord is op een ander apparaat gewijzigd (2.24.0): vraag het nieuwe, je wijzigingen blijven hier staan */
        if(keys[st]) await keySet(oldKeyName(cfg.salt[st]),keys[st]);
        keys[st]=null; await keyDel(KEYN[st]);
        cfg.salt[st]=env.kdf.salt; cfg.iter={...(cfg.iter||{}),[st]:iterOf(env)}; cfg.pwNew={...(cfg.pwNew||{}),[st]:1}; saveCfg();
        throw new SyncError('pw');
      }
      try{remote=await openEnv(env,keys[st]);}catch(e){throw new SyncError('Ontsleutelen lukt niet. Ontkoppel en koppel opnieuw met het juiste wachtwoord.');}
      if(remote.minApp&&cmpVer(remote.minApp,APP_VERSION)>0){needVer=remote.minApp; showNeed(); throw new SyncError('need');}
    }
    const before=canonStore(state[st]);
    state[st]=merge(state[st],remote);
    if(canonStore(state[st])!==before){saveLocal(); render();}
    const up=withoutExamples(state[st]);
    if(env&&canonStore(up)===canonStore(remote)) return;
    if(await writeRemote(up,sha,cfg,file,keys[st],cfg.salt[st],cfgIter(cfg,st))) return;
  }
  throw new SyncError('GitHub heeft de wijziging na vier pogingen niet bevestigd. De gegevens zijn nog niet gesynchroniseerd. Probeer het later opnieuw.');
}
async function sync(){
  if(coreMode){
    if(!coreReady||!coreRuntime) return pillIdle();
    if(syncing){again=true;return;}
    if(!navigator.onLine||!coreConnected){
      try{await coreRuntime.flushLocal();}catch(e){corePersistError=e.message||'Lokaal opslaan is mislukt.';syncError=corePersistError;setPill('err','Opslagfout',corePersistError);renderSyncPanel();return;}
      return pillIdle();
    }
    syncing=true; setPill('busy','Synchroniseren…');
    try{
      const result=await coreRuntime.sync();
      state=result.state; coreConnected=true; await clearCoreStagingAfterSync(); corePersistError=''; lastSync=new Date(); syncError=''; pillIdle(); render(); renderSyncPanel();
    }catch(e){
      syncError=e.message||'Synchroniseren via PWA-Core is mislukt.';
      setPill('err','Sync-fout',syncError); renderSyncPanel();
    }finally{
      syncing=false;
      if(again){again=false;scheduleSync();}
    }
    return;
  }
  if(!cfg||!hasKeys()) return pillIdle();
  if(syncing){again=true;return;}
  if(!navigator.onLine) return pillIdle();
  syncing=true; setPill('busy','Synchroniseren…');
  try{
    for(const st of STORES) await syncStore(st);
    if(!needVer&&shareMyIncome()){saveLocal(); render(); scheduleSync();}
    if(needVer){needVer=null; showNeed();}
    lastSync=new Date(); syncError=''; pillIdle(); renderSyncPanel();
  }catch(e){
    if(e.message==='offline') pillIdle();
    else if(e.message==='need') setPill('warn','Bijwerken nodig','Werk de app bij; tot die tijd synchroniseert hij niet');
    else if(e.message==='pw'){syncError=''; pillIdle(); renderSyncPanel();}
    else{syncError=e.message; setPill('err','Sync-fout',e.message); renderSyncPanel();}
  }finally{
    syncing=false;
    if(again){again=false; scheduleSync();}
  }
}

/* ---------- koppelen ---------- */
let lk={step:1,c:null};

/* wachtwoordvelden krijgen een oogje; nieuwe wachtwoorden ook een sterktemeter (2.19.0) */
const METER=['n-s1','n-e1','w-e1','c-n1'];
const EYE='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="eye-off" d="M4 4l16 16"/></svg>';
function fieldHtml(id,label,attrs,val){
  const input='<input id="'+id+'" '+(attrs||'')+(val!=null?' value="'+esc(val)+'"':'')+'>';
  if(!/type="password"/.test(attrs||'')) return '<div class="field"><label for="'+id+'">'+label+'</label>'+input+'</div>';
  return '<div class="field"><label for="'+id+'">'+label+'</label><div class="pw">'+input+
    '<button type="button" class="pw-eye" data-eye="'+id+'" aria-label="Toon '+esc(label.toLowerCase())+'" aria-pressed="false">'+EYE+'</button></div>'+
    (METER.includes(id)?'<div class="pw-meter" id="pm-'+id+'" data-s="0" aria-live="polite"><span class="pm-bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="pm-t"></span></div>':'')+'</div>';
}
/* sterkte: een ruwe schatting in bits; veelgebruikte woorden, reeksen en herhalingen tellen minder */
const COMMON=['wachtwoord','password','welkom','geheim','qwerty','azerty','vastelasten','iloveyou','letmein','admin','12345','abcde','00000','11111'];
function pwBits(pw){
  if(!pw) return 0;
  let pool=0;
  if(/[a-z]/.test(pw)) pool+=26; if(/[A-Z]/.test(pw)) pool+=26; if(/[0-9]/.test(pw)) pool+=10; if(/[^a-zA-Z0-9]/.test(pw)) pool+=33;
  let bits=pw.length*Math.log2(Math.max(pool,2));
  if(new Set(pw.toLowerCase()).size<pw.length/2.5) bits*=0.6;
  const low=pw.toLowerCase().replace(/[^a-z0-9]/g,'');
  for(const w of COMMON) if(low.includes(w)) bits-=30;
  if(/(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf)/i.test(pw)) bits-=15;
  return Math.max(0,bits);
}
const pwLevel=pw=>pw.length<12?1:pwBits(pw)<60?1:pwBits(pw)<80?2:3;
const PW_TXT=['','Zwak','Redelijk','Sterk'];
function updateMeter(id){
  const m=$('pm-'+id), v=$(id).value; if(!m) return;
  m.dataset.s=v?pwLevel(v):0;
  m.querySelector('.pm-t').textContent=!v?'':v.length<12?'Zwak: nog '+(12-v.length)+' '+(12-v.length===1?'teken':'tekens')+' te kort':PW_TXT[pwLevel(v)];
}
const PW='type="password" autocomplete="new-password"';

/* instellingen: groepen in- en uitklappen; je keuze wordt onthouden */
function groupDefault(g){
  if(g==='sync') return !IS_PWA||!cfg||(coreMode?!coreReady:!hasKeys());
  return g==='huis';
}
function setGroups(){
  const st=ui.groups||{};
  document.querySelectorAll('#v-instellingen details.set-group').forEach(d=>{
    const g=d.dataset.g, must=g==='sync'&&IS_PWA&&cfg&&(coreMode?!coreReady:!hasKeys());   // ontgrendeling nodig: altijd open
    if(must) syncForced=true;
    autoOpen(d,must||(g in st?st[g]:groupDefault(g)));
  });
}
let syncForced=false;   // open omdat er een wachtwoord nodig was
function autoOpen(d,v){ if(d&&d.open!==v){d._auto=true; d.open=v;} }   // door de app geopend: niet als keuze onthouden
function openGroup(g){ if(coreMode){vlSettingsPage=g;applySetLayout();return;} if(WIDE.matches){setCur=g; applySetLayout();} else autoOpen(document.querySelector('#v-instellingen details[data-g="'+g+'"]'),true);}
/* laptop: koppen links, de gekozen groep rechts; telefoon en iPad staand: groepen in- en uitklappen */
let setCur=null, setWide=false, vlSettingsPage=null;
const VL_SETTINGS_TITLES={sync:'Synchronisatie',security:'Beveiliging',backup:'Back-up',over:'Over deze app',huis:'Huishouden',data:'Gegevens',weer:'Weergave'};
function applyCoreSettingsLayout(v,groups){
  v.classList.add('vl-core-settings');v.classList.remove('set-md');setWide=false;
  $('vlCoreSettingsMenu').hidden=!!vlSettingsPage;
  $('vlCoreSettingsHeader').hidden=!vlSettingsPage;
  $('vlSettingsTitle').textContent=VL_SETTINGS_TITLES[vlSettingsPage]||'';
  $('vlSumSync').textContent=$('syncSt').textContent;
  $('vlSumAbout').textContent=APP_VERSION;
  $('vlSecurityPage').hidden=vlSettingsPage!=='security';
  $('vlBackupPage').hidden=vlSettingsPage!=='backup';
  if($('backupPanel').parentNode!==$('vlBackupPage')) $('vlBackupPage').append($('backupPanel'));
  groups.forEach(d=>{d.hidden=d.dataset.g!==vlSettingsPage;d.classList.remove('sel');if(!d.hidden)autoOpen(d,true);});
}
$('vlCoreSettingsMenu').addEventListener('click',e=>{const b=e.target.closest('[data-vl-page]');if(b){vlSettingsPage=b.dataset.vlPage;applySetLayout();window.scrollTo(0,0);}});
$('vlSettingsBack').onclick=()=>{vlSettingsPage=null;applySetLayout();window.scrollTo(0,0);};
function applySetLayout(){
  const v=$('v-instellingen'), groups=v.querySelectorAll('details.set-group');
  if(coreMode){applyCoreSettingsLayout(v,groups);return;}
  if(v.classList.contains('vl-core-settings')){
    v.classList.remove('vl-core-settings');groups.forEach(d=>d.hidden=false);
    $('vlCoreSettingsMenu').hidden=true;$('vlCoreSettingsHeader').hidden=true;$('vlSecurityPage').hidden=true;$('vlBackupPage').hidden=true;
    v.querySelector('details[data-g="data"] .set-body').append($('backupPanel'));setGroups();
  }
  if(WIDE.matches){
    const known=g=>g&&v.querySelector('details[data-g="'+g+'"]');
    const s=IS_PWA&&cfg&&(coreMode?!coreReady:!hasKeys())?'sync':known(setCur)?setCur:known(ui.setSel)?ui.setSel:'sync';
    setCur=s; setWide=true; v.classList.add('set-md');
    groups.forEach(d=>{const on=d.dataset.g===s; d.classList.toggle('sel',on); if(on) autoOpen(d,true);});
    v.querySelectorAll('#setNav [data-sg]').forEach(b=>b.setAttribute('aria-current',b.dataset.sg===s?'true':'false'));
  } else if(setWide||v.classList.contains('set-md')){
    setWide=false; v.classList.remove('set-md'); groups.forEach(d=>d.classList.remove('sel')); setGroups();
  }
}
function navStates(){
  document.querySelectorAll('#setNav .set-st[data-st]').forEach(n=>{
    const src=document.querySelector('#v-instellingen details[data-g="'+n.dataset.st+'"] summary .set-st');
    if(!src){n.hidden=true; return;}
    n.textContent=src.textContent; n.dataset.s=src.dataset.s||''; n.hidden=src.hidden||!src.textContent;
  });
}
$('setNav').addEventListener('click',e=>{
  const b=e.target.closest('[data-sg]'); if(!b) return;
  setCur=b.dataset.sg; ui.setSel=setCur; saveUi(); applySetLayout();
});
$('setNav').addEventListener('keydown',e=>{
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp') return;
  const bs=[...e.currentTarget.querySelectorAll('[data-sg]')], i=bs.indexOf(document.activeElement); if(i<0) return;
  e.preventDefault(); bs[(i+(e.key==='ArrowDown'?1:bs.length-1))%bs.length].focus();
});
(WIDE.addEventListener?WIDE.addEventListener('change',applySetLayout):WIDE.addListener(applySetLayout));
function renderSetState(){
  const el=$('syncSt'); if(!el) return;
  let t='',s='';
  if(IS_PWA){
    if(coreMode){
      if(coreProfile?.localOnly){t=coreReady?'Lokale kluis actief':'Core vergrendeld';s=coreReady?'ok':'warn';}
      else if(!cfg){t='Core-koppeling ontbreekt';s='warn';}
      else if(!coreReady){t='Core vergrendeld';s='warn';}
      else if(syncError||corePersistError){t='Niet gelukt';s='warn';}
      else {t='PWA-Core actief';s='ok';}
    }else if(!cfg){t='Niet gekoppeld';}
    else if(!hasKeys()){t='Wachtwoord nodig';s='warn';}
    else if(syncError){t='Niet gelukt';s='warn';}
    else {t='Gekoppeld als '+nameOf(cfg.me);s='ok';}
  }
  el.textContent=t; el.dataset.s=s; el.hidden=!t;
  renderCoreGate();
  const sd=document.querySelector('#v-instellingen details[data-g="sync"]');
  if(t==='Wachtwoord nodig'||t==='Core vergrendeld'){syncForced=true; autoOpen(sd,true);}
  else if(syncForced){syncForced=false; if(!(ui.groups&&'sync' in ui.groups)) autoOpen(sd,groupDefault('sync'));}
  applySetLayout(); navStates();
}
document.querySelectorAll('#v-instellingen details.set-group').forEach(d=>d.addEventListener('toggle',()=>{
  if(d._auto){d._auto=false; return;} ui.groups={...(ui.groups||{}),[d.dataset.g]:d.open}; saveUi();}));
function themeState(){$('weerSt').textContent=MODES.find(m=>m[0]===ui.mode)[1]+' · '+ACCENTS.find(a=>a[0]===ui.accent)[1]; navStates();}
function renderThemePanel(){
  $('themePanel').innerHTML='<h4>Thema</h4><p class="hint">Automatisch volgt de instelling van je apparaat. Je keuze geldt alleen voor dit apparaat.</p>'+
    '<div class="field"><span class="flabel" id="th-mode-l">Modus</span><div class="seg seg3" role="radiogroup" aria-labelledby="th-mode-l">'+
      MODES.map(([v,n])=>'<input type="radio" name="th-mode" id="th-'+v+'" value="'+v+'"'+(ui.mode===v?' checked':'')+'><label for="th-'+v+'">'+n+'</label>').join('')+'</div></div>'+
    '<div class="field"><span class="flabel" id="th-acc-l">Accentkleur</span><div class="accents" role="radiogroup" aria-labelledby="th-acc-l">'+
      ACCENTS.map(([v,n,l,d])=>'<label class="acc" style="--l:'+l+';--d:'+d+'"><input type="radio" name="th-acc" value="'+v+'"'+(ui.accent===v?' checked':'')+'><i aria-hidden="true"></i>'+n+'</label>').join('')+'</div></div>'+
    '<p class="hint">De kleuren van categorieën, grafieken en meldingen blijven gelijk, zodat ze hun betekenis houden.</p>';
  themeState();
}
renderThemePanel();
$('themePanel').addEventListener('change',e=>{
  const t=e.target;
  if(t.name==='th-mode') ui.mode=t.value; else if(t.name==='th-acc') ui.accent=t.value; else return;
  saveUi(); applyTheme(); themeState();
});
function coreFirstStartConnectHtml(){
  return '<div class="hist" id="coreExistingConnect"><h4>Bestaande PWA-Core-kluis koppelen</h4><div class="btns"><button class="btn primary" id="core-pair-scan">Koppelen met QR-code vanaf je laptop</button></div>'+
    fieldHtml('core-existing-name','Naam van deze administratie','autocomplete="off" required maxlength="60" placeholder="Bijvoorbeeld: Gezamenlijke administratie"')+
    fieldHtml('core-existing-workspace-id','Kluiscode (alleen bij een benoemde administratie)','autocomplete="off" spellcheck="false" placeholder="Leeg laten voor de bestaande standaardkluis"')+
    '<p class="note">Gebruik dit op een tweede apparaat om de bestaande gedeelde kluis te openen. Je eigen persoonlijke kluis wordt gekoppeld als die al bestaat; anders wordt alleen jouw lege persoonlijke kluis aangemaakt. Oude bestanden in de repository worden niet gelezen of gewijzigd.</p>'+
    '<div class="two">'+fieldHtml('core-existing-owner','GitHub-gebruikersnaam (eigenaar)','autocapitalize="off" spellcheck="false" autocomplete="off"',cfg?.owner||'')+fieldHtml('core-existing-repo','Privé-repository','autocapitalize="off" spellcheck="false"',cfg?.repo||'vaste-lasten-data')+'</div>'+
    fieldHtml('core-existing-token','GitHub-token','type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…"')+
    '<div class="field"><label for="core-existing-me">Wie gebruikt dit apparaat?</label><select id="core-existing-me"><option value="p1">'+esc(nameOf('p1'))+'</option><option value="p2">'+esc(nameOf('p2'))+'</option></select></div>'+
    '<div class="two">'+fieldHtml('core-existing-s','Gezamenlijk Core-wachtwoord','type="password" autocomplete="current-password"')+fieldHtml('core-existing-e','Eigen Core-wachtwoord','type="password" autocomplete="current-password"')+'</div>'+
    '<div class="hint">De token heeft toegang tot Contents van de privé-repository nodig. Gebruik dezelfde gezamenlijke en persoonlijke wachtwoorden als op het eerste apparaat.</div>'+
    '<div class="err" id="core-existing-err"></div><div class="btns"><button class="btn primary" id="core-existing-connect">PWA-Core-kluis koppelen</button></div></div>';
}
function corePairingHtml(){
  if(!coreProfile||coreProfile.localOnly||!coreProfile.workspaceId) return '';
  return '<details class="hist" id="corePairing"><summary><b>Nieuw apparaat koppelen met QR-code</b></summary>'+
    '<p class="note">Scan beide QR-codes op je eigen apparaat. Ze bevatten de toegangssleutels voor je gezamenlijke en persoonlijke kluis. Deel ze niet. Geen pincode of wachtwoord nodig bij koppelen.</p>'+
    '<div class="err" id="core-pair-err"></div><div class="btns"><button class="btn primary" id="core-pair-create">Twee QR-codes aanmaken</button></div>'+
    '<div id="core-pair-output" class="core-pair-output"></div></details>';
}
function coreLocalSyncHtml(){
  if(!coreProfile?.localOnly) return '';
  return '<div class="hist" id="coreLocalSync"><h4>Lokale kluis aan GitHub Sync koppelen</h4>'+
    '<p class="note">De bestaande versleutelde kluizen worden naar GitHub gepubliceerd. Je gegevens en wachtwoorden blijven behouden. Onbekende bestanden die al op GitHub staan, worden nooit overschreven. Oude legacybestanden blijven onaangeraakt.</p>'+
    '<div class="two">'+fieldHtml('core-local-owner','GitHub-gebruikersnaam (eigenaar)','autocapitalize="off" spellcheck="false" autocomplete="off"',cfg?.owner||'')+fieldHtml('core-local-repo','Privé-repository','autocapitalize="off" spellcheck="false"',cfg?.repo||'vaste-lasten-data')+'</div>'+
    fieldHtml('core-local-token','GitHub-token','type="password" autocomplete="off" spellcheck="false" placeholder="Alleen nodig bij een nieuwe of gewijzigde token"')+
    '<div class="two">'+fieldHtml('core-local-s','Gezamenlijk Core-wachtwoord','type="password" autocomplete="current-password"')+fieldHtml('core-local-e','Eigen Core-wachtwoord','type="password" autocomplete="current-password"')+'</div>'+
    '<div class="hint">Gebruik de wachtwoorden waarmee je deze lokale kluizen hebt aangemaakt. Bij een gedeeltelijke upload kun je dezelfde handeling opnieuw uitvoeren; reeds bevestigde bestanden worden gecontroleerd en veilig hervat.</div>'+
    '<div class="err" id="core-local-err"></div><div class="btns"><button class="btn primary" id="core-local-connect">GitHub Sync koppelen</button></div></div>';
}
function coreEmptySetupHtml(){
  if(coreMode&&!coreSetupMode) return '';
  return '<div class="hist" id="coreEmptySetup"><h4>Nieuwe gegevenskluis aanmaken</h4>'+
    '<p class="note">Geef deze administratie een herkenbare naam. Kies of de drie versleutelde kluizen alleen op dit apparaat blijven of via je eigen privé-GitHub-repository synchroniseren. Iedere administratie krijgt een eigen lokale opslag en eigen bestanden; bestaande administraties worden niet overschreven.</p>'+
    fieldHtml('core-empty-name','Naam van deze administratie','autocomplete="off" required maxlength="60" placeholder="Bijvoorbeeld: Gezamenlijke administratie"')+
    '<div class="field"><label for="core-empty-storage">Waar bewaar je deze administratie?</label><select id="core-empty-storage"><option value="local">Lokaal · alleen op dit apparaat</option><option value="online">Online · privé-GitHub-repository</option></select></div>'+
    '<p class="hint">De volgende GitHub-velden zijn alleen nodig als je hierboven Online kiest.</p>'+
    '<div class="two">'+fieldHtml('core-empty-owner','GitHub-gebruikersnaam','autocapitalize="off" spellcheck="false" autocomplete="off"')+
    fieldHtml('core-empty-repo','Privé-repository','autocapitalize="off" spellcheck="false" placeholder="bijvoorbeeld vaste-lasten-data"')+'</div>'+
    fieldHtml('core-empty-token','GitHub-token','type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…"')+
    '<div class="field"><label for="core-empty-me">Wie gebruikt dit apparaat?</label><select id="core-empty-me"><option value="p1">'+esc(nameOf('p1'))+'</option><option value="p2">'+esc(nameOf('p2'))+'</option></select></div>'+
    '<div class="two">'+fieldHtml('core-empty-s','Nieuw gezamenlijk Core-wachtwoord','type="password" autocomplete="new-password"')+
    fieldHtml('core-empty-e','Nieuw persoonlijk Core-wachtwoord','type="password" autocomplete="new-password"')+'</div>'+
    '<div class="hint">Gebruik minstens 12 tekens per wachtwoord. Het gezamenlijke wachtwoord is hetzelfde voor beide gebruikers; het persoonlijke wachtwoord is alleen voor jou. Deel of plak wachtwoorden niet in ChatGPT. Bij online opslag moet de repository privé zijn.</div>'+
    '<div class="err" id="core-empty-err"></div><div class="btns"><button class="btn primary" id="core-empty-setup">Nieuwe administratie aanmaken</button></div></div>';
}
function coreMigrationHtml(){
  if(!cfg||coreMode) return '';
  return '<div class="hist" id="coreMigration"><h4>Overstappen naar PWA-Core</h4>'+
    '<p class="note">Werk eerst alle apparaten bij naar 3.0.0. De migratie gebruikt de gekoppelde privérepository <code>'+esc(cfg.owner+'/'+cfg.repo)+'</code> en verwacht daar in de root de bestaande bestanden <code>samen.json</code> en <code>'+esc(fileOf('eigen'))+'</code>. Controleer dat dit de juiste repository is. Ontbreekt een van deze bestanden, dan stopt de migratie voordat er iets wordt geschreven. De migratie synchroniseert eerst je bestaande gegevens, blokkeert daarna oudere appversies en zet je gezamenlijke en eigen gegevens over naar twee aparte Core-kluizen. Gebruik hier je bestaande gezamenlijke en eigen wachtwoord; die worden ook de wachtwoorden van de nieuwe kluizen. Een apparaat dat nog niet is gemigreerd werkt tijdelijk met de oude bestanden; die wijzigingen worden meegenomen zodra dat apparaat ook migreert. De oude bestanden blijven als terugvaloptie bewaard.</p>'+
    '<div class="two">'+fieldHtml('core-mig-s','Bestaand gezamenlijk wachtwoord','type="password" autocomplete="current-password"')+
    fieldHtml('core-mig-e','Bestaand eigen wachtwoord','type="password" autocomplete="current-password"')+'</div>'+
    '<div class="err" id="core-mig-err"></div><div class="btns"><button class="btn primary" id="core-migrate">Migreer naar PWA-Core</button></div></div>';
}
function coreSyncDetailsHtml(){
  if(!coreReady||!coreRuntime) return '';
  const dateFormat=new Intl.DateTimeFormat('nl-NL',{dateStyle:'medium',timeStyle:'medium'});
  const rows=coreRuntime.getSyncDetails().map(detail=>{
    const title=detail.scope==='shared'?'Gezamenlijke kluis':'Jouw persoonlijke kluis';
    const local=detail.storageError?'Lokale opslag niet bevestigd':
      detail.pendingStorage?'Lokale opslag bezig':
      !detail.configured?(coreProfile?.localOnly?'Alleen lokaal':'Verbinding nog niet bevestigd'):
      detail.dirty?'Wijzigingen wachten op synchronisatie':'Geen wachtende wijzigingen';
    const time=detail.configured&&detail.lastConfirmedAt
      ? dateFormat.format(detail.lastConfirmedAt) : 'Onbekend';
    return '<li><b>'+title+'</b><br>'+local+'<br>Laatste bevestigde synchronisatie: '+esc(time)+'</li>';
  });
  return '<details class="core-sync-details"><summary>Status per kluis</summary><ul>'+rows.join('')+'</ul></details>';
}
function renderSyncPanel(){
  renderSetState();
  const el=$('syncPanel');
  const detailsOpen=el.querySelector('.core-sync-details')?.open;
  const detailsFocused=document.activeElement?.matches('.core-sync-details summary');
  const restoreDetails=()=>{
    const details=el.querySelector('.core-sync-details');
    if(!details) return;
    details.open=!!detailsOpen;
    if(detailsFocused) details.querySelector('summary').focus();
  };
  const security=$('vlSecurityPanel');
  const keepSecurity=coreMode&&pwc.open?[...security.querySelectorAll('input[type="password"],input[type="text"]')].map(i=>[i.id,i.value,i.type]):[];
  const securityFocus=security.contains(document.activeElement)?document.activeElement.id:null;
  security.innerHTML='';
  const h='<h4>Synchroniseren via GitHub</h4>';
  if(!IS_PWA){el.innerHTML=h+'<div class="note">Synchroniseren tussen apparaten en met je partner werkt in de versie die je via GitHub Pages installeert, niet in deze voorbeeldweergave.</div>';return;}
  if(coreMode){
    if(coreProfile?.localOnly){
      $('vlSecurityPanel').innerHTML='<h4>Beveiliging</h4><p class="note">Deze administratie wordt alleen lokaal bewaard. De bestaande wachtwoorden en kluisvergrendeling blijven actief.</p>';
      el.innerHTML=h+'<div class="ok-line">'+esc(coreProfile?.name||'Mijn administratie')+' · lokale PWA-Core-kluis · actief als <b>'+esc(nameOf(coreProfile.me))+'</b>.</div><div class="note">Je gegevens zijn versleuteld op dit apparaat opgeslagen. Na het koppelen worden wijzigingen via GitHub Sync met je andere apparaat gedeeld.</div><div class="err" id="s-err">'+esc(corePersistError||syncError)+'</div>'+coreSyncDetailsHtml()+coreLocalSyncHtml()+'<div class="btns"><button class="btn danger" id="core-lock">Kluizen vergrendelen</button></div>';
      restoreDetails(); renderCoreGate(); return;
    }
    if(!cfg){
      el.innerHTML=h+'<div class="err">De Core-kluizen zijn lokaal aanwezig, maar de GitHub-koppeling ontbreekt. Herstel eerst de koppeling met dezelfde privé-repository.</div>';renderCoreGate();return;
    }
    if(!coreReady){
      el.innerHTML=h+'<div class="ok-line">PWA-Core v1.6.2 is actief. De kluizen zijn vergrendeld.</div><div class="note">Ontgrendel beide kluizen om je gegevens te openen. De gezamenlijke kluis en jouw persoonlijke kluis blijven onafhankelijk versleuteld.</div>';
      renderCoreGate(); return;
    }
    const passkeyEnrolled=coreRuntime&&coreRuntime.isBiometricEnrolled(cfg.me);
    const passkeyControls='<div class="note">Eén passkey ontgrendelt op dit apparaat zowel de gezamenlijke als jouw persoonlijke kluis. De twee kluizen houden ieder hun eigen versleutelde sleutel.</div>'+
      '<div class="btns">'+
      (!passkeyEnrolled?'<button class="btn" id="core-passkey-existing">Bestaande passkey koppelen</button><button class="btn" id="core-passkey">Nieuwe passkey instellen</button>':'<span class="ok-line">Passkey voor beide actieve kluizen ingesteld.</span>')+
      '</div>';
    el.innerHTML=h+'<div class="ok-line">PWA-Core v1.6.2 · actief als <b>'+esc(nameOf(cfg.me))+'</b>.</div>'+
      '<div class="note">Administratie: <b>'+esc(coreProfile?.name||'Mijn administratie')+'</b>. Actieve kluizen: <code>'+esc(corePathFor('samen'))+'</code> en <code>'+esc(corePathFor('eigen'))+'</code>. De persoonlijke kluis van de andere gebruiker blijft vergrendeld.</div>'+
      (coreProfile?.workspaceId&&coreProfile.workspaceId!=='default'?'<div class="note">Kluiscode om dezelfde administratie op een ander apparaat te koppelen: <code>'+esc(coreProfile.workspaceId)+'</code>.</div>':'')+
      '<div class="err" id="s-err">'+esc(corePersistError||syncError)+'</div>'+
      coreSyncDetailsHtml()+'<div class="btns"><button class="btn" id="core-sync">Nu synchroniseren</button>'+
      (hist.open?'':'<button class="btn" id="h-open">Vorige versie herstellen</button>')+
      '<button class="btn danger" id="core-lock">Kluizen vergrendelen</button></div>'+corePairingHtml()+histHtml()+
      '<div class="note">Je gegevens worden lokaal versleuteld opgeslagen. De synchronisatie gebruikt de gepinde PWA-Core v1.6.2-release.</div>';
    $('vlSecurityPanel').innerHTML='<h4>Passkey</h4><div class="err" id="vl-security-err"></div>'+passkeyControls+'<h4>Wachtwoord</h4>'+(pwc.open?'':'<button class="btn" id="pw-open">Wachtwoord wijzigen</button>')+pwHtml();
    for(const [id,value,type] of keepSecurity){const input=$(id);if(input){input.type=type;input.value=value;if(METER.includes(id))updateMeter(id);}}
    if(securityFocus&&$(securityFocus))$(securityFocus).focus();
    restoreDetails(); renderCoreGate(); return;
  }
  if(cfg){
    const where='<code>'+esc(cfg.owner)+'/'+esc(cfg.repo)+'</code>';
    if(!hasKeys()){
      /* na een wachtwoordwijziging op een ander apparaat vraagt de app alleen het wachtwoord dat veranderd is (2.24.0) */
      const fs=!keys.samen?fieldHtml('u-s','Gezamenlijk wachtwoord','type="password" autocomplete="off"'):'', fe=!keys.eigen?fieldHtml('u-e','Eigen wachtwoord','type="password" autocomplete="current-password"'):'';
      const nw=cfg.pwNew||{}, changed=STORES.filter(st=>!keys[st]&&nw[st]);
      const msg=changed.length?(changed.length>1?'Het gezamenlijke wachtwoord en je eigen wachtwoord zijn gewijzigd. Vul de nieuwe wachtwoorden in om verder te synchroniseren.':
          changed[0]==='samen'?'Het gezamenlijke wachtwoord is gewijzigd. Vul het nieuwe wachtwoord in om verder te synchroniseren. Je wijzigingen op dit apparaat blijven bewaard.':
          'Je eigen wachtwoord is op een ander apparaat gewijzigd. Vul het nieuwe wachtwoord in om verder te synchroniseren. Je wijzigingen op dit apparaat blijven bewaard.')
        :'Vul je '+(fs&&fe?'wachtwoorden':'wachtwoord')+' in om verder te synchroniseren.';
      el.innerHTML=h+'<div class="ok-line">Gekoppeld met '+where+' als '+esc(nameOf(cfg.me))+'.</div><div class="note'+(changed.length?' pw-new':'')+'">'+msg+'</div>'+
        (fs&&fe?'<div class="two">'+fs+fe+'</div>':fs+fe)+
        '<div class="err" id="s-err"></div><div class="btns"><button class="btn primary" id="s-unlock">Ontgrendelen</button><button class="btn danger" id="s-unlink">Ontkoppelen</button></div>'+coreFirstStartConnectHtml()+coreEmptySetupHtml()+coreMigrationHtml();
      return;
    }
    const keep=pwc.open?[...el.querySelectorAll('#pwBox input[type="password"],#pwBox input[type="text"]')].map(i=>[i.id,i.value,i.type]):[];
    const foc=document.activeElement&&el.contains(document.activeElement)?document.activeElement.id:null;
    el.innerHTML=h+'<div class="ok-line">Gekoppeld met '+where+' als <b>'+esc(nameOf(cfg.me))+'</b>.'+(lastSync?' Laatst gesynchroniseerd om '+lastSync.toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'})+'.':'')+'</div>'+
      '<div class="note">Gezamenlijke lasten staan in <code>samen.json</code> en zie je allebei. Je eigen lasten staan in <code>'+esc(fileOf('eigen'))+'</code>, versleuteld met jouw eigen wachtwoord.</div>'+
      '<div class="err" id="s-err">'+esc(syncError)+'</div>'+
      '<div class="btns"><button class="btn" id="s-now">Nu synchroniseren</button>'+(hist.open?'':'<button class="btn" id="h-open">Vorige versie herstellen</button>')+(pwc.open?'':'<button class="btn" id="pw-open">Wachtwoord wijzigen</button>')+'<button class="btn danger" id="s-unlink">Ontkoppelen</button></div>'+histHtml()+pwHtml()+
      '<div class="note">Ontkoppelen haalt de token en sleutels van dit apparaat. Je lasten blijven hier en in GitHub gewoon staan.</div>'+coreFirstStartConnectHtml()+coreEmptySetupHtml()+coreMigrationHtml();
    /* wat je in Wachtwoord wijzigen typte blijft staan als de synchronisatie het paneel opnieuw tekent */
    for(const [id,v,t] of keep){const i=$(id); if(i){i.value=v; if(t==='text'){i.type='text'; const b=el.querySelector('[data-eye="'+id+'"]'); if(b){b.setAttribute('aria-pressed','true'); b.setAttribute('aria-label',b.getAttribute('aria-label').replace('Toon','Verberg'));}} if(METER.includes(id)) updateMeter(id);}}
    if(foc&&$(foc)) $(foc).focus();
    return;
  }
  const c=lk.c||{owner:'',repo:'vaste-lasten-data',token:''};
  if(lk.step===1){
    el.innerHTML=h+
      '<div class="note">Koppel een privé-repository om je lasten op al je apparaten en met je partner te delen. Alles wordt op dit apparaat versleuteld voordat het naar GitHub gaat.</div>'+
      '<div class="two">'+fieldHtml('s-owner','GitHub-gebruikersnaam (eigenaar van de repo)','autocapitalize="off" spellcheck="false" autocomplete="off"',c.owner)+fieldHtml('s-repo','Privé-repository','autocapitalize="off" spellcheck="false"',c.repo)+'</div>'+
      fieldHtml('s-token','Token','type="password" placeholder="github_pat_…" autocomplete="off" spellcheck="false"',c.token)+
      '<div class="err" id="s-err"></div><div class="btns"><button class="btn primary" id="s-next1">Verder</button></div>'+(vaultChoiceDismissed?coreEmptySetupHtml():'');
    return;
  }
  const back='<button class="btn" id="s-back">Terug</button>';
  if(lk.step==='new'){
    el.innerHTML=h+'<div class="note">Er staan nog geen gezamenlijke lasten in deze repository. Je richt de synchronisatie nu voor jullie allebei in.</div>'+
      '<div class="two">'+fieldHtml('n-me','Jouw naam','autocomplete="given-name"',meta().p1==='Ik'?'':meta().p1)+fieldHtml('n-partner','Naam partner','autocomplete="off"',meta().p2==='Partner'?'':meta().p2)+'</div>'+
      '<div class="two">'+fieldHtml('n-s1','Gezamenlijk wachtwoord',PW)+fieldHtml('n-s2','Herhaal gezamenlijk wachtwoord',PW)+'</div>'+
      '<div class="hint">Dit wachtwoord geef je ook aan je partner. Kies minstens 12 tekens; een wachtzin van vier losse woorden, zoals <i>fiets regen koffie lantaarn</i>, is sterk en makkelijk te onthouden.</div>'+
      '<div class="two">'+fieldHtml('n-e1','Eigen wachtwoord',PW)+fieldHtml('n-e2','Herhaal eigen wachtwoord',PW)+'</div>'+
      '<div class="hint">Alleen voor jou. Kies een ander wachtwoord dan het gezamenlijke.</div>'+
      '<div class="err" id="s-err"></div><div class="btns">'+back+'<button class="btn primary" id="s-linkNew">Koppelen</button></div>';
    return;
  }
  if(lk.step==='join'){
    el.innerHTML=h+'<div class="note">Deze repository bevat al gezamenlijke lasten. Vul het gezamenlijke wachtwoord in.</div>'+
      fieldHtml('j-s','Gezamenlijk wachtwoord','type="password" autocomplete="off"')+
      '<div class="err" id="s-err"></div><div class="btns">'+back+'<button class="btn primary" id="s-next2">Verder</button></div>';
    return;
  }
  if(lk.step==='who'){
    const m=lk.meta;
    el.innerHTML=h+'<div class="field"><span class="flabel">Wie ben jij?</span><div class="who">'+
      ['p1','p2'].map(p=>'<label><input type="radio" name="w-me" value="'+p+'"'+(p===(lk.guess||'p2')?' checked':'')+'> '+esc(m[p])+'</label>').join('')+'</div></div>'+
      '<div class="two">'+fieldHtml('w-e1','Eigen wachtwoord',PW)+fieldHtml('w-e2','Herhaal eigen wachtwoord',PW)+'</div>'+
      '<div class="hint">Heb je op een ander apparaat al een eigen wachtwoord gekozen? Gebruik dan hetzelfde. Anders: minstens 12 tekens, of een wachtzin van vier losse woorden.</div>'+
      '<div class="err" id="s-err"></div><div class="btns">'+back+'<button class="btn primary" id="s-linkJoin">Koppelen</button></div>';
  }
}
const sErr=(m,where)=>{const e=$(where||'s-err'); if(e) e.textContent=m==='offline'?(where==='c-err'?'Je bent offline. Een wachtwoord wijzigen kan alleen met internet.':'Je bent offline. Koppelen kan alleen met internet.'):m;};
async function busy(id,label,fn,where){
  const b=$(id), t=b.textContent; b.disabled=true; b.textContent=label; sErr('',where);
  try{await fn();}catch(e){sErr(e.message||'Er ging iets mis.',where); if(document.body.contains(b)){b.disabled=false;b.textContent=t;}}
}
function checkPw(a,b,what){
  if(a.length<12) throw new SyncError('Kies een '+what+' van minstens 12 tekens. Een wachtzin van vier losse woorden is sterk en makkelijk te onthouden.');
  if(pwLevel(a)<2) throw new SyncError('Dit '+what+' is te makkelijk te raden. Maak het langer, of gebruik een wachtzin van vier losse woorden.');
  if(a!==b) throw new SyncError('De twee '+what.replace(/^(\w+) /,'$1e ').replace('eigene ','eigen ')+'en zijn niet gelijk.');
}

async function next1(){
  const owner=$('s-owner').value.trim().replace(/^@/,''), repo=$('s-repo').value.trim(), token=$('s-token').value.trim();
  if(!owner||!repo) throw new SyncError('Vul de gebruikersnaam van de eigenaar en de naam van de repository in.');
  if(!token) throw new SyncError('Plak de token die je op GitHub hebt aangemaakt.');
  const c={owner,repo,token};
  const r=await gh('GET','/repos/'+encodeURIComponent(owner)+'/'+encodeURIComponent(repo),null,c);
  if(r.status===404||r.status===403) throw new SyncError('Repository '+owner+'/'+repo+' niet gevonden, of de token heeft er geen toegang toe.');
  if(!r.ok) throw new SyncError('GitHub gaf een foutmelding ('+r.status+').');
  if(!(await r.json()).private) throw new SyncError('Deze repository is openbaar. Gebruik een privé-repository voor je gegevens.');
  const {env}=await readRemote(c,'samen.json');
  await storeToken(c); // pas bewaren nadat repo-toegang en privéstatus zijn gecontroleerd
  lk={step:env?'join':'new',c,env};
  renderSyncPanel();
}
async function linkNew(){
  const n=$('n-me').value.trim(), p=$('n-partner').value.trim();
  if(!n||!p) throw new SyncError('Vul jouw naam en die van je partner in.');
  checkPw($('n-s1').value,$('n-s2').value,'gezamenlijk wachtwoord');
  checkPw($('n-e1').value,$('n-e2').value,'eigen wachtwoord');
  if($('n-s1').value===$('n-e1').value) throw new SyncError('Kies voor je eigen lasten een ander wachtwoord dan het gezamenlijke.');
  const c={...lk.c,me:'p1'};
  await finishLink(c,$('n-s1').value,$('n-e1').value,{p1:n,p2:p,split:meta().split,u:Date.now()});
}
async function next2(){
  const pass=$('j-s').value;
  if(!pass) throw new SyncError('Vul het gezamenlijke wachtwoord in.');
  const key=await deriveKey(pass,lk.env.kdf.salt,iterOf(lk.env));
  let remote; try{remote=await openEnv(lk.env,key);}catch(e){throw new SyncError('Dit gezamenlijke wachtwoord klopt niet.');}
  lk={...lk,step:'who',passS:pass,meta:remote.meta||DEFAULT_META,guess:'p2'};
  renderSyncPanel();
}
async function linkJoin(){
  const sel=document.querySelector('input[name="w-me"]:checked');
  if(!sel) throw new SyncError('Kies wie je bent.');
  const c={...lk.c,me:sel.value};
  /* bestaat je eigen bestand al (van een ander apparaat), dan gebruik je dat wachtwoord, ook als het van vóór de strengere eisen is */
  const known=(await readRemote(c,fileOf('eigen',c))).env;
  if(known){ if(!$('w-e1').value) throw new SyncError('Vul je eigen wachtwoord in.'); if($('w-e1').value!==$('w-e2').value) throw new SyncError('De twee eigen wachtwoorden zijn niet gelijk.'); }
  else checkPw($('w-e1').value,$('w-e2').value,'eigen wachtwoord');
  if($('w-e1').value===lk.passS) throw new SyncError('Kies voor je eigen lasten een ander wachtwoord dan het gezamenlijke.');
  await finishLink(c,lk.passS,$('w-e1').value,null);
}
async function finishLink(c,passS,passE,newMeta){
  c.salt={}; c.iter={}; const ks={};
  const next={samen:merge(state.samen,EMPTY()),eigen:merge(state.eigen,EMPTY())};
  const writes=[];
  for(const st of STORES){
    const file=fileOf(st,c), pass=st==='samen'?passS:passE;
    const {env,sha}=await readRemote(c,file);
    if(env){
      c.salt[st]=env.kdf.salt; c.iter[st]=iterOf(env); ks[st]=await deriveKey(pass,c.salt[st],c.iter[st]);
      let remote;
      try{remote=await openEnv(env,ks[st]);}
      catch(e){throw new SyncError(st==='samen'?'Het gezamenlijke wachtwoord klopt niet.':'Je eigen wachtwoord klopt niet met de gegevens die al in GitHub staan. Gebruik hetzelfde wachtwoord als op je andere apparaat.');}
      if(remote.minApp&&cmpVer(remote.minApp,APP_VERSION)>0) throw new SyncError('Deze gegevens zijn opgeslagen met versie '+remote.minApp+' of nieuwer. Werk de app eerst bij (tik linksboven op het versienummer) en koppel daarna.');
      let local=next[st];
      if(remote.items.length) local={...local,items:local.items.filter(i=>!i.example)};
      next[st]=merge(local,remote);
      const up=withoutExamples(next[st]);
      if(canonStore(up)!==canonStore(remote)) writes.push([st,up,sha,file]);
    }else{
      c.salt[st]=newSalt(); c.iter[st]=ITER; ks[st]=await deriveKey(pass,c.salt[st],c.iter[st]);
      if(st==='samen'&&newMeta) next.samen={...next.samen,meta:newMeta};
      writes.push([st,withoutExamples(next[st]),undefined,file]);
    }
  }
  for(const [st,up,sha,file] of writes) await writeRemote(up,sha,c,file,ks[st],c.salt[st],c.iter[st]);
  state=next; saveLocal();
  cfg=c; keys=ks; saveCfg(); ui.me=c.me; saveUi();
  await keySet('kSamen',ks.samen); await keySet('kEigen',ks.eigen);
  lk={step:1,c:null}; lastSync=new Date(); syncError='';
  render(); renderSplitPanel(); pillIdle(); renderSyncPanel();
  toast('Gekoppeld als '+nameOf(c.me));
}
async function unlock(){
  const need=STORES.filter(st=>!keys[st]), val={samen:$('u-s')?$('u-s').value:'',eigen:$('u-e')?$('u-e').value:''};
  if(need.some(st=>!val[st])) throw new SyncError(need.length>1?'Vul beide wachtwoorden in.':'Vul het wachtwoord in.');
  const ks={...keys}, salt={...cfg.salt}, iter={samen:cfgIter(cfg,'samen'),eigen:cfgIter(cfg,'eigen')};
  for(const st of need){
    const {env}=await readRemote(cfg,fileOf(st));
    if(env){salt[st]=env.kdf.salt; iter[st]=iterOf(env);}   // is het wachtwoord net nog een keer gewijzigd, dan telt het nieuwste
    ks[st]=await deriveKey(val[st],salt[st],iter[st]);
    if(env){try{await openEnv(env,ks[st]);}catch(e){throw new SyncError((st==='samen'?'Het gezamenlijke':'Je eigen')+' wachtwoord klopt niet.'+(cfg.pwNew&&cfg.pwNew[st]?' Gebruik het nieuwe wachtwoord.':''));}}
  }
  keys=ks; for(const st of need) await keySet(KEYN[st],ks[st]);
  cfg.salt=salt; cfg.iter=iter; delete cfg.pwNew; saveCfg();
  renderSyncPanel(); sync();
}


async function checkPrivateDataRepository(owner,repo,token){
  const response=await fetch('https://api.github.com/repos/'+encodeURIComponent(owner)+'/'+encodeURIComponent(repo),{
    method:'GET',cache:'no-store',
    headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}
  });
  if(response.status===401) throw new SyncError('Deze GitHub-token is ongeldig of verlopen.');
  if(response.status===403||response.status===404) throw new SyncError('Deze token heeft geen toegang tot de repository. Controleer de naam en de rechten op Contents.');
  if(!response.ok) throw new SyncError('GitHub gaf een foutmelding ('+response.status+').');
  const info=await response.json();
  if(!info.private) throw new SyncError('De gegevensrepository moet privé zijn.');
}
async function persistCoreConnection(owner,repo,me,token){
  cfg={owner,repo,me,salt:{},iter:{}};
  await idb('readwrite',store=>{store.delete('githubToken');store.delete('githubTokenKey');});
  await storeToken({owner,repo,me,salt:{},iter:{},token});
}
let activePairingStream=null, activePairingFrame=0, pendingDevicePairingNonce=null, pairingGeneration=0;
function stopDevicePairingCamera(){
  if(activePairingFrame) cancelAnimationFrame(activePairingFrame);
  activePairingFrame=0;
  if(activePairingStream){activePairingStream.getTracks().forEach(track=>track.stop());activePairingStream=null;}
}
function closeDevicePairingOverlay(){
  pairingGeneration++; stopDevicePairingCamera();
  const dlg=$('devicePairingOverlay'); if(dlg?.open) dlg.close(); dlg?.remove();
}
function clearPairingSecrets(){closeDevicePairingOverlay(); const dlg=$('dlg-pair'); if(dlg?.open)dlg.close();}
async function createDevicePairingQr(){
  if(!coreReady||!cfg||!coreProfile||coreProfile.localOnly) throw new SyncError('Ontgrendel eerst de online administratie.');
  clearPairingSecrets();
  const generation=pairingGeneration, runtime=coreRuntime, profile=coreProfile;
  const authorized=()=>coreReady&&coreRuntime===runtime&&coreProfile===profile&&pairingGeneration===generation;
  await runtime.sync();
  if(!authorized()) throw new SyncError('De administratie is vergrendeld.');
  const domains=runtime.getPairingDomains();
  const {openPairOutDialog}=await import('./core/pairing-ui.js');
  const {domainPairingContext}=await import('./device-pairing.js');
  for(const domain of domains){
    if(!authorized())return;
    const label=domain.id==='shared'?'1/2 – gezamenlijke kluis':'2/2 – persoonlijke kluis';
    if(!window.confirm('Toon de QR-code voor '+label+'? Scan of kopieer deze op je eigen apparaat en kies daarna Klaar.'))return;
    const dlg=await openPairOutDialog({...domain,context:domainPairingContext(domain.id),appName:'Vaste Lasten – '+label,toast,isAuthorized:authorized});
    if(!dlg)return;
    dlg.querySelector('h2').textContent=label;
    await new Promise(resolve=>dlg.addEventListener('close',resolve,{once:true}));
  }
}
async function startDevicePairingScanner(){
  if(coreReady)throw new SyncError('Vergrendel eerst de actieve administratie.');
  closeDevicePairingOverlay();
  const generation=pairingGeneration;
  const dlg=document.createElement('dialog');
  dlg.id='devicePairingOverlay';
  dlg.className='card device-pairing-card';
  dlg.innerHTML='<h2>Beide kluizen koppelen</h2><p class="note">Scan de gezamenlijke en persoonlijke QR-code binnen drie minuten. Je kunt ook beide tekstcodes plakken. De codes geven volledige toegang; deel ze niet.</p><video id="devicePairingVideo" playsinline muted autoplay class="device-pairing-video" hidden></video><canvas id="devicePairingCanvas" hidden></canvas><div class="btns"><button class="btn" id="devicePairingCamera">Camera starten</button></div><div id="devicePairingStatus" class="note"></div><div class="field"><label for="devicePairingFirst">Eerste koppelcode</label><textarea id="devicePairingFirst" rows="2" autocomplete="off" spellcheck="false"></textarea></div><div class="field"><label for="devicePairingSecond">Tweede koppelcode</label><textarea id="devicePairingSecond" rows="2" autocomplete="off" spellcheck="false"></textarea></div><div class="field"><label for="devicePairingName">Naam administratie</label><input id="devicePairingName" maxlength="60" autocomplete="off"></div><div class="err" id="devicePairingError"></div><div class="btns"><button class="btn primary" id="devicePairingContinue">Beide kluizen koppelen</button><button class="btn" id="devicePairingClose">Annuleren</button></div>';
  document.body.append(dlg);dlg.showModal();
  dlg.addEventListener('close',()=>{if(dlg.isConnected)closeDevicePairingOverlay()},{once:true});
  $('devicePairingClose').onclick=closeDevicePairingOverlay;
  $('devicePairingContinue').onclick=()=>busy('devicePairingContinue','Koppelen…',()=>completeDevicePairing(generation),'devicePairingError');
  $('devicePairingCamera').onclick=async()=>{
    stopDevicePairingCamera();
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});
      if(generation!==pairingGeneration){stream.getTracks().forEach(t=>t.stop());return;}
      activePairingStream=stream;
      const video=$('devicePairingVideo');video.hidden=false;video.srcObject=stream;await video.play();
      const canvas=$('devicePairingCanvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
      const {extractPairCode,isFullPairCode}=await import('./core/pairing-ui.js');
      const scan=()=>{
        if(generation!==pairingGeneration||!activePairingStream)return;
        if(video.videoWidth){
          const scale=Math.min(1,1200/video.videoWidth);
          canvas.width=Math.round(video.videoWidth*scale);canvas.height=Math.round(video.videoHeight*scale);
          ctx.drawImage(video,0,0,canvas.width,canvas.height);
          const frame=ctx.getImageData(0,0,canvas.width,canvas.height);
          const code=extractPairCode(globalThis.jsQR?.(frame.data,frame.width,frame.height,{inversionAttempts:'attemptBoth'})?.data);
          if(isFullPairCode(code)){
            const first=$('devicePairingFirst'),second=$('devicePairingSecond');
            if(!first.value)first.value=code;else if(first.value!==code)second.value=code;
            stopDevicePairingCamera();video.hidden=true;
            $('devicePairingStatus').textContent=second.value?'Twee codes ontvangen.':'Eerste code ontvangen. Start de camera voor de tweede.';
            return;
          }
        }
        activePairingFrame=requestAnimationFrame(scan);
      };activePairingFrame=requestAnimationFrame(scan);
    }catch(e){stopDevicePairingCamera();if(generation===pairingGeneration)$('devicePairingStatus').textContent='Camera niet beschikbaar. Plak de codes handmatig.';}
  };
}
async function completeDevicePairing(generation){
  if(coreReady||generation!==pairingGeneration||!navigator.onLine)throw new SyncError('Koppelen vereist een vergrendelde app en internet.');
  const first=$('devicePairingFirst').value,second=$('devicePairingSecond').value,name=$('devicePairingName').value.trim();
  if(!name||name.length>60)throw new SyncError('Geef de administratie een naam van maximaal 60 tekens.');
  if(coreProfiles.some(p=>(p.name||'').toLocaleLowerCase('nl')===name.toLocaleLowerCase('nl')))throw new SyncError('Deze naam bestaat al.');
  const {openDomainPairing,combineDomainPairings}=await import('./device-pairing.js');
  const pairing=combineDomainPairings(await openDomainPairing(first),await openDomainPairing(second));
  const {workspaceId,me,settings:{owner,repo,token}}=pairing;
  if(coreProfiles.some(p=>p.id===workspaceId))throw new SyncError('Deze administratie bestaat al op dit apparaat.');
  const authorized=()=>generation===pairingGeneration&&!coreReady;
  if(!authorized())throw new SyncError('Koppeling geannuleerd.');
  const old={cfg,coreProfile,coreProfiles:coreProfiles.slice(),coreMode,coreSetupMode,me:ui.me,pendingWorkspaceId};
  const keys=[CFGKEY,CORE_PROFILES_KEY,CORE_ACTIVE_KEY,CORE_MODE_KEY,CORE_DRAFT_KEY,CORE_EMPTY_SETUP_KEY,'vastelasten.v3.pairing.used'];
  const previous=new Map(keys.map(key=>[key,localStorage.getItem(key)]));
  const previousToken=await idb('readonly',s=>s.get('githubToken'));
  const previousKey=await idb('readonly',s=>s.get('githubTokenKey'));
  if(!authorized())throw new SyncError('Koppeling geannuleerd.');
  pendingWorkspaceId=workspaceId;
  try{
    await ensureCoreRuntime();
    const runtime=coreRuntime;
    const result=await runtime.connectPaired({pairing,isAuthorized:authorized,finalize:async()=>{
      try{
        // Replace token and key together, not by deleting the previous token first.
        const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
        const iv=crypto.getRandomValues(new Uint8Array(12));
        const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,te.encode(token));
        if(!authorized())throw new SyncError('Koppeling geannuleerd.');
        await idb('readwrite',s=>{s.put(key,'githubTokenKey');s.put({iv:b64(iv),ct:b64(new Uint8Array(ct))},'githubToken');});
        if(!authorized())throw new SyncError('Koppeling geannuleerd.');
        cfg={owner,repo,me,salt:{},iter:{}};
        localStorage.setItem(CFGKEY,JSON.stringify(cfg));
        coreProfile={version:1,id:workspaceId,workspaceId,name,storageType:'online',owner,repo,me,coreRelease:'v1.6.2',emptySetup:true};
        saveCoreProfile();
        localStorage.removeItem(CORE_DRAFT_KEY);
        if(workspaceId==='default')localStorage.setItem(CORE_EMPTY_SETUP_KEY,'1');
        for(const code of Object.values(pairing.domains))code.markUsed();
      }catch(error){
        cfg=old.cfg;coreProfile=old.coreProfile;coreProfiles=old.coreProfiles;coreMode=old.coreMode;coreSetupMode=old.coreSetupMode;
        const failures=[];
        try{await idb('readwrite',s=>{if(previousToken===undefined)s.delete('githubToken');else s.put(previousToken,'githubToken');if(previousKey===undefined)s.delete('githubTokenKey');else s.put(previousKey,'githubTokenKey');});}catch(e){failures.push(e);}
        for(const [key,value] of previous){try{if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value);}catch(e){failures.push(e);}}
        if(failures.length)throw new AggregateError([error,...failures],'Herstel lokale instellingen mislukt; open de administratie niet.');
        throw error;
      }
    }});
    ui.me=me;saveUi();state=result.state;
    pendingWorkspaceId=null;
    coreMode=true;coreSetupMode=false;coreReady=true;coreConnected=true;corePersistError='';syncError='';lastSync=new Date();
    closeDevicePairingOverlay();render();renderSyncPanel();pillIdle();
    toast('Beide kluizen gekoppeld. Stel desgewenst een passkey in via Instellingen.');
  }catch(error){pendingWorkspaceId=old.pendingWorkspaceId;throw error;}
}
async function connectExistingCore(){
  if(!IS_PWA) throw new SyncError('PWA-Core koppelen werkt alleen in de geïnstalleerde app.');
  if(!navigator.onLine) throw new SyncError('Koppelen vereist internet.');
  const workspaceId=$('core-existing-workspace-id')?.value.trim()||'default';
  if(workspaceId!=='default'&&!/^[a-f0-9-]{8,64}$/i.test(workspaceId)) throw new SyncError('De kluiscode heeft geen geldig formaat. Gebruik de volledige code van de andere installatie.');
  if(coreProfiles.some(p=>p.id===workspaceId)) throw new SyncError('Deze administratie staat al in de lijst. Kies haar in plaats van opnieuw te koppelen.');
  const owner=$('core-existing-owner')?.value.trim().replace(/^@/,'')||cfg?.owner||'';
  const repo=$('core-existing-repo')?.value.trim()||cfg?.repo||'';
  let token=$('core-existing-token')?.value.trim()||'';
  if(!token&&cfg) token=await tokenFor(cfg);
  const me=$('core-existing-me')?.value==='p2'?'p2':'p1';
  const name=$('core-existing-name')?.value.trim()||'';
  if(!name) throw new SyncError('Geef deze administratie eerst een naam.');
  if(name.length>60) throw new SyncError('De naam mag maximaal 60 tekens bevatten.');
  if(coreProfiles.some(p=>(p.name||'').toLocaleLowerCase('nl')===name.toLocaleLowerCase('nl'))) throw new SyncError('Er bestaat al een administratie met deze naam. Kies een andere naam.');
  const shared=$('core-existing-s')?.value||'', personal=$('core-existing-e')?.value||'';
  if(!owner||!repo) throw new SyncError('Vul de GitHub-gebruikersnaam en repository in.');
  if(!token) throw new SyncError('Vul je GitHub-token in.');
  if(!shared||!personal) throw new SyncError('Vul het gezamenlijke en je eigen Core-wachtwoord in.');
  await checkPrivateDataRepository(owner,repo,token);
  pendingWorkspaceId=workspaceId;
  await ensureCoreRuntime();
  const result=await coreRuntime.connectExisting({me,passwords:{shared,[`personal-${me}`]:personal},settings:{owner,repo,token}});
  if(!result.complete) throw new SyncError(result.error?.message||'De bestaande PWA-Core-kluis kon niet volledig worden gekoppeld. Je kunt veilig opnieuw proberen.');
  await persistCoreConnection(owner,repo,me,token);
  ui.me=me; saveUi();
  state=result.state;
  coreProfile={version:1,id:workspaceId,workspaceId,name,storageType:'online',owner,repo,me,coreRelease:'v1.6.2',emptySetup:true};
  saveCoreProfile();
  if(pendingDevicePairingNonce){const {markPairingNonceUsed}=await import('./device-pairing.js');markPairingNonceUsed(localStorage,pendingDevicePairingNonce);pendingDevicePairingNonce=null;}
  pendingWorkspaceId=null; localStorage.removeItem(CORE_DRAFT_KEY);
  if(workspaceId==='default') localStorage.setItem(CORE_EMPTY_SETUP_KEY,'1');
  coreMode=true; coreSetupMode=false; coreReady=true; coreConnected=true; corePersistError=''; syncError=''; lastSync=new Date();
  render(); renderSyncPanel(); pillIdle();
  toast('Bestaande PWA-Core-kluis gekoppeld als '+nameOf(me));
}
async function connectLocalCore(){
  if(!coreProfile?.localOnly) throw new SyncError('Deze lokale kluis is al gekoppeld of ontbreekt.');
  if(!navigator.onLine) throw new SyncError('GitHub Sync koppelen vereist internet.');
  const owner=$('core-local-owner')?.value.trim().replace(/^@/,'')||'';
  const repo=$('core-local-repo')?.value.trim()||'';
  let token=$('core-local-token')?.value.trim()||'';
  const me=coreProfile.me;
  const shared=$('core-local-s')?.value||'', personal=$('core-local-e')?.value||'';
  if(!owner||!repo) throw new SyncError('Vul de GitHub-gebruikersnaam en repository in.');
  if(!shared||!personal) throw new SyncError('Vul de twee wachtwoorden van je lokale kluizen in.');
  if(!token&&cfg) token=await tokenFor(cfg);
  if(!token) throw new SyncError('Vul je GitHub-token in.');
  await checkPrivateDataRepository(owner,repo,token);
  await persistCoreConnection(owner,repo,me,token);
  await ensureCoreRuntime();
  const result=await coreRuntime.publishLocal({me,passwords:{shared,[`personal-${me}`]:personal},settings:{owner,repo,token}});
  if(!result.complete){
    coreReady=false; coreConnected=false; state={samen:EMPTY(),eigen:EMPTY()};
    render(); renderSyncPanel(); renderCoreGate();
    const gateError=$('core-gate-err'); if(gateError) gateError.textContent=result.error?.message||'De lokale kluis kon niet volledig worden gepubliceerd.';
    throw new SyncError(result.error?.message||'De lokale kluis kon niet volledig worden gepubliceerd. Je kunt veilig opnieuw proberen.');
  }
  state=result.state;
  coreProfile={...coreProfile,version:1,owner,repo,me,storageType:'online',localOnly:false,coreRelease:'v1.6.2',emptySetup:true};
  saveCoreProfile(); pendingWorkspaceId=null; localStorage.removeItem(CORE_DRAFT_KEY);
  if(coreProfile.workspaceId==='default') localStorage.setItem(CORE_EMPTY_SETUP_KEY,'1');
  coreMode=true; coreReady=true; coreConnected=true; corePersistError=''; syncError=''; lastSync=new Date();
  render(); renderSyncPanel(); pillIdle();
  toast('Je bestaande lokale kluis is gekoppeld aan GitHub Sync.');
}

async function ensureCoreRuntime(){
  const workspaceId=pendingWorkspaceId||coreProfile?.workspaceId||'default';
  if(coreRuntime&&coreRuntimeWorkspaceId===workspaceId) return coreRuntime;
  if(coreRuntime){
    // Vrijgeven is nodig voordat dezelfde workspace later opnieuw wordt geïnstantieerd:
    // de vault-factory bewaakt actieve opslagprefixen tegen dubbele instanties.
    await coreRuntime.dispose();
    coreRuntime=null;
    coreRuntimeWorkspaceId=null;
  }
  const mod=await import('./vastelasten-core.js');
  coreRuntime=mod.createVasteLastenCore({storage:localStorage,kdfIterations:ITER,mergeStore:merge,workspaceId});
  coreRuntimeWorkspaceId=workspaceId;
  return coreRuntime;
}
async function coreSettings(){
  if(!cfg) throw new SyncError('Koppel eerst de bestaande privé-repository.');
  return {owner:cfg.owner,repo:cfg.repo,token:await tokenFor(cfg)};
}
async function replaceCoreToken(){
  if(!cfg) throw new SyncError('De repositorygegevens ontbreken op dit apparaat.');
  if(!navigator.onLine) throw new SyncError('Een GitHub-token herstellen vereist internet.');
  const token=$('core-token')?.value.trim()||'';
  if(!token) throw new SyncError('Plak je nieuwe GitHub-token.');
  let response;
  try{
    response=await fetch('https://api.github.com/repos/'+encodeURIComponent(cfg.owner)+'/'+encodeURIComponent(cfg.repo),{
      method:'GET',cache:'no-store',
      headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}
    });
  }catch(e){throw new SyncError('GitHub is niet bereikbaar. Probeer het later opnieuw.');}
  if(response.status===401) throw new SyncError('Deze GitHub-token is ongeldig of verlopen.');
  if(response.status===403||response.status===404) throw new SyncError('Deze token heeft geen toegang tot de ingestelde privé-repository.');
  if(!response.ok) throw new SyncError('GitHub gaf een foutmelding ('+response.status+').');
  const info=await response.json();
  if(!info.private) throw new SyncError('De gegevensrepository moet privé zijn.');
  await idb('readwrite',store=>{store.delete('githubToken');store.delete('githubTokenKey');});
  cfg={...cfg,token};
  await storeToken(cfg);
  renderCoreGate(); renderSyncPanel();
  toast('GitHub-verbinding hersteld. Ontgrendel daarna je Core-kluizen.');
}
async function ensureLegacyKeysForMigration(passwords){
  if(!cfg) throw new SyncError('Er is geen bestaande GitHub-koppeling.');
  const {requireLegacyEnvelope}=await import('./multi-vault-adapter.js');
  const next={...keys}, salt={...(cfg.salt||{})}, iter={samen:cfgIter(cfg,'samen'),eigen:cfgIter(cfg,'eigen')};
  for(const st of STORES){
    const password=passwords[st];
    if(!password) throw new SyncError(st==='samen'?'Vul het gezamenlijke wachtwoord in.':'Vul je eigen wachtwoord in.');
    const file=fileOf(st);
    const {env}=await readRemote(cfg,file);
    requireLegacyEnvelope({env,file,owner:cfg.owner,repo:cfg.repo});
    const useSalt=env.kdf.salt||salt[st];
    if(!useSalt) throw new SyncError('De bestaande sleutelgegevens ontbreken voor '+(st==='samen'?'het gezamenlijke bestand.':'je eigen bestand.'));
    const useIter=iterOf(env);
    const key=await deriveKey(password,useSalt,useIter);
    try{await openEnv(env,key);}
    catch(e){throw new SyncError(st==='samen'?'Het gezamenlijke wachtwoord klopt niet.':'Je eigen wachtwoord klopt niet.');}
    next[st]=key; salt[st]=useSalt; iter[st]=useIter;
  }
  keys=next; cfg.salt=salt; cfg.iter=iter; delete cfg.pwNew; saveCfg();
  await keySet(KEYN.samen,keys.samen); await keySet(KEYN.eigen,keys.eigen);
}
async function syncLegacyBeforeMigration(){
  if(syncing) throw new SyncError('Er loopt al een synchronisatie. Probeer de migratie zo nog eens.');
  if(!navigator.onLine) throw new SyncError('De eerste migratie vereist internet, zodat de bestaande gegevens eerst veilig kunnen worden gesynchroniseerd.');
  if(timer){clearTimeout(timer);timer=null;}
  syncError='';
  await sync();
  if(timer){clearTimeout(timer);timer=null;}
  if(syncError) throw new SyncError(syncError);
  if(!hasKeys()) throw new SyncError('De bestaande synchronisatie is nog niet ontgrendeld.');
}
async function raiseCoreLegacyBarrier(){
  const {raiseLegacyUpdateBarrier}=await import('./multi-vault-adapter.js');
  return raiseLegacyUpdateBarrier({
    minApp:'3.0.0',
    currentAppVersion:APP_VERSION,
    readLegacy:()=>readRemote(cfg,'samen.json'),
    openLegacy:(env)=>openEnv(env,keys.samen),
    writeLegacy:(next,sha)=>writeRemote(next,sha,cfg,'samen.json',keys.samen,cfg.salt.samen,cfgIter(cfg,'samen')),
    compareVersions:cmpVer,
  });
}
async function migrateToCore(){
  if(!IS_PWA) throw new SyncError('De migratie werkt alleen in de geïnstalleerde PWA.');
  if(!cfg) throw new SyncError('Koppel eerst de bestaande privé-repository.');
  const sharedPassword=$('core-mig-s')?.value||'';
  const personalPassword=$('core-mig-e')?.value||'';
  const passwords={shared:sharedPassword,[`personal-${cfg.me}`]:personalPassword};
  if(!sharedPassword||!personalPassword) throw new SyncError('Vul beide bestaande wachtwoorden in. Deze worden ook de wachtwoorden van de nieuwe Core-kluizen.');
  await ensureCoreRuntime();
  await ensureLegacyKeysForMigration({samen:sharedPassword,eigen:personalPassword});
  const result=await coreRuntime.migrate({
    state,
    getState:()=>state,
    me:cfg.me,
    passwords,
    settings:await coreSettings(),
    legacySync:syncLegacyBeforeMigration,
    raiseBarrier:raiseCoreLegacyBarrier,
  });
  if(!result.complete){
    const reason=result.error?.message||'Een van de kluizen kon niet volledig worden gemigreerd.';
    throw new SyncError(reason+' De bestaande lokale gegevens en legacybestanden zijn behouden. Je kunt de migratie opnieuw proberen.');
  }
  state=result.state;
  coreProfile={version:1,id:'default',workspaceId:'default',name:coreProfile?.name||'Mijn administratie',storageType:'online',owner:cfg.owner,repo:cfg.repo,me:cfg.me,coreRelease:'v1.6.2'};
  saveCoreProfile();
  coreMode=true;
  coreReady=true; coreConnected=true;
  localStorage.removeItem(DKEY); // pas nadat beide Core-kluizen lokaal én remote zijn bevestigd
  corePersistError=''; syncError=''; lastSync=new Date();
  if(timer){clearTimeout(timer);timer=null;}
  render(); renderSyncPanel(); pillIdle();
  toast('PWA-Core is actief. Beide kluizen zijn gemigreerd.');
}
async function initializeEmptyCore(){
  if(!IS_PWA) throw new SyncError('Een nieuwe administratie aanmaken werkt alleen in de geïnstalleerde PWA.');
  const name=$('core-empty-name')?.value.trim()||'';
  if(!name) throw new SyncError('Geef deze administratie eerst een naam.');
  if(name.length>60) throw new SyncError('De naam mag maximaal 60 tekens bevatten.');
  if(coreProfiles.some(p=>(p.name||'').toLocaleLowerCase('nl')===name.toLocaleLowerCase('nl'))) throw new SyncError('Er bestaat al een administratie met deze naam. Kies een andere naam.');
  const storageType=$('core-empty-storage')?.value==='online'?'online':'local';
  const me=$('core-empty-me')?.value==='p2'?'p2':'p1';
  const sharedPassword=$('core-empty-s')?.value||'';
  const personalPassword=$('core-empty-e')?.value||'';
  if(!sharedPassword||!personalPassword) throw new SyncError('Vul het nieuwe gezamenlijke en persoonlijke wachtwoord in.');
  const passwords={shared:sharedPassword,[`personal-${me}`]:personalPassword};
  let workspaceId=pendingWorkspaceId||localStorage.getItem(CORE_DRAFT_KEY)||newWorkspaceId();
  if(coreProfiles.some(p=>p.id===workspaceId)){workspaceId=newWorkspaceId();}
  pendingWorkspaceId=workspaceId;
  localStorage.setItem(CORE_DRAFT_KEY,workspaceId);
  if(storageType==='online'){
    if(!navigator.onLine) throw new SyncError('Een online administratie aanmaken vereist internet.');
    const owner=$('core-empty-owner')?.value.trim().replace(/^@/,'')||'';
    const repo=$('core-empty-repo')?.value.trim()||'';
    const token=$('core-empty-token')?.value.trim()||'';
    if(!owner||!repo) throw new SyncError('Vul de GitHub-gebruikersnaam en privé-repository in.');
    if(!token) throw new SyncError('Vul je GitHub-token in.');
    await checkPrivateDataRepository(owner,repo,token);
    await persistCoreConnection(owner,repo,me,token);
    const result=await (await ensureCoreRuntime()).initializeEmpty({me,passwords,settings:{owner,repo,token}});
    if(!result.complete) throw new SyncError('De online lege start is gestopt bij '+(result.failedDomain||'een van de kluizen')+'. Eerder bevestigde lege kluizen zijn behouden. '+(result.error?.message||''));
    state=result.state; cfg={owner,repo,me,salt:{},iter:{}};
    coreProfile={version:1,id:workspaceId,workspaceId,name,storageType:'online',owner,repo,me,coreRelease:'v1.6.2',emptySetup:true};
    coreConnected=true; lastSync=new Date();
    toast('De nieuwe administratie is online aangemaakt en door GitHub bevestigd.');
  }else{
    cfg=null; localStorage.removeItem(CFGKEY);
    const result=await (await ensureCoreRuntime()).initializeEmptyLocal({me,passwords});
    if(!result.complete) throw new SyncError('De lokale lege start is gestopt bij '+(result.failedDomain||'een van de kluizen')+'. Eerder aangemaakte lege kluizen zijn behouden. '+(result.error?.message||''));
    state=result.state;
    coreProfile={version:1,id:workspaceId,workspaceId,name,storageType:'local',me,coreRelease:'v1.6.2',localOnly:true,emptySetup:true};
    coreConnected=false; lastSync=null;
    toast('De nieuwe lokale administratie is aangemaakt. De gegevens staan alleen op dit apparaat.');
  }
  saveCoreProfile(); pendingWorkspaceId=null; localStorage.removeItem(CORE_DRAFT_KEY);
  if(coreProfile.workspaceId==='default') localStorage.setItem(CORE_EMPTY_SETUP_KEY,'1');
  coreMode=true; coreSetupMode=false; coreReady=true; corePersistError=''; syncError='';
  if(timer){clearTimeout(timer);timer=null;}
  render(); renderSyncPanel(); pillIdle();
}
async function verifyOwnCorePassword(){
  if(!coreRuntime) await ensureCoreRuntime();
  const password=$('core-u-e')?.value||'';
  if(!password) throw new SyncError('Vul je eigen wachtwoord in.');
  const me=cfg?.me||coreProfile?.me||ui.me||'p1';
  const settings=cfg&&!coreProfile?.localOnly&&navigator.onLine?coreSettings():null;
  await coreRuntime.verifyPersonalPassword({me,password,settings});
  pendingPersonalPassword=password;
  coreGateStep='shared';
  renderCoreGate();
  $('core-u-s')?.focus();
}
async function unlockCore(){
  if(!coreRuntime) await ensureCoreRuntime();
  const sharedPassword=$('core-u-s')?.value||'';
  const me=cfg?.me||coreProfile?.me||ui.me||'p1';
  const personalPassword=pendingPersonalPassword;
  const passwords={shared:sharedPassword,[`personal-${me}`]:personalPassword};
  if(!sharedPassword||!personalPassword) throw new SyncError('Vul het gezamenlijke wachtwoord in.');
  syncError='';
  try{
    let next;
    if(navigator.onLine&&cfg&&!coreProfile?.localOnly){
      next=await coreRuntime.unlock({me,passwords,settings:await coreSettings()});
    }else{
      next=await coreRuntime.unlockLocal({me,passwords});
    }
    if(coreProfile?.workspaceId==='default') next=await mergeStagedLegacyState(next,{connectIfOnline:!!(navigator.onLine&&cfg&&!coreProfile?.localOnly)});
    state=next; coreReady=true; coreConnected=!!(navigator.onLine&&cfg&&!coreProfile?.localOnly); corePersistError='';
    coreGateStep='personal'; pendingPersonalPassword='';
    if(shareMyIncome()) saveLocal();
    render(); renderSyncPanel(); pillIdle();
  }catch(error){
    renderCoreGate();
    const box=$('core-gate-err'); if(box) box.textContent=error.message||'Ontgrendelen is mislukt.';
    throw error;
  }
}
async function unlockCoreBiometric(){
  if(!coreRuntime) await ensureCoreRuntime();
  const me=cfg?.me||coreProfile?.me||ui.me||'p1';
  syncError='';
  try{
    let next=await coreRuntime.unlockWithBiometricLocal({me});
    if(coreProfile?.workspaceId==='default') next=await mergeStagedLegacyState(next,{connectIfOnline:false});
    state=next; coreReady=true; coreConnected=false; corePersistError='';
    coreGateStep='personal'; pendingPersonalPassword='';
    if(shareMyIncome()) saveLocal();
    if(navigator.onLine&&cfg&&!coreProfile?.localOnly){
      try{await connectCore();}
      catch(error){syncError=error.message||'Lokaal ontgrendeld; synchroniseren kan later opnieuw.';}
    }
    render(); renderSyncPanel(); pillIdle();
  }catch(error){
    renderCoreGate();
    const box=$('core-gate-err'); if(box) box.textContent=error.message||'Biometrisch ontgrendelen is mislukt.';
    throw error;
  }
}
async function clearCoreStagingAfterSync(){
  if(!coreStagingMerged) return;
  localStorage.removeItem(CORE_STAGING_KEY);
  localStorage.removeItem(DKEY);
  coreStagingMerged=false;
}
async function mergeStagedLegacyState(baseState,{connectIfOnline=true}={}){
  // Een expliciete lege start mag nooit oude lokale data alsnog importeren.
  if(localStorage.getItem(CORE_EMPTY_SETUP_KEY)==='1') return baseState;
  const raw=localStorage.getItem(CORE_STAGING_KEY)||localStorage.getItem(DKEY);
  if(!raw) return baseState;
  let incoming;
  try{incoming=migrateAll(JSON.parse(raw));}
  catch(e){throw new SyncError('Een wijziging uit een nog geopend oud app-tabblad kon niet veilig worden gelezen. De lokale bron is behouden.');}
  if(!incoming) return baseState;
  const merged={samen:merge(baseState.samen,incoming.samen),eigen:merge(baseState.eigen,incoming.eigen)};
  await coreRuntime.persistState(merged);
  await coreRuntime.flushLocal();
  coreStagingMerged=true;
  if(navigator.onLine&&connectIfOnline){
    try{
      const result=await coreRuntime.connect(await coreSettings());
      coreStagingMerged=false;
      localStorage.removeItem(CORE_STAGING_KEY);
      localStorage.removeItem(DKEY);
      return result.state;
    }catch(error){
      syncError=error.message||'De Core-gegevens zijn lokaal bewaard; synchroniseren kan later opnieuw.';
    }
  }
  return merged;
}
async function connectCore(){
  if(!coreReady) throw new SyncError('Ontgrendel eerst de Core-kluizen.');
  const result=await coreRuntime.connect(await coreSettings());
  state=result.state; coreConnected=true; await clearCoreStagingAfterSync(); syncError=''; lastSync=new Date(); render(); renderSyncPanel(); pillIdle();
}
async function enrollCorePasskey(){
  if(!coreReady) throw new SyncError('Ontgrendel eerst beide Core-kluizen.');
  if(coreRuntime.isBiometricEnrolled(cfg.me)) throw new SyncError('Voor beide actieve kluizen is al een passkey ingesteld.');
  await coreRuntime.enrollBiometric();
  renderSyncPanel(); toast('Eén passkey voor beide actieve kluizen ingesteld.');
}
async function relinkCorePasskey(){
  if(!coreReady) throw new SyncError('Ontgrendel eerst beide Core-kluizen met hun wachtwoorden.');
  if(coreRuntime.isBiometricEnrolled(cfg.me)) throw new SyncError('Voor beide actieve kluizen is al een passkey ingesteld.');
  await coreRuntime.enrollExistingBiometric();
  renderSyncPanel(); toast('Bestaande passkey voor beide actieve kluizen gekoppeld.');
}
async function lockCore(){
  clearPairingSecrets();
  if(coreRuntime&&coreReady) await coreRuntime.lock();
  coreReady=false; coreConnected=false; coreGateStep='personal'; pendingPersonalPassword='';
  state={samen:EMPTY(),eigen:EMPTY()};
  render(); renderSyncPanel();
}

async function resetLocalCoreForSetup(){
  if(!coreProfile) throw new SyncError('Kies eerst de administratie die je lokaal wilt herstellen.');
  if(!window.confirm('Alleen de drie lokale Core-kluizen en de passkey-koppeling van “'+(coreProfile.name||'deze administratie')+'” op dit apparaat worden verwijderd. Andere administraties, GitHub-bestanden en gegevens op andere apparaten blijven staan. Doorgaan?')) return;
  await ensureCoreRuntime();
  await coreRuntime.resetLocalVaults();
  await coreRuntime.dispose();
  const wasLocalOnly=!!coreProfile.localOnly;
  if(wasLocalOnly) coreProfiles=coreProfiles.filter(p=>p.id!==coreProfile.id);
  else coreProfiles=coreProfiles.map(p=>p.id===coreProfile.id?{...p,needsReconnect:true}:p);
  localStorage.setItem(CORE_PROFILES_KEY,JSON.stringify(coreProfiles));
  localStorage.setItem(CORE_ACTIVE_KEY,'__chooser__');
  localStorage.removeItem(CORE_MODE_KEY);
  if(coreProfile.workspaceId==='default'){
    localStorage.removeItem(CORE_EMPTY_SETUP_KEY);
    localStorage.removeItem(CORE_STAGING_KEY);
  }
  localStorage.removeItem(CFGKEY);
  coreProfile=null; coreMode=false; coreSetupMode=true; cfg=null; vaultChoiceDismissed=false;
  coreRuntime=null; coreRuntimeWorkspaceId=null; pendingWorkspaceId=null; localStorage.removeItem(CORE_DRAFT_KEY);
  coreReady=false; coreConnected=false; corePersistError=''; syncError='';
  state={samen:EMPTY(),eigen:EMPTY()};
  renderCoreGate(); renderSyncPanel();
}
async function downloadRejectedCoreVault(){
  const profile=coreProfile;
  const person=profile?.me;
  const scope=$('core-recovery-scope')?.value;
  const field=$('core-recovery-password');
  const password=field?.value||'';
  if(coreReady||!profile||!password) throw new SyncError('Vul het wachtwoord van de gekozen kluis in.');
  const button=$('core-recovery-download');
  const message=$('core-recovery-err');
  field.value='';
  try{
    const runtime=await ensureCoreRuntime();
    if(coreReady||coreProfile!==profile) throw new SyncError('De actieve administratie is gewijzigd.');
    const envelope=await runtime.exportRejectedVault({person,scope,password});
    if(coreReady||coreProfile!==profile||coreRuntime!==runtime) throw new SyncError('De actieve administratie is gewijzigd.');
    const file=scope==='shared'?'vaste-lasten-herstel-gezamenlijk.json':'vaste-lasten-herstel-eigen.json';
    download(file,new Blob([JSON.stringify(envelope,null,2)],{type:'application/json'}));
    if(message) message.textContent='Versleutelde herstelkopie gedownload.';
  }finally{
    if(button){button.disabled=false; button.textContent='Herstelkopie downloaden';}
  }
}

function coreRecoveryHtml(){
  return '<details class="core-token-details"><summary>Herstelkopie bij ongeldige kluisinhoud</summary>'+
    '<p class="hint">Download de bestaande versleutelde kopie als een kluis door ongeldige inhoud gesloten blijft.</p>'+
    '<div class="field"><label for="core-recovery-scope">Kies kluis</label><select id="core-recovery-scope">'+
    '<option value="shared">Gezamenlijke kluis</option><option value="personal">Jouw persoonlijke kluis</option></select></div>'+
    '<div class="field"><label for="core-recovery-password">Wachtwoord van de gekozen kluis</label>'+
    '<input id="core-recovery-password" type="password" autocomplete="current-password"></div>'+
    '<div class="err" role="status" id="core-recovery-err"></div>'+
    '<button type="button" class="btn" id="core-recovery-download">Herstelkopie downloaden</button></details>';
}

function renderCoreGate(){
  const firstStart=coreSetupMode||(!coreMode&&!cfg);
  if(!coreSetupMode&&((coreMode&&coreReady)||(!coreMode&&cfg)||(firstStart&&vaultChoiceDismissed))){
    document.querySelectorAll('body > *').forEach(node=>{node.inert=false;});
    $('coreGate')?.remove(); return;
  }
  let gate=$('coreGate');
  if(!gate){
    gate=document.createElement('div'); gate.id='coreGate';
    gate.className='core-gate-overlay screen-center';
    document.body.appendChild(gate);
  }
  const me=cfg?.me||coreProfile?.me||ui.me||'p1';
  const passkeyEnrolled=!!(coreRuntime&&coreRuntime.isBiometricEnrolled(me));
  const biometricControls=passkeyEnrolled&&coreGateStep==='personal'
    ?'<button class="btn btn-primary btn-block primary" id="core-biometric">Ontgrendel met Face ID / passkey</button><div class="divider"><span>of</span></div>':'';
  const passwordControls=coreGateStep==='personal'
    ?'<div class="field"><label for="core-u-e">Eigen wachtwoord</label><input id="core-u-e" type="password" autocomplete="current-password"></div>'+
      '<div class="err" id="core-gate-err"></div><button class="btn btn-block" id="core-personal-verify">Ontgrendelen</button>'
    :'<p class="note">Je eigen wachtwoord klopt. Vul nu het gezamenlijke wachtwoord in.</p>'+
      '<div class="field"><label for="core-u-s">Gezamenlijk wachtwoord</label><input id="core-u-s" type="password" autocomplete="current-password"></div>'+
      '<div class="err" id="core-gate-err"></div><button class="btn btn-block" id="core-unlock">Ontgrendelen</button><button class="btn btn-small btn-ghost" id="core-gate-back">Terug</button>';
  gate.innerHTML='<section class="auth-card core-gate-card"><img src="./icon-192.png" alt="" class="auth-logo" width="72" height="72"><h1>Vaste Lasten</h1>'+
    (firstStart?'<p class="muted">Je gegevens worden versleuteld op dit apparaat bewaard en kunnen via je eigen private GitHub-repository synchroniseren.</p>'+coreWorkspaceChooserHtml()+'<div class="segmented" role="tablist" aria-label="Gegevenskluis"><button type="button" role="tab" aria-selected="'+(coreSetupTab==='new')+'" data-vl-setup="new">Nieuw beginnen</button><button type="button" role="tab" aria-selected="'+(coreSetupTab==='link')+'" data-vl-setup="link">Bestaande koppelen</button></div><div class="vl-auth-form"'+(coreSetupTab==='link'?'':' hidden')+'>'+coreFirstStartConnectHtml()+'</div><div class="vl-auth-form"'+(coreSetupTab==='new'?'':' hidden')+'>'+coreEmptySetupHtml()+'</div>'+'<div class="btns"><button class="btn" id="core-vault-existing">Oude synchronisatie-instellingen openen</button>'+(coreSetupMode&&coreProfile?'<button class="btn danger" id="core-reset-local">Lokale kluizen van deze administratie vervangen</button>':'')+'</div>' : '<p class="muted">'+esc(coreProfile?.name||'Mijn administratie')+'</p>')+
    ((!firstStart&&(cfg||coreProfile?.localOnly))?biometricControls+'<div class="vl-auth-form stack">'+passwordControls+'</div>'+
      '<div class="btns"><button class="btn btn-small btn-ghost" id="core-vault-setup">Kies kluis</button><button class="btn btn-small btn-ghost" id="core-new-workspace">Nieuwe kluis</button></div>'+
      coreRecoveryHtml()+
      (cfg&&!coreProfile?.localOnly?'<details class="core-token-details"><summary>GitHub-token opnieuw invoeren</summary><p class="hint">Nodig na een nieuwe installatie of als je token is verlopen. De token wordt versleuteld in de lokale beveiligde opslag bewaard.</p><div class="field"><label for="core-token">GitHub-token</label><input id="core-token" type="password" autocomplete="off" spellcheck="false"></div><div class="err" id="core-token-err"></div><button class="btn" id="core-token-save">Verbinding herstellen</button></details>':'')
      :(firstStart?'':'<p class="note">De Core-kluizen zijn aanwezig, maar de lokale repository-instellingen ontbreken. Herstel eerst de koppeling.</p>'))+
    '</section>';
  document.querySelectorAll('body > *').forEach(node=>{if(node!==gate)node.inert=true;});
}

/* ---------- wachtwoord wijzigen (2.24.0) ----------
   Het bestand in GitHub wordt opnieuw versleuteld met het nieuwe wachtwoord en een nieuwe salt. Andere apparaten zien de nieuwe salt
   bij het synchroniseren en vragen dan één keer om het nieuwe wachtwoord. De oude sleutel blijft op dit apparaat bewaard voor de geschiedenis. */
let pwc={open:false,st:'samen'};
const otherOf=p=>p==='p1'?'p2':'p1';
function pwHtml(){
  if(!pwc.open) return '';
  const s=pwc.st==='samen', w=s?'gezamenlijk wachtwoord':'eigen wachtwoord';
  const seg='<div class="field"><div class="seg" role="radiogroup" aria-label="Welk wachtwoord">'+[['samen','Gezamenlijk'],['eigen','Jouw eigen']].map(([v,n])=>
    '<input type="radio" name="pw-st" id="pw-st-'+v+'" value="'+v+'"'+(pwc.st===v?' checked':'')+'><label for="pw-st-'+v+'">'+n+'</label>').join('')+'</div></div>';
  return '<div class="hist pwc" id="pwBox"><h4>Wachtwoord wijzigen</h4>'+seg+
    fieldHtml('c-old','Huidig '+w,'type="password" autocomplete="current-password"')+
    fieldHtml('c-n1','Nieuw '+w,PW)+fieldHtml('c-n2','Herhaal nieuw '+w,PW)+
    '<p class="hint">'+(s?'Na het wijzigen vult '+esc(nameOf(otherOf(cfg.me)))+' het nieuwe wachtwoord één keer in op elk apparaat, en jij op je andere apparaten. Spreek het dus samen af.'
      :'Alleen voor jou; kies een ander wachtwoord dan het gezamenlijke. Je andere apparaten vragen daarna één keer om het nieuwe wachtwoord.')+
    ' Minstens 12 tekens; een wachtzin van vier losse woorden is sterk en makkelijk te onthouden.</p>'+
    '<div class="err" id="c-err"></div><div class="btns"><button class="btn" id="pw-close">Annuleren</button><button class="btn primary" id="pw-save"'+(pwc.busy?' disabled>Bezig met wijzigen…':'>Wachtwoord wijzigen')+'</button></div></div>';
}
async function changePw(){
  const st=pwc.st, s=st==='samen', other=s?'eigen':'samen', old=$('c-old').value, n1=$('c-n1').value, n2=$('c-n2').value;
  if(coreMode){
    if(!coreReady) throw new SyncError('Ontgrendel eerst de Core-kluizen.');
    if(!navigator.onLine) throw new SyncError('Een Core-wachtwoord wijzigen vereist internet.');
    if(!old) throw new SyncError('Vul je huidige '+(s?'gezamenlijke':'eigen')+' wachtwoord in.');
    checkPw(n1,n1,s?'gezamenlijk wachtwoord':'eigen wachtwoord');
    if(n1!==n2) throw new SyncError('De twee nieuwe wachtwoorden zijn niet gelijk.');
    if(n1===old) throw new SyncError('Het nieuwe wachtwoord is gelijk aan het huidige. Kies een ander wachtwoord.');
    await connectCore();
    const id=s?'shared':`personal-${cfg.me}`;
    await coreRuntime.changePassword(id,old,n1);
    state=coreRuntime.getState(); pwc={open:false,st:'samen'}; syncError=''; corePersistError='';
    lastSync=new Date(); render(); renderSyncPanel(); pillIdle();
    toast(s?'Gezamenlijk Core-wachtwoord gewijzigd':'Eigen Core-wachtwoord gewijzigd');
    return;
  }
  if(!old) throw new SyncError('Vul je huidige '+(s?'gezamenlijke':'eigen')+' wachtwoord in.');
  checkPw(n1,n1,s?'gezamenlijk wachtwoord':'eigen wachtwoord');
  if(n1!==n2) throw new SyncError('De twee nieuwe wachtwoorden zijn niet gelijk.');
  if(n1===old) throw new SyncError('Het nieuwe wachtwoord is gelijk aan het huidige. Kies een ander wachtwoord.');
  if(!navigator.onLine) throw new SyncError('offline');
  if(needVer) throw new SyncError('Werk de app eerst bij (tik op Nu bijwerken bovenaan) en wijzig daarna je wachtwoord.');
  if(timer){clearTimeout(timer); timer=null;}
  await sync();                                       // eerst alles wegschrijven en ophalen
  if(!hasKeys()||!cfg) throw new SyncError('Het wachtwoord is intussen gewijzigd. Ontgrendel eerst met het nieuwe wachtwoord.');
  if(syncError) throw new SyncError(syncError);
  const file=fileOf(st), oldKey=await deriveKey(old,cfg.salt[st],cfgIter(cfg,st));
  /* het nieuwe wachtwoord mag niet het andere wachtwoord zijn: dan kan je partner je eigen lasten lezen, of andersom */
  const o=await readRemote(cfg,fileOf(other));
  if(o.env){let same=true; try{await openEnv(o.env,await deriveKey(n1,o.env.kdf.salt,iterOf(o.env)));}catch(e){same=false;}
    if(same) throw new SyncError(s?'Dit is je eigen wachtwoord. Kies voor jullie gezamenlijke lasten een ander wachtwoord.':'Dit is het gezamenlijke wachtwoord. Kies voor je eigen lasten een ander wachtwoord.');}
  const salt=newSalt(), key=await deriveKey(n1,salt,ITER);
  for(let attempt=0;attempt<4;attempt++){
    const {env,sha}=await readRemote(cfg,file);
    let remote=EMPTY();
    if(env){
      if(env.kdf.salt!==cfg.salt[st]) throw new SyncError('Het wachtwoord is intussen op een ander apparaat gewijzigd. Synchroniseer en ontgrendel eerst met dat wachtwoord.');
      try{remote=await openEnv(env,oldKey);}catch(e){throw new SyncError('Je huidige '+(s?'gezamenlijke':'eigen')+' wachtwoord klopt niet.');}
      if(remote.minApp&&cmpVer(remote.minApp,APP_VERSION)>0){needVer=remote.minApp; showNeed(); throw new SyncError('Werk de app eerst bij (tik op Nu bijwerken bovenaan) en wijzig daarna je wachtwoord.');}
    }
    const before=canonStore(state[st]);
    state[st]=merge(state[st],remote);
    if(canonStore(state[st])!==before){saveLocal(); render();}
    if(await writeRemote(withoutExamples(state[st]),sha,cfg,file,key,salt,ITER)){
      if(keys[st]) await keySet(oldKeyName(cfg.salt[st]),keys[st]);
      cfg.salt[st]=salt; cfg.iter={...(cfg.iter||{}),[st]:ITER}; keys[st]=key; if(cfg.pwNew) delete cfg.pwNew[st]; saveCfg(); await keySet(KEYN[st],key);
      pwc={open:false,st:'samen'}; lastSync=new Date(); syncError=''; pillIdle(); renderSyncPanel();
      toast(s?'Gezamenlijk wachtwoord gewijzigd':'Eigen wachtwoord gewijzigd');
      return;
    }
  }
  throw new SyncError('Wijzigen lukte niet, omdat er steeds tegelijk iets veranderde. Probeer het opnieuw.');
}
/* ---------- vorige versie terughalen uit de geschiedenis in GitHub (2.21.0) ----------
   Elke synchronisatie is een commit in de data-repository. Een oude versie wordt teruggezet als nieuwste wijziging,
   zodat hij bij het samenvoegen wint, ook op de andere apparaten. Namen, verdeling, inkomen en loondag blijven zoals ze nu zijn. */
let hist={open:false,st:'samen',list:null,err:'',busy:false,armed:null};
const histDate=d=>{const t=new Date(d); return t.toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long'})+(t.getFullYear()!==new Date().getFullYear()?' '+t.getFullYear():'')+' om '+t.toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'});};
function histHtml(){
  if(!hist.open) return '';
  const seg='<div class="field"><div class="seg" role="radiogroup" aria-label="Welke lasten">'+[['samen','Gezamenlijke lasten'],['eigen','Jouw eigen lasten']].map(([v,n])=>
    '<input type="radio" name="h-st" id="h-st-'+v+'" value="'+v+'"'+(hist.st===v?' checked':'')+'><label for="h-st-'+v+'">'+n+'</label>').join('')+'</div></div>';
  let body='';
  if(hist.busy) body='<p class="note">Geschiedenis ophalen…</p>';
  else if(hist.err) body='<div class="err">'+esc(hist.err)+'</div>';
  else if(hist.list&&!hist.list.length) body='<p class="note">Er is nog geen geschiedenis.</p>';
  else if(hist.list) body='<ul class="hist-list">'+hist.list.map((c,n)=>'<li><span>'+esc(histDate(c.date))+'</span>'+(n===0?'<span class="chip eigen">Huidige versie</span>':
    '<button class="btn'+(hist.armed===c.sha?' armed':'')+'" data-restore="'+esc(c.sha)+'">'+(hist.armed===c.sha?'Zeker weten? Tik nogmaals':'Herstel')+'</button>')+'</li>').join('')+'</ul>';
  return '<div class="hist" id="histBox"><h4>Vorige versie herstellen</h4><p class="note">Elke synchronisatie bewaart een versie in GitHub. Kies een moment om je lasten, afvinkjes, categorieën, verrekeningen en scenario\'s terug te zetten zoals ze toen waren. Namen, verdeling, inkomen en loondag blijven zoals ze nu zijn. Je huidige versie blijft in de geschiedenis staan, dus je kunt dit ongedaan maken.</p>'+
    seg+body+'<div class="btns"><button class="btn" id="h-close">Sluiten</button></div></div>';
}
async function loadHist(){
  hist={...hist,open:true,list:null,err:'',busy:true,armed:null}; renderSyncPanel();
  try{
    if(timer){clearTimeout(timer); timer=null;}
    if(coreMode) await connectCore(); else await sync();   // eerst de laatste wijzigingen veilig synchroniseren
    const historyPath=coreMode?corePathFor(hist.st):fileOf(hist.st);
    const r=await gh('GET','/repos/'+encodeURIComponent(cfg.owner)+'/'+encodeURIComponent(cfg.repo)+'/commits?path='+encodeURIComponent(historyPath)+'&per_page=30',null,cfg);
    if(!r.ok) throw new SyncError('De geschiedenis kon niet worden opgehaald ('+r.status+'). Probeer het later opnieuw.');
    hist.list=(await r.json()).map(c=>({sha:c.sha,date:c.commit&&(c.commit.committer||c.commit.author).date}));
  }catch(e){hist.err=e.message==='offline'?'Je bent offline. De geschiedenis staat in GitHub; probeer het opnieuw als je online bent.':e.message;}
  hist.busy=false; renderSyncPanel();
}
/* een oude versie als nieuwste: alles krijgt de tijd van nu, en wat er sindsdien bij kwam wordt verwijderd */
function asNewest(old,cur,t){
  const out=JSON.parse(JSON.stringify(old));
  out.items=out.items.filter(i=>!i.example).map(i=>({...i,u:t}));
  const ids=new Set(out.items.map(i=>i.id));
  out.del={...cur.del,...(old.del||{})};
  for(const i of cur.items) if(!ids.has(i.id)&&!i.example) out.del[i.id]=t;
  for(const id of ids) delete out.del[id];
  out.paid={};
  for(const k of new Set([...Object.keys(old.paid||{}),...Object.keys(cur.paid||{})])){
    const o=(old.paid||{})[k]||{}, c=(cur.paid||{})[k]||{}; out.paid[k]={};
    for(const id of new Set([...Object.keys(o),...Object.keys(c)])) out.paid[k][id]=o[id]?{...o[id],u:t}:{...c[id],p:false,u:t};
  }
  for(const k of ['cats','settle','scen']){
    if(!old[k]&&!cur[k]) continue;
    const o={}; for(const id in (old[k]||{})) o[id]={...old[k][id],u:t};
    for(const id in (cur[k]||{})) if(!o[id]) o[id]=k==='cats'&&BASE_CATS.some(b=>b.id===id)?{id,u:t}:{...cur[k][id],del:true,u:t};
    out[k]=o;
  }
  for(const k of ['meta','inc','prof']){ if(cur[k]!==undefined) out[k]=cur[k]; else delete out[k]; }
  out.minApp=MERGE.minApp(old.minApp,cur.minApp);
  if(cur.schema>=3) out.schema=Math.max(old.schema||0,cur.schema);
  if(old.monthClosures||cur.monthClosures)
    out.monthClosures=globalThis.VasteLastenMonthClose.merge(old.monthClosures,cur.monthClosures);
  return out;
}
async function restoreFrom(sha){
  const st=hist.st, c=hist.list.find(x=>x.sha===sha);
  if(coreMode){
    if(!coreReady) throw new SyncError('Ontgrendel eerst de Core-kluizen.');
    if(!navigator.onLine) throw new SyncError('Herstellen uit de geschiedenis vereist internet.');
    const id=st==='samen'?'shared':`personal-${cfg.me}`;
    const {env}=await readCoreRemote(cfg,corePathFor(st),sha);
    if(!env) throw new SyncError('Deze Core-versie bestaat niet meer in GitHub.');
    await coreRuntime.restoreDomain(id,env,(old,cur,t)=>asNewest(old,cur,t));
    state=coreRuntime.getState(); hist={...hist,open:false,armed:null}; render(); renderSyncPanel();
    toast('Core-kluis teruggezet naar '+histDate(c.date));
    return;
  }
  const {env}=await readRemote(cfg,fileOf(st),sha);
  if(!env) throw new SyncError('Deze versie bestaat niet meer in GitHub.');
  /* een versie van vóór een wachtwoordwijziging: gebruik de oude sleutel als dit apparaat die nog heeft (2.24.0) */
  const k=env.kdf.salt===cfg.salt[st]?keys[st]:await keyGet(oldKeyName(env.kdf.salt));
  if(!k) throw new SyncError('Deze versie is van vóór een wachtwoordwijziging. Dit apparaat is pas daarna gekoppeld en kan hem niet ontsleutelen. Kies een latere versie, of herstel hem op een apparaat dat al eerder gekoppeld was.');
  let old; try{old=await openEnv(env,k);}catch(e){throw new SyncError('Deze versie kan niet worden ontsleuteld.');}
  if(old.minApp&&cmpVer(old.minApp,APP_VERSION)>0) throw new SyncError('Deze versie is opgeslagen met een nieuwere versie van de app. Werk eerst bij.');
  state[st]=asNewest(old,state[st],Date.now()); saveLocal(); _cats=null;
  if(timer){clearTimeout(timer); timer=null;}
  hist={...hist,open:false,armed:null}; render(); renderSplitPanel(); await sync();
  toast('Teruggezet naar '+histDate(c.date));
}
async function unlink(){
  cfg=null; keys={samen:null,eigen:null}; syncError=''; pwc={open:false,st:'samen'}; saveCfg(); await keyClear();
  pillIdle(); renderSyncPanel(); renderSplitPanel(); toast('Ontkoppeld op dit apparaat');
}

/* ================= events ================= */
const TABS=['overzicht','maand','lasten','inzicht','instellingen'];
function showTab(name){
  if(!TABS.includes(name)) name='overzicht';
  if(name==='instellingen'&&ui.tab!==name&&coreMode){vlSettingsPage=null;applySetLayout();}
  ui.tab=name;
  document.querySelectorAll('.tab').forEach(t=>t.setAttribute('aria-selected',String(t.dataset.tab===name)));
  $('pTitle').textContent=$('t-'+name).querySelector('span').textContent;
  TABS.forEach(t=>$('v-'+t).hidden=t!==name);
  // het filter staat bij Maand naast de maandkiezer, bij Overzicht en Lasten bovenaan; bij de instellingen doet het niets
  const f=$('filters'), home=name==='maand'?document.querySelector('#v-maand .month'):$('fslot-'+name);
  if(home&&name==='maand'){ if(home.nextElementSibling!==f) home.after(f); } else if(home&&f.parentNode!==home) home.appendChild(f);
  f.hidden=name==='instellingen';
  updatePrivacyView();
}
function updatePrivacyView(){
  const hidden=amountsHidden();
  $('privacyToggle').textContent=hidden?'Bedragen tonen':'Bedragen verbergen';
  $('privacyStatus').hidden=!hidden;
  if(!hidden) return;
  const month=ui.tab==='maand', period=month?view:today();
  $('privacyMonthNav').hidden=!month;
  $('privacyLock').hidden=!coreMode||!coreReady;
  const summary=month||ui.tab==='overzicht'?MONTHS[period.m]+' '+period.y:$('pTitle').textContent;
  $('privacySummary').textContent=summary;
}
$('privacyToggle').onclick=()=>{
  ui.privateAmounts=!amountsHidden();
  document.documentElement.toggleAttribute('data-private-amounts',amountsHidden());
  $('privacyError').hidden=true;
  if(amountsHidden()){
    closeForm(); closeScen(); closeAmt();
  }
  saveUi(); render();
};
$('privacyPrev').onclick=()=>{view=prevYM(view.y,view.m);updatePrivacyView();};
$('privacyNext').onclick=()=>{view=nextYM(view.y,view.m);updatePrivacyView();};
$('privacyLock').onclick=async()=>{
  const error=$('privacyError');
  error.hidden=true;
  try{await lockCore();}
  catch{
    error.textContent='Vergrendelen is niet gelukt. Probeer het opnieuw.';
    error.hidden=false;
  }
};
document.addEventListener('click',event=>{
  if(!amountsHidden()||event.target.closest('#privacyToolbar,#privacyStatus,#coreGate,.tabs,#sideTog')) return;
  event.preventDefault(); event.stopImmediatePropagation();
},true);
document.addEventListener('submit',event=>{
  if(!amountsHidden()||event.target.closest('#coreGate')) return;
  event.preventDefault(); event.stopImmediatePropagation();
},true);
function toTop(){ if(window.scrollY>0) window.scrollTo({top:0}); }
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('.tab'); if(!b) return;
  const same=b.dataset.tab===ui.tab; showTab(b.dataset.tab);
  if(window.matchMedia('(max-width:699.98px), (min-width:700px) and (max-width:999.98px) and (max-height:699px)').matches&&(!same||window.scrollY>0)) window.scrollTo({top:0,behavior:same?'smooth':'auto'});});
/* sneltoetsen voor laptop */
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||!$('scrim').hidden) return;
  const t=e.target;
  if(t&&t.id==='l-q'&&e.key==='Escape'){t.value=''; lq=''; renderLasten(shown()); t.blur(); return;}
  if(t&&(t.isContentEditable||/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName))) return;
  const k=e.key;
  if(amountsHidden()){
    if(/^[1-5]$/.test(k)){showTab(TABS[+k-1]);toTop();}
    return;
  }
  if(k==='n'||k==='N'){e.preventDefault(); openForm(null);}
  else if(k==='/'){e.preventDefault(); showTab('lasten'); $('l-q').focus();}
  else if(k==='ArrowLeft'&&ui.tab==='maand'){e.preventDefault(); $('prev').click();}
  else if(k==='ArrowRight'&&ui.tab==='maand'){e.preventDefault(); $('next').click();}
  else if(/^[1-5]$/.test(k)){showTab(TABS[+k-1]); toTop();}
  else if(k==='['&&WIDE.matches){e.preventDefault(); toggleSide();}
});
$('l-q').addEventListener('input',e=>{lq=e.target.value; renderLasten(shown());});
$('syncPanel').addEventListener('input',e=>{if(METER.includes(e.target.id)) updateMeter(e.target.id);});
$('vlSecurityPanel').addEventListener('input',e=>{if(METER.includes(e.target.id)) updateMeter(e.target.id);});
$('l-sort').addEventListener('change',e=>{ui.sort=e.target.value; saveUi(); renderLasten(shown());});
$('filters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]'); if(!b) return; ui.filter=b.dataset.filter; saveUi(); render();});
$('prev').onclick=()=>{view.m--; if(view.m<0){view.m=11;view.y--;} render();};
$('next').onclick=()=>{view.m++; if(view.m>11){view.m=0;view.y++;} render();};
$('thisMonth').onclick=()=>{const T=today(); view={y:T.y,m:T.m}; render();};
$('verBtn').onclick=()=>{newVersion?applyUpdate():showVersionInfo();};
$('syncPill').onclick=()=>{showTab('instellingen'); openGroup('sync'); $('syncPanel').scrollIntoView({behavior:'smooth',block:'start'});};

function appBackupSnapshot(){
  const clean=st=>{
    const value=structuredClone(state[st]);
    delete value.schema; delete value.domain; delete value.__pwaSync; delete value.monthClosures;
    if(st==='samen') delete value.scen;
    return value;
  };
  return {v:2,samen:clean('samen'),eigen:clean('eigen')};
}
let unlinkArmed=false;
document.addEventListener('click',e=>{
  const setupTab=e.target.closest('[data-vl-setup]');
  if(setupTab){coreSetupTab=setupTab.dataset.vlSetup;renderCoreGate();return;}
  const workspacePick=e.target.closest('[data-workspace-select]');
  if(workspacePick){selectCoreProfile(workspacePick.dataset.workspaceSelect);return;}
  const eye=e.target.closest('[data-eye]');
  if(eye){const inp=$(eye.dataset.eye), show=inp.type==='password'; inp.type=show?'text':'password';
    eye.setAttribute('aria-pressed',String(show)); eye.setAttribute('aria-label',eye.getAttribute('aria-label').replace(show?'Toon':'Verberg',show?'Verberg':'Toon')); inp.focus(); return;}
  const cp=e.target.closest('[data-catpick]');
  if(cp){const id=cp.dataset.catpick; catPickOpen=catPickOpen===id?null:id; renderLasten(shown());
    const r=document.querySelector('#catPick input:checked'); if(r) r.focus(); return;}
  if(catPickOpen&&!e.target.closest('#catPick')) closeCatPick();
  if(e.target.closest('#needBtn')){checkUpdate(true).then(applyUpdate); return;}
  if(needVer&&e.target.closest('[data-toggle],[data-add],[data-edit],[data-amt],[data-scen],#addBtn,#addBtn2')){e.stopImmediatePropagation(); e.preventDefault(); needToast(); return;}
  const close=e.target.closest('[data-month-close]');
  if(close){changeMonthClosure(close);return;}
  const t=e.target.closest('[data-toggle]');
  if(t){const f=findItem(t.dataset.toggle); if(!f) return;
    const k=t.dataset.key||mkey(view.y,view.m), P=state[f.st].paid;
    if(!editablePayment(f.st,k)) return;
    setPaid(f,k,!(P[k]&&P[k][f.item.id]&&P[k][f.item.id].p)); save(); render(); return;}
  if(e.target.closest('[data-add]')){openForm(null); return;}
  const scb=e.target.closest('[data-scen]'); if(scb){openScen(scb.dataset.scen||null); return;}
  const am=e.target.closest('[data-amt]');
  if(am){
    const item=findItem(am.dataset.amt);
    if(item&&editablePayment(item.st,am.dataset.key)) openAmt(am.dataset.amt,am.dataset.key);
    return;
  }
  const ed=e.target.closest('[data-edit]'); if(ed){const f=findItem(ed.dataset.edit); if(f) openForm(f); return;}
  const go=e.target.closest('[data-goto]'); if(go){const T=today(); view={y:T.y,m:T.m}; showTab(go.dataset.goto); render(); toTop(); return;}
  const bar=e.target.closest('[data-month]'); if(bar){view={y:today().y,m:+bar.dataset.month}; showTab('maand'); render(); toTop(); return;}
  const id=e.target.id;
  if(id==='clearEx'){STORES.forEach(st=>state[st].items=state[st].items.filter(i=>!i.example)); save(); render(); toast('Voorbeelden gewist');}
  if(id==='copyBk'){const txt=JSON.stringify(appBackupSnapshot());
    const fb=()=>{$('bkText').value=txt;$('bkText').select();toast('Back-up staat in het tekstvak, kopieer hem daar');};
    try{navigator.clipboard.writeText(txt).then(()=>toast('Back-up gekopieerd'),fb);}catch(err){fb();}}
  if(id==='dlBk') deliver('vaste-lasten-'+new Date().toISOString().slice(0,10)+'.json',new Blob([JSON.stringify(appBackupSnapshot(),null,2)],{type:'application/json'}),'Back-up');
  if(id==='restoreBk') restore($('bkText').value);
  if(id==='installBtn'&&installEvt){installEvt.prompt();installEvt=null;render();}
  if(id==='m-save') saveSplit();
  if(id==='i-save') saveIncome();
  if(id==='p-save') savePayday();
  if(id==='x-xlsx') exportXlsx();
  if(id==='x-csv') exportCsv();
  if(id==='settleBtn'){
    const b=e.target;
    if(!b.classList.contains('armed')){b.classList.add('armed','danger'); b.textContent='Zeker weten? Tik nogmaals'; return;}
    const sid=uid(); state.samen.settle=state.samen.settle||{};
    state.samen.settle[sid]={id:sid,from:b.dataset.from,to:b.dataset.to,a:Math.round(+b.dataset.a*100)/100,u:Date.now()};
    save(); render(); toast('Verrekend'); return;
  }
  const us=e.target.closest('[data-unsettle]');
  if(us){const s=state.samen.settle[us.dataset.unsettle]; if(s){state.samen.settle[us.dataset.unsettle]={...s,del:true,u:Date.now()}; save(); render(); toast('Verrekening ongedaan gemaakt');} return;}
  if(catAction(e)) return;
  if(e.target.closest('[data-update]')) applyUpdate();
  if(id==='s-next1') busy(id,'Controleren…',next1);
  if(id==='s-next2') busy(id,'Controleren…',next2);
  if(id==='s-linkNew') busy(id,'Bezig met koppelen…',linkNew);
  if(id==='s-linkJoin') busy(id,'Bezig met koppelen…',linkJoin);
  if(id==='s-unlock') busy(id,'Controleren…',unlock);
  if(id==='core-empty-setup') busy(id,'Kluizen controleren…',initializeEmptyCore,'core-empty-err');
  if(id==='core-existing-connect') busy(id,'PWA-Core koppelen…',connectExistingCore,'core-existing-err');
  if(id==='core-pair-create') busy(id,'QR-code maken…',createDevicePairingQr,'core-pair-err');
  if(id==='core-pair-scan') startDevicePairingScanner().catch(err=>toast(err.message||'QR-scanner kon niet starten.'));
  if(id==='core-local-connect') busy(id,'GitHub Sync koppelen…',connectLocalCore,'core-local-err');
  if(id==='core-vault-setup'){
    coreSetupTab='link';
    coreGateStep='personal'; pendingPersonalPassword='';
    coreSetupMode=true;
    renderCoreGate();
  }
  if(id==='core-new-workspace'){
    coreSetupTab='new';
    coreGateStep='personal'; pendingPersonalPassword='';
    coreSetupMode=true;
    renderCoreGate();
    $('coreEmptySetup')?.scrollIntoView({behavior:'smooth',block:'start'});
  }
  if(id==='core-recovery-download') busy(id,'Controleren…',downloadRejectedCoreVault,'core-recovery-err');
  if(id==='core-personal-verify') busy(id,'Controleren…',verifyOwnCorePassword,'core-gate-err');
  if(id==='core-gate-back'){
    coreGateStep='personal'; pendingPersonalPassword='';
    renderCoreGate();
    $('core-u-e')?.focus();
  }
  if(id==='core-reset-local') busy(id,'Lokale kluizen wissen…',resetLocalCoreForSetup);
  if(id==='core-vault-existing'){
    vaultChoiceDismissed=true;
    document.querySelectorAll('body > *').forEach(node=>{node.inert=false;});
    $('coreGate')?.remove();
    showTab('instellingen'); openGroup('sync'); renderSyncPanel();
    $('syncPanel').scrollIntoView({behavior:'smooth',block:'start'});
  }
  if(id==='core-migrate') busy(id,'Migreren…',migrateToCore,'core-mig-err');
  if(id==='core-unlock') busy(id,'Inloggen…',unlockCore,'core-gate-err');
  if(id==='core-biometric') busy(id,'Face ID…',unlockCoreBiometric,'core-gate-err');
  if(id==='core-token-save') busy(id,'Token controleren…',replaceCoreToken,'core-token-err');
  if(id==='core-sync') busy(id,'Synchroniseren…',connectCore,'s-err');
  if(id==='core-passkey') busy(id,'Passkey instellen…',enrollCorePasskey,coreMode?'vl-security-err':'s-err');
  if(id==='core-passkey-existing') busy(id,'Passkey koppelen…',relinkCorePasskey,coreMode?'vl-security-err':'s-err');
  if(id==='core-lock') busy(id,'Vergrendelen…',lockCore,'s-err');
  if(id==='s-back'){lk={step:1,c:lk.c}; renderSyncPanel();}
  if(id==='s-now'){clearTimeout(timer); timer=null; sync();}
  if(id==='h-open'){pwc={...pwc,open:false}; loadHist();}
  if(id==='h-close'){hist={...hist,open:false,armed:null}; renderSyncPanel();}
  if(id==='pw-open'){hist={...hist,open:false,armed:null}; pwc={open:true,st:'samen'}; renderSyncPanel(); const b=$('pwBox'); b.scrollIntoView({block:'nearest',behavior:'smooth'}); $('pw-st-samen').focus();}
  if(id==='pw-close'){pwc={...pwc,open:false}; renderSyncPanel();}
  if(id==='pw-save'&&!pwc.busy){pwc.busy=true;
    busy(id,'Bezig met wijzigen…',()=>changePw().finally(()=>{pwc.busy=false; const b=$('pw-save'); if(b){b.disabled=false; b.textContent='Wachtwoord wijzigen';}}),'c-err');}
  const rs=e.target.closest('[data-restore]');
  if(rs){const sha=rs.dataset.restore;
    if(hist.armed!==sha){hist.armed=sha; renderSyncPanel(); return;}
    hist.armed=null; rs.disabled=true; rs.textContent='Bezig…';
    restoreFrom(sha).catch(err=>{hist.err=err.message||'Terugzetten mislukte.'; hist.list=null; renderSyncPanel();});
  }
  if(id==='s-unlink'){
    if(!unlinkArmed){unlinkArmed=true;e.target.classList.add('armed');e.target.textContent='Zeker weten? Tik nogmaals';setTimeout(()=>{unlinkArmed=false;},4000);}
    else{unlinkArmed=false;unlink();}
  }
});
document.addEventListener('toggle',e=>{const d=e.target; if(d.classList&&d.classList.contains('catrow')){ if(d.open) catOpen=d.dataset.cat; else if(catOpen===d.dataset.cat) catOpen=null; }},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&['core-u-e','core-u-s'].includes(e.target.id)){e.preventDefault();const b=$(e.target.id==='core-u-e'?'core-personal-verify':'core-unlock');if(b&&!b.disabled)b.click();return;}
  if(e.key==='Enter'&&e.target.id==='cat-new'){e.preventDefault(); catAction({target:$('cat-add')});}
  if(e.key==='Enter'&&e.target.id==='p-day'){e.preventDefault(); savePayday();}
  if(e.key==='Enter'&&e.target.id==='i-inc'){e.preventDefault(); saveIncome();}
  if(e.key==='Enter'&&(e.target.id==='m-ctr'||e.target.id==='m-est')){e.preventDefault(); saveSplit();}
  if(e.key==='Enter'&&/^c-(old|n1|n2)$/.test(e.target.id)){e.preventDefault(); const b=$('pw-save'); if(b&&!b.disabled) b.click();}});
document.addEventListener('change',e=>{
  if(e.target.name==='catpick'){const id=e.target.closest('#catPick').dataset.cat; catPickOpen=null; setCat(id,{c:e.target.value}); toast('Kleur opgeslagen'); return;}
  if(e.target.name==='h-st'){hist.st=e.target.value; loadHist(); return;}
  if(e.target.name==='pw-st'){pwc={open:true,st:e.target.value}; ['c-old','c-n1','c-n2'].forEach(i=>{const f=$(i); if(f){f.value=''; f.type='password';}}); renderSyncPanel(); $('pw-st-'+pwc.st).focus(); return;}
  if(e.target.id==='d-me'&&!cfg){ui.me=e.target.value==='p2'?'p2':'p1'; saveUi(); e.target.blur(); render(); toast('Opgeslagen');}
  if(e.target.id==='fileBk'&&e.target.files[0]){const r=new FileReader();r.onload=()=>restore(r.result);r.readAsText(e.target.files[0]);}
});
async function restore(txt){
  let backup;
  try{
    backup=migrateAll(JSON.parse(txt));
    if(!backup||(!coreMode&&STORES.some(scope=>Object.hasOwn(backup[scope],'monthClosures'))))
      throw new Error('ongeldige back-up');
  }catch(e){
    toast('Dit is geen geldige back-up. Plak de volledige tekst die je eerder kopieerde.');
    return;
  }
  try{
    const {mergeBackupState,persistBackupState}=await import('./backup-restore.js');
    const {state:next,count}=mergeBackupState({
      backup,currentState:state,stores:STORES,merge,now:Date.now(),
    });
    const mode=await persistBackupState({
      state:next,coreMode,coreReady,coreRuntime,
      saveLegacy:async nextState=>{state=nextState;save();},
    });
    if(mode==='core'){
      // getState leest de werkelijk in de twee actieve Core-kluizen opgeslagen toestand.
      state=coreRuntime.getState();
      scheduleSync();
      renderSyncPanel();
    }else{
      state=next;
    }
    render();
    toast(mode==='core'
      ? 'Back-up teruggezet en lokaal opgeslagen: '+count+' lasten'
      : 'Back-up teruggezet: '+count+' lasten');
  }catch(e){
    // Bij een gedeeltelijke Core-opslag tonen we de runtime-toestand, niet een
    // verouderde UI-snapshot. De foutmelding maakt duidelijk dat opslag niet is bevestigd.
    if(coreMode&&coreReady&&coreRuntime){
      try{state=coreRuntime.getState();}catch(x){}
    }
    render();
    toast('Opslaan niet bevestigd: '+(e?.message||'onbekende fout')+'. Laat de kluizen ontgrendeld en probeer opnieuw.');
  }
}

/* ---------- formulier ---------- */
const fillCats=sel=>{$('f-cat').innerHTML=cats().map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join(''); $('f-cat').value=sel;};
fillCats('wonen');
$('f-month').innerHTML=MONTHS.map((m,i)=>'<option value="'+(i+1)+'">'+m+'</option>').join('');
function ymOptions(sel){
  const T=today(); let o='', has=false;
  for(let d=-12;d<=24;d++){const dt=new Date(T.y,T.m+d,1), k=mkey(dt.getFullYear(),dt.getMonth()); if(k===sel) has=true;
    o+='<option value="'+k+'">'+ymLabel(k)+(d===0?' (deze maand)':'')+'</option>';}
  if(sel&&!has) o='<option value="'+sel+'">'+ymLabel(sel)+'</option>'+o;
  $('f-ym').innerHTML=o; $('f-ym').value=sel||mkey(T.y,T.m);
}
function syncFreqUi(){const f=$('f-freq').value; $('monthField').hidden=f==='m'||f==='o'; $('ymField').hidden=f!=='o'; $('startMonthField').hidden=f==='o'||!formHasStart; syncPriceUi();}
$('f-freq').onchange=syncFreqUi;
const typeVal=()=>$('f-type-s').checked?'samen':'eigen';
function syncTypeUi(){
  const j=typeVal()==='samen';
  $('splitField').hidden=!j;
  $('f-split').placeholder=String(myDefault());
  $('splitHint').textContent='Leeg laten voor de standaard ('+myDefault()+'%). '+nameOf(other())+' betaalt de rest.';
  $('payerField').hidden=!j;
}
function fillPayer(v){
  $('f-payer').innerHTML='<option value="rek">Gezamenlijke rekening</option><option value="p1">'+esc(nameOf('p1'))+'</option><option value="p2">'+esc(nameOf('p2'))+'</option>';
  $('f-payer').value=v==='p1'||v==='p2'?v:'rek';
}
$('f-type-e').onchange=syncTypeUi; $('f-type-s').onchange=syncTypeUi;

let formHasStart=false;
function openForm(f,{duplicate=false}={}){
  if(needVer){needToast(); return;}
  editing=duplicate?null:f||null; const item=f&&f.item;
  $('duplicateHint').hidden=!duplicate;
  $('duplicateBtn').hidden=!(editing&&!item.example);
  $('formTitle').textContent=duplicate?'Kopie van vaste last':item?'Vaste last bewerken':'Nieuwe vaste last';
  const st=f?f.st:(ui.filter==='samen'?'samen':'eigen');
  $('f-type-s').checked=st==='samen'; $('f-type-e').checked=st!=='samen';
  $('f-type-s').disabled=$('f-type-e').disabled=duplicate;
  $('f-name').value=item?(duplicate?item.name+' (kopie)':item.name):'';
  $('f-amount').value=item?curAmount(item).toFixed(2).replace('.',','):'';
  formPrices=item&&!duplicate?priceList(item).map(p=>({...p})):null;
  $('f-from').innerHTML=fromOptions();
  fillCats(item?cat(item.cat).id:cats()[0].id);
  $('f-freq').value=item?item.freq:'m';
  const now=today(), thisMonth=mkey(now.y,now.m);
  formHasStart=duplicate||validStartYm(item?.startYm);
  $('f-start-month').value=duplicate?thisMonth:item?.startYm||'';
  $('f-day').value=item?item.day:1;
  $('f-month').value=item?item.month:(view.m+1);
  $('f-note').value=item?item.note||'':'';
  $('f-split').value=item&&item.split!=null?(me()==='p1'?item.split:100-item.split):'';
  const contract=duplicate?null:item;
  $('f-end').value=contract&&contract.end||''; $('f-after').value=contract&&contract.after==='stop'?'stop':'door';
  $('f-notice').value=contract&&contract.notice?contract.notice:''; $('f-noticeU').value=contract&&contract.noticeU==='d'?'d':'m';
  $('f-ref').value=contract&&contract.ref||''; $('f-url').value=contract&&contract.url||'';
  $('contractBox').open=!!(contract&&(contract.end||contract.notice||contract.ref||contract.url));
  fillPayer(item&&item.payer); syncUrlUi(); syncFreqUi();
  ymOptions(duplicate?thisMonth:item&&item.ym||mkey(view.y,view.m));
  syncTypeUi();
  $('delBtn').hidden=!editing; $('delBtn').classList.remove('armed'); $('delBtn').textContent='Verwijderen';
  $('formErr').textContent='';
  $('scrim').hidden=false; setTimeout(()=>$('f-name').focus(),50);
}
let formPrices=null;
function fromOptions(){
  const T=today(); let o='<option value="fix">Altijd al (correctie)</option>';
  for(let d=-12;d<=12;d++){const dt=new Date(T.y,T.m+d,1), k=mkey(dt.getFullYear(),dt.getMonth());
    o+='<option value="'+k+'"'+(d===0?' selected':'')+'>'+ymLabel(k)+(d===0?' (deze maand)':'')+'</option>';}
  return o;
}
const priceEditable=()=>!!(editing&&!editing.item.example);
function syncPriceUi(){
  if(!priceEditable()||$('f-freq').value==='o'){$('fromField').hidden=true; $('priceBox').hidden=true; return;}
  const cur=curAmount({prices:formPrices}), v=parseAmount($('f-amount').value);
  $('fromField').hidden=!(v>0&&Math.abs(v-cur)>=0.005);
  $('priceBox').hidden=formPrices.length<2;
  $('priceList').innerHTML=formPrices.map((p,n)=>'<div class="price-row"><span>'+(p.from?'Vanaf '+ymLabel(p.from):'Eerder')+'</span><span class="num">'+fmt(p.a)+'</span>'+
    (n>0?'<button type="button" class="btn small" data-delprice="'+n+'">Verwijderen</button>':'<span></span>')+'</div>').join('');
}
$('f-amount').addEventListener('input',syncPriceUi);
$('priceList').addEventListener('click',e=>{
  const b=e.target.closest('[data-delprice]'); if(!b) return;
  const wasCur=curAmount({prices:formPrices}), typed=parseAmount($('f-amount').value);
  formPrices.splice(+b.dataset.delprice,1);
  if(!(typed>0)||Math.abs(typed-wasCur)<0.005) $('f-amount').value=curAmount({prices:formPrices}).toFixed(2).replace('.',',');
  syncPriceUi();
});
function normUrl(v){
  v=String(v||'').trim(); if(!v) return '';
  if(!/^https?:\/\//i.test(v)) v='https://'+v;
  try{const u=new URL(v); return /\./.test(u.hostname)?u.href:null;}catch(e){return null;}
}
function syncUrlUi(){const u=normUrl($('f-url').value), a=$('f-urlOpen'); a.hidden=!u; if(u) a.href=u;}
$('f-url').addEventListener('input',syncUrlUi);
function closeForm(){$('scrim').hidden=true; editing=null;}
function parseAmount(v){v=String(v).trim().replace(/[€\s]/g,''); if(v.includes(',')||/^-?\d{1,3}(\.\d{3})+$/.test(v)) v=v.replace(/\./g,'').replace(',','.');   /* 1.800 = duizendtal, 152.35 = decimaal */ const n=parseFloat(v); return isFinite(n)?Math.round(n*100)/100:NaN;}
$('addBtn').onclick=$('addBtn2').onclick=()=>openForm(null);
$('cancelBtn').onclick=closeForm;
$('duplicateBtn').onclick=()=>{
  if(!editing||editing.item.example) return;
  openForm(editing,{duplicate:true});
};
$('scrim').addEventListener('click',e=>{if(e.target===$('scrim')) closeForm();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&catPickOpen){const id=catPickOpen; closeCatPick(); const b=document.querySelector('[data-catpick="'+id+'"]'); if(b) b.focus();}
  if(e.key==='Escape'&&!$('scrim').hidden) closeForm(); if(e.key==='Escape'&&!$('amtScrim').hidden) closeAmt(); if(e.key==='Escape'&&!$('scenScrim').hidden) closeScen();});
$('delBtn').onclick=()=>{
  const b=$('delBtn');
  if(!b.classList.contains('armed')){b.classList.add('armed');b.textContent='Zeker weten? Tik nogmaals';return;}
  const {st,item}=editing;
  state[st].items=state[st].items.filter(i=>i.id!==item.id);
  if(!item.example) state[st].del[item.id]=Date.now();
  save(); closeForm(); render(); toast(item.name+' verwijderd');
};
$('form').addEventListener('submit',e=>{
  e.preventDefault();
  const name=$('f-name').value.trim(), amount=parseAmount($('f-amount').value), day=parseInt($('f-day').value,10);
  const target=typeVal(), sv=$('f-split').value.trim();
  if(!name){$('formErr').textContent='Vul een omschrijving in, bijvoorbeeld "Hypotheek".';return;}
  if(!(amount>0)){$('formErr').textContent='Vul een bedrag groter dan 0 in, bijvoorbeeld 152,35.';return;}
  if(!(day>=1&&day<=31)){$('formErr').textContent='Kies een dag tussen 1 en 31.';return;}
  if(target==='samen'&&sv!==''&&!(+sv>=0&&+sv<=100)){$('formErr').textContent='Jouw deel moet tussen 0 en 100 procent liggen.';return;}
  const split=target==='samen'&&sv!==''?(me()==='p1'?clampPct(sv):100-clampPct(sv)):null;
  const end=$('f-end').value, nv=$('f-notice').value.trim(), url=normUrl($('f-url').value);
  if(end&&!/^\d{4}-\d{2}-\d{2}$/.test(end)){$('formErr').textContent='Kies een geldige einddatum.';$('contractBox').open=true;return;}
  if(nv!==''&&!(/^\d+$/.test(nv)&&+nv<=999)){$('formErr').textContent='Vul de opzegtermijn in als een heel getal, bijvoorbeeld 1.';$('contractBox').open=true;return;}
  if(nv!==''&&+nv>0&&!end){$('formErr').textContent='Vul ook de einddatum in; de opzegtermijn rekent vanaf die datum terug.';$('contractBox').open=true;return;}
  if(url===null){$('formErr').textContent='Dit is geen geldig webadres. Gebruik bijvoorbeeld www.aanbieder.nl.';$('contractBox').open=true;return;}
  const startYm=formHasStart&&$('f-freq').value!=='o'?$('f-start-month').value:'';
  if(formHasStart&&$('f-freq').value!=='o'&&!validStartYm(startYm)){
    $('formErr').textContent='Kies een geldige ingangsmaand.';return;
  }
  const t=Date.now();
  /* prijsgeschiedenis bijwerken: een gewijzigd bedrag krijgt een ingangsmaand, of corrigeert het huidige bedrag */
  let prices=[{from:'',a:amount}];
  if(priceEditable()&&$('f-freq').value!=='o'){
    const T=today(), k=mkey(T.y,T.m);
    prices=formPrices.map(p=>({...p}));
    if(Math.abs(amount-curAmount({prices}))>=0.005){
      const F=$('f-from').value;
      if(F==='fix'){let n=0; prices.forEach((p,x)=>{if(p.from===''||p.from<=k) n=x;}); prices[n].a=amount;}
      else{prices=prices.filter(p=>p.from!==F); prices.push({from:F,a:amount}); prices.sort((a,b)=>a.from<b.from?-1:a.from>b.from?1:0);}
    }
    prices=prices.filter((p,x,arr)=>x===0||Math.abs(p.a-arr[x-1].a)>=0.005);
  }
  const data={name,amount:curAmount({prices}),prices:prices.length>1?prices:null,cat:$('f-cat').value,freq:$('f-freq').value,ym:$('f-freq').value==='o'?$('f-ym').value:'',day,month:parseInt($('f-month').value,10)||1,note:$('f-note').value.trim(),example:false,u:t,split,
    payer:target==='samen'&&$('f-payer').value!=='rek'?$('f-payer').value:null,
    ...(formHasStart?{startYm}:{}),end,after:$('f-after').value==='stop'?'stop':'door',notice:nv===''?0:+nv,noticeU:$('f-noticeU').value==='d'?'d':'m',ref:$('f-ref').value.trim(),url};
  const wasEdit=!!editing;
  if(editing){
    const {st,item}=editing;
    if(item.example){ // een aangepast voorbeeld wordt een echte last met eigen id
      state[st].items=state[st].items.filter(i=>i!==item); state[target].items.push({id:uid(),...data});
    }else if(st!==target){ // verplaatsen tussen eigen en gezamenlijk
      state[st].items=state[st].items.filter(i=>i!==item); state[st].del[item.id]=t;
      for(const k in state[st].paid){const v=state[st].paid[k][item.id]; if(v){state[target].paid[k]=state[target].paid[k]||{}; state[target].paid[k][item.id]={p:v.p,u:t};}}
      state[target].items.push({...item,...data,id:item.id});
    }else{ if(!state[st].items.includes(item)) state[st].items.push(item); Object.assign(item,data); }   // ook als een ander tabblad hem net verving
  }else state[target].items.push({id:uid(),...data});
  if(startYm) state[target].minApp=MERGE.minApp(state[target].minApp,APP_VERSION);
  save(); closeForm(); render(); toast(wasEdit?'Opgeslagen':name+' toegevoegd');
});

/* ---------- werkelijk afgeschreven bedrag ---------- */
let amtCtx=null;
function openAmt(id,k){
  const f=findItem(id); if(!f) return;
  const y=+k.slice(0,4), m=+k.slice(5)-1, it={...f.item,joint:f.st==='samen'}, e=paidEntry(it,k)||{};
  amtCtx={f,k,planned:amountAt(f.item,y,m)};
  $('amtTitle').textContent=f.item.name;
  $('amtInfo').textContent='Gepland voor '+MONTHS[m]+' '+y+': '+fmt(amtCtx.planned)+'. Vul in wat er werkelijk is afgeschreven, bijvoorbeeld na een afrekening.';
  $('amt-v').value=(e.p&&e.a!=null?+e.a:amtCtx.planned).toFixed(2).replace('.',',');
  $('amtErr').textContent=''; $('amtReset').hidden=!(e.a!=null);
  $('amtScrim').hidden=false; setTimeout(()=>{$('amt-v').focus(); $('amt-v').select();},50);
}
const closeAmt=()=>{$('amtScrim').hidden=true; amtCtx=null;};
$('amtCancel').onclick=closeAmt;
$('amtScrim').addEventListener('click',e=>{if(e.target===$('amtScrim')) closeAmt();});
$('amtReset').onclick=()=>{const {f,k}=amtCtx, P=state[f.st].paid; if(!editablePayment(f.st,k)) return; setPaid(f,k,!!(P[k]&&P[k][f.item.id]&&P[k][f.item.id].p),{a:null}); closeAmt(); save(); render(); toast('Gepland bedrag hersteld');};
$('amtForm').addEventListener('submit',e=>{
  e.preventDefault();
  const v=parseAmount($('amt-v').value);
  if(!(v>=0)){$('amtErr').textContent='Vul een bedrag in, bijvoorbeeld 312,40.';return;}
  const {f,k,planned}=amtCtx;
  if(!editablePayment(f.st,k)) return;
  setPaid(f,k,true,{a:Math.abs(v-planned)<0.005?null:v}); closeAmt(); save(); render(); toast('Opgeslagen als betaald');
});

/* ---------- scenario's: wat als ---------- */
/* sc = {id,name,mods:{id:{a,off}},add:[{name,a,joint}],u}; bedragen in mods in de frequentie van de last, add per maand */
function scenCalc(sc){
  const mods=(sc&&sc.mods)||{}, r={total:0,mine:0,inl:{p1:0,p2:0},joint:0}; let notAcc=0;   // notAcc: jouw lasten buiten de gezamenlijke rekening
  const addOne=(i,mon)=>{
    const m=i.joint?mon*myPct(i)/100:mon;
    r.total+=mon; r.mine+=m; if(!viaJointAcc(i)) notAcc+=m;
    if(i.joint&&i.payer!=='p1'&&i.payer!=='p2'){const a=mon*p1pct(i)/100; r.inl.p1+=a; r.inl.p2+=mon-a; r.joint+=mon;}
  };
  all().filter(i=>i.freq!=='o'&&!isEnded(i)).forEach(i=>{
    const m=mods[i.id]; if(m&&m.off) return;
    const a=m&&m.a!=null?+m.a:i.amount; addOne(i,a/(PERIOD[i.freq]||1));
  });
  ((sc&&sc.add)||[]).forEach(x=>{if(+x.a>0) addOne({joint:!!x.joint,split:null},+x.a);});
  const inc=myIncome(), ctr=myContrib();
  r.free=inc?inc-(ctr!=null?inc*ctr/100+notAcc:r.mine):null;
  return r;
}
let scenCtx=null;
const scenAll=()=>Object.values(state.eigen.scen||{}).filter(s=>s&&!s.del).sort((a,b)=>(a.ord||0)-(b.ord||0));
function openScen(id){
  const sc=id?(state.eigen.scen||{})[id]:{mods:{},add:[]};
  scenCtx={id:id||null};
  $('sc-name').value=sc.name||''; $('sc-err').textContent=''; $('sc-del').hidden=!id; $('sc-del').classList.remove('armed'); $('sc-del').textContent='Verwijderen';
  const items=all().filter(i=>i.freq!=='o'&&!isEnded(i)).sort((a,b)=>monthly(b)-monthly(a));
  $('sc-items').innerHTML=items.map(i=>{const m=(sc.mods||{})[i.id]||{};
    return '<div class="sc-row'+(m.off?' off':'')+'" data-id="'+esc(i.id)+'"><div class="sc-n"><b>'+esc(i.name)+'</b><span class="note">'+fmt(i.amount)+' '+FREQ[i.freq]+(i.joint?' · samen':'')+'</span></div>'+
      '<input class="sc-a" inputmode="decimal" aria-label="Nieuw bedrag voor '+esc(i.name)+'" placeholder="'+i.amount.toFixed(2).replace('.',',')+'" value="'+(m.a!=null?(+m.a).toFixed(2).replace('.',','):'')+'">'+
      '<label class="check-line"><input type="checkbox" class="sc-x"'+(m.off?' checked':'')+'> <span>Vervalt</span></label></div>';}).join('');
  $('sc-adds').innerHTML=''; (sc.add||[]).forEach(addScenRow);
  scenRes(); $('scenScrim').hidden=false; setTimeout(()=>$('sc-name').focus(),50);
}
function addScenRow(x){
  const d=document.createElement('div'); d.className='sc-addrow';
  d.innerHTML='<input class="sa-n" placeholder="Naam, bijv. Kinderopvang" aria-label="Naam nieuwe last" value="'+esc(x&&x.name||'')+'">'+
    '<input class="sa-a" inputmode="decimal" placeholder="€ per maand" aria-label="Bedrag per maand" value="'+(x&&+x.a>0?(+x.a).toFixed(2).replace('.',','):'')+'">'+
    '<select class="sa-j" aria-label="Soort"><option value="eigen">Eigen</option><option value="samen"'+(x&&x.joint?' selected':'')+'>Gezamenlijk</option></select>'+
    '<button type="button" class="linkbtn sa-x">Weg</button>';
  $('sc-adds').appendChild(d);
}
function readScen(){
  const mods={}, add=[];
  document.querySelectorAll('#sc-items .sc-row').forEach(r=>{
    const v=r.querySelector('.sc-a').value.trim(), off=r.querySelector('.sc-x').checked, a=v===''?null:parseAmount(v);
    r.classList.toggle('off',off);
    if(off||(a!=null&&a>=0)) mods[r.dataset.id]={a:off?null:a,off};
  });
  document.querySelectorAll('#sc-adds .sc-addrow').forEach(r=>{
    const a=parseAmount(r.querySelector('.sa-a').value), n=r.querySelector('.sa-n').value.trim();
    if(n||a>0) add.push({name:n,a:a>0?a:0,joint:r.querySelector('.sa-j').value==='samen'});
  });
  return {mods,add};
}
function scenTable(base,sc){
  const row=(lbl,a,b,goodDown)=>{const d=b-a, cls=Math.abs(d)<0.005?'':((d>0)===goodDown?'up':'down');
    return '<tr><th>'+lbl+'</th><td>'+fmt(a)+'</td><td>'+fmt(b)+'</td><td class="'+cls+'">'+(Math.abs(d)<0.005?'–':(d>0?'+':'−')+fmt(Math.abs(d)))+'</td></tr>';};
  return '<table class="sc-t"><thead><tr><th>Per maand</th><th>Nu</th><th>Scenario</th><th>Verschil</th></tr></thead><tbody>'+
    row('Totale vaste lasten',base.total,sc.total,true)+row('Jouw deel',base.mine,sc.mine,true)+
    (base.joint||sc.joint?row('Inleg '+esc(nameOf('p1')),base.inl.p1,sc.inl.p1,true)+row('Inleg '+esc(nameOf('p2')),base.inl.p2,sc.inl.p2,true):'')+
    (base.free!=null?row('Vrij te besteden',base.free,sc.free,false):'')+'</tbody></table>';
}
function scenRes(){$('sc-res').innerHTML=scenTable(scenCalc(null),scenCalc(readScen()));}
$('scenForm').addEventListener('input',e=>{if(e.target.id!=='sc-name') scenRes();});
$('scenForm').addEventListener('change',e=>{if(e.target.classList.contains('sc-x')||e.target.classList.contains('sa-j')) scenRes();});
$('sc-add').onclick=()=>{addScenRow(null); const r=$('sc-adds').lastElementChild; r.querySelector('.sa-n').focus();};
$('sc-adds').addEventListener('click',e=>{if(e.target.classList.contains('sa-x')){e.target.closest('.sc-addrow').remove(); scenRes();}});
const closeScen=()=>{$('scenScrim').hidden=true; scenCtx=null;};
$('sc-cancel').onclick=closeScen;
$('scenScrim').addEventListener('click',e=>{if(e.target===$('scenScrim')) closeScen();});
$('sc-del').onclick=()=>{
  const b=$('sc-del'); if(!b.classList.contains('armed')){b.classList.add('armed'); b.textContent='Zeker weten? Tik nogmaals'; return;}
  const s=state.eigen.scen[scenCtx.id]; state.eigen.scen[scenCtx.id]={...s,del:true,u:Date.now()}; closeScen(); save(); render(); toast('Scenario verwijderd');
};
$('scenForm').addEventListener('submit',e=>{
  e.preventDefault();
  const name=$('sc-name').value.trim(), sc=readScen();
  if(!name){$('sc-err').textContent='Geef het scenario een naam, bijvoorbeeld Hogere hypotheekrente.'; $('sc-name').focus(); return;}
  if(!Object.keys(sc.mods).length&&!sc.add.length){$('sc-err').textContent='Pas minstens één last aan of voeg een nieuwe last toe.'; return;}
  if(sc.add.some(x=>!x.name||!(x.a>0))){$('sc-err').textContent='Geef elke nieuwe last een naam en een bedrag per maand.'; return;}
  const id=scenCtx.id||uid(), prev=(state.eigen.scen||{})[id]||{};
  state.eigen.scen=state.eigen.scen||{};
  state.eigen.scen[id]={id,name,...sc,ord:prev.ord||Date.now(),u:Date.now()};
  closeScen(); save(); render(); toast('Scenario opgeslagen');
});

/* ---------- exporteren naar Excel en CSV ---------- */
const XLSX_URL='./js/vendor/xlsx-0.20.3.full.min.js';
function loadXLSX(){
  if(window.XLSX?.version==='0.20.3') return Promise.resolve(window.XLSX);
  return new Promise((res,rej)=>{const s=document.createElement('script'); s.src=XLSX_URL; s.integrity='sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT'; s.referrerPolicy='no-referrer'; s.onload=()=>window.XLSX?.version==='0.20.3'?res(window.XLSX):rej(); s.onerror=()=>{s.remove();rej(new Error('Excel-bibliotheek niet beschikbaar'));}; document.head.appendChild(s);});
}
function fillYears(){const y=today().y, sel=$('x-year'); if(sel.options.length) return; sel.innerHTML=[y-1,y,y+1].map(v=>'<option value="'+v+'"'+(v===y?' selected':'')+'>'+v+'</option>').join('');}
const soort=i=>i.joint?'Gezamenlijk':'Eigen';
const payerName=i=>i.joint?(i.payer==='p1'||i.payer==='p2'?nameOf(i.payer):'Gezamenlijke rekening'):'';
/* alle afschrijvingen van een jaar, met gepland en werkelijk bedrag */
function bookings(y){
  const out=[];
  for(let m=0;m<12;m++){const dim=daysIn(y,m), k=mkey(y,m);
    all().filter(i=>occursYM(i,y,m)).forEach(i=>{const e=paidEntry(i,k)||{}, planned=amountAt(i,y,m), act=amountFor(i,y,m);
      out.push({date:new Date(y,m,Math.min(i.day,dim)),i,planned,act,paid:!!e.p,mine:myAmt(i,act)});});}
  return out.sort((a,b)=>a.date-b.date||a.i.name.localeCompare(b.i.name,'nl'));
}
function exportRows(y){
  const items=all().sort((a,b)=>a.name.localeCompare(b.name,'nl'));
  const lasten=[['Naam','Soort','Categorie','Hoe vaak','Bedrag','Per maand','Jouw deel (%)','Jouw deel per maand','Dag','Maand','Wie betaalt','Status','Einddatum contract','Na einddatum','Opzegtermijn','Contract- of polisnummer','Website','Notitie']];
  items.forEach(i=>lasten.push([i.name,soort(i),cat(i.cat).name,FREQ[i.freq],i.amount,monthly(i),myPct(i),myAmt(i,monthly(i)),i.day,
    i.freq==='o'?(i.ym?ymLabel(i.ym):''):i.freq==='m'?'':MONTHS[i.month-1],payerName(i),i.freq==='o'?'Eenmalig':isEnded(i)?'Beëindigd':'Lopend',
    i.end?parseDate(i.end):'',i.end?(i.after==='stop'?'Stopt':'Loopt door'):'',i.notice?i.notice+(i.noticeU==='d'?' dagen':(i.notice===1?' maand':' maanden')):'',i.ref||'',i.url||'',i.note||'']));
  const bk=bookings(y);
  const afs=[['Datum','Naam','Soort','Categorie','Gepland','Werkelijk','Betaald','Jouw deel']];
  bk.forEach(b=>afs.push([b.date,b.i.name,soort(b.i),cat(b.i.cat).name,b.planned,b.act,b.paid?'ja':'nee',b.mine]));
  const pm=[['Maand','Totaal','Jouw deel','Betaald','Nog open','Gepland']];
  for(let m=0;m<12;m++){const r=bk.filter(b=>b.date.getMonth()===m), sum=f=>r.reduce((s,b)=>s+f(b),0);
    pm.push([MONTHS[m]+' '+y,sum(b=>b.act),sum(b=>b.mine),sum(b=>b.paid?b.act:0),sum(b=>b.paid?0:b.act),sum(b=>b.planned)]);}
  pm.push(['Totaal '+y,...[1,2,3,4,5].map(c=>pm.slice(1).reduce((s,r)=>s+r[c],0))]);
  const pc=[['Categorie','Totaal per jaar','Jouw deel per jaar','Vaste lasten per maand']];
  cats().forEach(c=>{const r=bk.filter(b=>cat(b.i.cat).id===c.id); if(!r.length) return;
    pc.push([c.name,r.reduce((s,b)=>s+b.act,0),r.reduce((s,b)=>s+b.mine,0),items.filter(i=>cat(i.cat).id===c.id&&!isEnded(i)).reduce((s,i)=>s+monthly(i),0)]);});
  return {lasten,afs,pm,pc,bk};
}
/* een bestand aanbieden: op iPhone en iPad via het deelmenu (Bewaar in Bestanden, AirDrop), anders als download (2.18.5).
   Een geïnstalleerde app op het beginscherm gaat slecht om met gewone downloads. */
const SHARE_FIRST=()=>window.matchMedia('(pointer:coarse)').matches;
async function deliver(name,blob,what){
  if(amountsHidden()) return;
  try{
    const file=new File([blob],name,{type:blob.type});
    if(SHARE_FIRST()&&navigator.canShare&&navigator.share&&navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title:name});
      toast(what+' gedeeld'); return;
    }
  }catch(e){ if(e&&e.name==='AbortError') return; }   // deelmenu gesloten: niets doen
  download(name,blob); toast(what+' gedownload');
}
function download(name,blob){
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
async function exportXlsx(){
  const y=+$('x-year').value, b=$('x-xlsx'); b.disabled=true; b.textContent='Bezig…';
  try{
    const X=await loadXLSX(), R=exportRows(y), wb=X.utils.book_new();
    const sheet=(rows,name,money,dates,widths)=>{
      const ws=X.utils.aoa_to_sheet(rows,{cellDates:true});
      for(let r=1;r<rows.length;r++){money.forEach(c=>{const a=X.utils.encode_cell({r,c}); if(ws[a]&&ws[a].t==='n') ws[a].z='"€" #,##0.00';});
        dates.forEach(c=>{const a=X.utils.encode_cell({r,c}); if(ws[a]&&ws[a].t==='d') ws[a].z='dd-mm-yyyy';});}
      ws['!cols']=widths.map(w=>({wch:w})); ws['!autofilter']={ref:X.utils.encode_range({s:{r:0,c:0},e:{r:rows.length-1,c:rows[0].length-1}})};
      X.utils.book_append_sheet(wb,ws,name);
    };
    sheet(R.lasten,'Lasten',[4,5,7],[12],[30,12,18,14,12,12,12,16,6,14,20,11,14,12,13,22,28,30]);
    sheet(R.afs,'Afschrijvingen '+y,[4,5,7],[0],[12,30,12,18,12,12,9,12]);
    sheet(R.pm,'Per maand '+y,[1,2,3,4,5],[],[18,12,12,12,12,12]);
    sheet(R.pc,'Per categorie '+y,[1,2,3],[],[22,16,18,20]);
    const buf=X.write(wb,{type:'array',bookType:'xlsx',compression:true});
    await deliver('vaste-lasten-'+y+'.xlsx',new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'Excel-bestand');
  }catch(e){toast(navigator.onLine?'Het Excel-bestand kon niet worden gemaakt. Probeer het opnieuw.':'Het Excel-bestand kon offline niet worden gemaakt. Open de app online om de bestanden bij te werken.');}
  b.disabled=false; b.textContent='Excel-bestand';
}
function exportCsv(){
  const y=+$('x-year').value, R=exportRows(y);
  const cell=v=>{if(v instanceof Date) return String(v.getDate()).padStart(2,'0')+'-'+String(v.getMonth()+1).padStart(2,'0')+'-'+v.getFullYear();
    if(typeof v==='number') return v.toFixed(2).replace('.',','); const s=String(v); return /[;"\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};
  const csv='\ufeff'+R.afs.map(r=>r.map(cell).join(';')).join('\r\n');
  deliver('vaste-lasten-afschrijvingen-'+y+'.csv',new Blob([csv],{type:'text/csv;charset=utf-8'}),'CSV');
}

let tt; function toast(msg){const t=$('toast');t.textContent=msg;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2800);}

window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;render();});
if(!IS_PWA){$('x-xlsx').disabled=true; $('x-csv').disabled=true; $('x-note').textContent='Exporteren werkt in de geïnstalleerde app, niet in deze voorbeeldweergave.';}
if(IS_PWA){
  $('dlBk').hidden=false;
  if(SHARE_FIRST()){$('dlBk').textContent='Bewaar als bestand'; $('bkShareNote').hidden=false;}
  if('serviceWorker' in navigator){try{navigator.serviceWorker.register('./sw.js').catch(()=>{});}catch(e){}}
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){sync(); checkUpdate();} else syncNow();});
  window.addEventListener('pagehide',syncNow);
  window.addEventListener('pagehide',clearPairingSecrets);
  window.addEventListener('online',()=>{if(coreMode&&coreReady) connectCore().catch(e=>{syncError=e.message;renderSyncPanel();}); else sync(); checkUpdate(true);});
  window.addEventListener('offline',pillIdle);
}

/* meerdere tabbladen of vensters: wat een ander tabblad bewaart, wordt hier samengevoegd (2.18.2) */
function fromOtherTab(raw){
  if(coreMode){
    if(coreProfile?.workspaceId==='default'){
      try{localStorage.setItem(CORE_STAGING_KEY,raw);}catch(e){syncError='Een wijziging uit een oud tabblad kon niet lokaal worden veiliggesteld.';return;}
      if(coreReady&&coreRuntime) mergeStagedLegacyState(coreRuntime.getState()).then(next=>{
        state=next; render(); scheduleSync();
      }).catch(e=>{syncError=e.message||'Een wijziging uit een oud tabblad kon niet worden samengevoegd.';renderSyncPanel();});
    }
    return;
  }
  let inc; try{inc=migrateAll(JSON.parse(raw));}catch(x){return;}
  if(!inc) return;
  const next={};
  for(const st of STORES){
    const ids=new Set(inc[st].items.map(i=>i.id));
    const m=merge(state[st],inc[st]);
    m.items=m.items.filter(i=>!i.example||ids.has(i.id));     // een voorbeeld dat het andere tabblad verwijderde, komt niet terug
    next[st]=m;
  }
  const changed=STORES.some(st=>canonStore(next[st])!==canonStore(state[st]));
  state=next;
  if(editing){const f=findItem(editing.item.id); if(f) editing=f;}
  if(STORES.some(st=>canonStore(next[st])!==canonStore(inc[st]))) saveLocal();   // dit tabblad had iets wat het andere nog niet had
  if(changed) render();
}
window.addEventListener('storage',e=>{
  if(e.key===DKEY&&e.newValue) fromOtherTab(e.newValue);
  else if(e.key===CFGKEY) location.reload();               // in een ander tabblad gekoppeld of ontkoppeld
});
/* opslag laten beschermen, zodat de browser hem niet opruimt bij weinig ruimte (2.18.2) */
async function askPersist(){
  const n=$('persistNote');
  try{
    if(!navigator.storage||!navigator.storage.persist) return;
    let ok=await navigator.storage.persisted();
    if(!ok) ok=await navigator.storage.persist();
    n.textContent=ok?'Deze browser bewaart je gegevens blijvend en ruimt ze niet vanzelf op.':
      'Deze browser kan je gegevens opruimen als er weinig ruimte is.'+(cfg?' Ze staan ook versleuteld in GitHub.':' Koppel GitHub of maak af en toe een back-up.');
    n.hidden=false;
  }catch(e){}
}
if(IS_PWA) askPersist();

setGroups(); applySetLayout(); navStates();
showTab('overzicht');   // de app opent altijd op het overzicht
if(!['alle','samen','eigen'].includes(ui.filter)) ui.filter='alle';
if(!coreMode) shareMyIncome();
saveLocal(); renderVer(); render(); renderSyncPanel(); pillIdle(); checkUpdate(true);
if(IS_PWA&&cfg&&!coreMode){Promise.all([keyGet('kSamen'),keyGet('kEigen')]).then(async([s,e])=>{keys={samen:s||null,eigen:e||null}; try{await storeToken(cfg);}catch(e){syncError=e.message;setPill('err','Sync-fout',e.message);} renderSyncPanel(); if(!syncError) sync();});}
if(IS_PWA&&coreMode){ensureCoreRuntime().then(()=>{renderSyncPanel();renderCoreGate();}).catch(e=>{syncError=e.message||'PWA-Core kon niet worden geladen.';renderSyncPanel();renderCoreGate();});}
})();