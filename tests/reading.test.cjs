const test=require("node:test"), assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const source=file=>fs.readFileSync(path.join(root,file),"utf8");
class Element {
  constructor() {
    this.children=[];this.events={};this.attributes={};this.value="";this.hidden=false;this.disabled=false;
    this.style={setProperty:(k,v)=>{this.style[k]=v;}};
    const classes=new Set();
    this.classList={add:v=>classes.add(v),remove:v=>classes.delete(v),toggle:(v,on)=>on?classes.add(v):classes.delete(v)};
  }
  append(...items){this.children.push(...items);}
  replaceChildren(...items){this.children=items;}
  setAttribute(k,v){this.attributes[k]=v;}
  getAttribute(k){return this.attributes[k] ?? null;}
  removeAttribute(k){delete this.attributes[k];}
  addEventListener(k,fn){this.events[k]=fn;}
  click(){if(!this.disabled) return this.events.click?.();}
  showModal(){this.open=true;}
  focus(){} scrollIntoView(){}
}
function session(mode,hash="",options={}) {
  const elements=new Map(), calls=[], opened=[], copied=[];
  const document={body:{dataset:{mode}},getElementById(id){
    if(!elements.has(id)) elements.set(id,new Element());return elements.get(id);
  },createElement(){return new Element();}};
  const window={matchMedia:()=>({matches:true}),TarotSiteConfig:options.config,
    open:url=>{opened.push(url);return options.blockPopup?null:{};}};
  const context=vm.createContext({window,document,location:{search:"",hash,href:"http://127.0.0.1:8000/tres-cartas.html"},URLSearchParams,URL,
    navigator:{clipboard:{writeText:async text=>copied.push(text)}},Uint32Array,setTimeout:fn=>fn(),clearTimeout(){}});
  window.isSecureContext=true;
  for(const file of ["data/arcanos.js","data/narrativas.js","data/invertidas-tematicas.js","js/art.js","js/sharing.js","js/domain/readings.js"]) {
    vm.runInContext(source(file),context);
  }
  for(const name of ["TarotCards","TarotNarratives","TarotReversedThemes","TarotArt","TarotSharing","TarotDomain"]) context[name]=window[name];
  context.TarotSound={play:k=>calls.push(k),activate:async v=>v};
  vm.runInContext(source("js/reading.js"),context);
  return {context,calls,opened,copied,el:id=>document.getElementById(id)};
}
test("22 cartas completas, originales y temáticas",()=>{
  const {context:c}=session("una");
  assert.equal(c.TarotCards.length,22);
  assert.equal(new Set(c.TarotCards.map(x=>x.id)).size,22);
  for(const card of c.TarotCards){
    for(const field of ["general","amor","trabajo","crecimiento","invertida"]) assert.ok(card.meanings[field].length>15);
    assert.equal(c.TarotNarratives[card.number].length,5);
    assert.equal(c.TarotReversedThemes[card.number].length,3);
    assert.match(c.TarotArt.card(card),/<svg/);
  }
});
test("abanico completo, navegación, selección y reinicio en cada modo",()=>{
  for(const mode of ["una","amor","trabajo","crecimiento","tres"]){
    const {el,calls}=session(mode);
    assert.equal(el("deck").children.length,6);
    el("next-page").click();el("next-page").click();el("next-page").click();
    assert.equal(el("deck").children.length,5);
    el("previous-page").click();el("previous-page").click();el("previous-page").click();
    el("shuffle").click();assert.ok(calls.includes("shuffle"));
    el("deck").children[0].click();
    if(mode==="tres"){el("deck").children[1].click();el("deck").children[2].click();}
    assert.equal(el("results").hidden,false);
    assert.equal(el("result-grid").children.length,mode==="tres"?3:1);
    assert.ok(calls.includes("reveal"));assert.ok(calls.includes("transition"));
    el("whatsapp").click();assert.equal(el("sharing-setup").open,true);
    el("customize").click();assert.equal(el("card-studio").hidden,false);
    el("customize").click();assert.equal(el("card-studio").hidden,true);
    el("restart").click();assert.equal(el("results").hidden,true);
  }
});
test("compartir incluye ambas interpretaciones y URL pública configurada",async ()=>{
  for(const mode of ["una","tres","amor","trabajo","crecimiento","diario"]){
    const {el,opened,copied,context}=session(mode,"",{config:{publicBaseUrl:"https://example.org/tarot/"}});
    el("deck").children[0].click();
    if(mode==="tres"){el("deck").children[1].click();el("deck").children[2].click();}
    el("facebook").click();el("whatsapp").click();
    await el("copy-link").click();
    const fb=new URL(opened[0]), wa=new URL(opened[1]);
    const url=fb.searchParams.get("u"), message=wa.searchParams.get("text");
    assert.match(url,/^https:\/\/example\.org\/tarot\/lectura\.html#lectura=/);
    assert.equal(copied[0],url);assert.equal(el("share-status").textContent,"Enlace copiado.");
    assert.ok(message.includes(url) && message.includes("Una pausa con el tarot") && message.includes("Entretenimiento y reflexión personal"));
    const cards=el("result-grid").children;
    for(const card of cards){
      assert.ok(message.includes(card.children[2].textContent.replace(" · Invertida","")));
      assert.ok(message.includes(card.children[3].textContent));
      assert.ok(message.includes(card.children[4].textContent));
    }
    assert.equal(context.TarotSharing.facebookUrl(""),"");
  }
});
test("Facebook informa si el navegador bloquea la ventana",()=>{
  const {el}=session("una","",{config:{publicBaseUrl:"https://example.org/"},blockPopup:true});
  el("deck").children[0].click();el("facebook").click();
  assert.match(el("share-status").textContent,/No se pudo abrir/);
});
test("reto compartido permite elegir una de tres cartas y conserva sus identidades",async ()=>{
  const sender=session("amor","",{config:{publicBaseUrl:"https://example.org/tarot/"}});
  sender.el("deck").children[0].click();
  sender.el("create-challenge").click();
  const href=sender.el("challenge-try").href;
  const hash=href.slice(href.indexOf("#"));
  const cards=sender.context.TarotSharing.decodeChallenge(hash,sender.context.TarotCards);
  assert.equal(cards.length,3);assert.equal(new Set(cards.map(e=>e.card.id)).size,3);
  await sender.el("challenge-copy").click();
  assert.match(sender.copied[0],/^https:\/\/example\.org\/tarot\/lectura\.html#reto=/);
  const recipient=session("una",hash);
  assert.equal(recipient.el("deck").children.length,3);
  recipient.el("deck").children[1].click();
  assert.equal(recipient.el("results").hidden,false);
  assert.ok(recipient.el("result-grid").children[0].children[2].textContent.includes(cards[1].card.name));
  recipient.el("restart").click();
  assert.equal(recipient.el("deck").children.length,3);
  assert.equal(sender.context.TarotSharing.decodeChallenge("#reto=reto~major-1:u,major-1:r,major-2:u",sender.context.TarotCards),null);
});
test("diario estable y enlace de lectura restaurable sin datos personales",()=>{
  const daily=session("diario");
  daily.el("deck").children[0].click();
  const first=daily.el("result-grid").children[0].children[2].textContent;
  daily.el("restart").click();daily.el("deck").children[0].click();
  assert.equal(daily.el("result-grid").children[0].children[2].textContent,first);
  const {context:c}=session("tres");
  const entries=c.TarotCards.slice(0,3).map((card,i)=>({card,reversed:i===1}));
  const hash="#lectura="+encodeURIComponent(c.TarotSharing.encode("tres",entries));
  const restored=session("una",hash);
  assert.equal(restored.el("result-grid").children.length,3);
  assert.equal(c.TarotSharing.decode("#lectura=tres~major-1:u,major-1:r,major-2:u",c.TarotCards,{tres:{positions:[1,2,3]}}),null);
  assert.equal(c.TarotSharing.publicUrl("tres",entries), "");
  assert.match(c.TarotSharing.publicUrl("tres",entries,{publicBaseUrl:"https://example.org/tarot/"}),/^https:\/\/example\.org\/tarot\/lectura\.html#lectura=/);
});
test("páginas y recursos locales disponibles",()=>{
  for(const page of ["index.html","lectura.html","tarot-diario.html","una-carta.html","tres-cartas.html","tarot-amor.html","trabajo-dinero.html","crecimiento-personal.html"]){
    const html=source(page);assert.match(html,/property="og:title"/);
    for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){
      const ref=match[1].split(/[?#]/)[0];
      if(ref&&!ref.includes(":")) assert.ok(fs.existsSync(path.join(root,ref)),page+" → "+ref);
    }
  }
  assert.equal(fs.readFileSync(path.join(root,"assets/og-tarot.png")).subarray(1,4).toString(),"PNG");
  const home=source("index.html");
  assert.ok(home.indexOf('id="tematicas"')<home.indexOf('id="lecturas"'));
  for(const page of ["tarot-amor.html","trabajo-dinero.html","crecimiento-personal.html"]){
    assert.ok(home.indexOf('href="'+page+'"')>home.indexOf('id="tematicas"'));
  }
  const guide=source("guia-arcanos.html");
  assert.equal([...guide.matchAll(/<article class="arcana-entry" id="major-\d+">/g)].length,22);
  assert.ok(guide.includes("Un ejemplo cotidiano") && guide.includes("Si aparece invertida"));
});
test("las tiradas aleatorias no repiten cartas",()=>{
  const seen=new Set();
  for(let i=0;i<100;i++){
    const {el}=session("tres");
    [0,1,2].forEach(n=>el("deck").children[n].click());
    const names=el("result-grid").children.map(a=>a.children[2].textContent.replace(" · Invertida",""));
    assert.equal(new Set(names).size,3);seen.add(names[0]);
  }
  assert.ok(seen.size>5);
});

test("reglas de dominio conservan las cartas y permiten ampliar el catálogo",()=>{
  const {context:c}=session("una");
  const domain=c.TarotDomain, cards=Array.from(c.TarotCards);
  const deck=domain.createDeck(cards,()=>0.5);
  assert.equal(deck.length,22);
  assert.equal(new Set(Array.from(deck,e=>e.card.id)).size,22);
  assert.equal(cards[0].id,c.TarotCards[0].id);
  const day=new Date(2026,11,23);
  assert.equal(domain.dailyCard(cards,day).card.id,domain.dailyCard(cards,day).card.id);
  for(const size of [0,1,22,78]){
    const pages=Array.from(domain.deckPages(size),r=>Array.from(r));
    assert.equal(pages.reduce((total,[a,b])=>total+b-a,0),size);
    assert.ok(pages.every(([a,b])=>b>a && b-a<=6));
    for(let i=1;i<pages.length;i++) assert.equal(pages[i-1][1],pages[i][0]);
  }
});
