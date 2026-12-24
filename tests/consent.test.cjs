const test=require("node:test"), assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const root=path.resolve(__dirname,".."), pages=require("../scripts/seo-pages.cjs");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const source=read("js/consent-bootstrap.js");
function browser(store=new Map(),fail=false) {
  const scripts=[], events={}, changes=[];
  let reloads=0;
  const window={
    name:"",location:{origin:"https://example.test",pathname:"/lectura",hash:"#lectura=private",reload(){reloads++;}},
    localStorage:{
      getItem(k){if(fail)throw Error();return store.get(k)??null;},
      setItem(k,v){if(fail)throw Error();store.set(k,v);},
      removeItem(k){if(fail)throw Error();store.delete(k);}
    },
    addEventListener(n,fn){events[n]=fn;},
    dispatchEvent(e){changes.push(e);}
  };
  const document={
    head:{appendChild(s){scripts.push(s);}},
    getElementById(id){return scripts.find(s=>s.id===id);},
    createElement(){return {dataset:{}};}
  };
  class CustomEvent {constructor(type,opts){this.type=type;this.detail=opts.detail;}}
  vm.runInNewContext(source,{window,document,CustomEvent,Date});
  return {window,scripts,events,changes,store,reloads:()=>reloads,consent:window.TarotConsent};
}
const prefs=(analytics,advertising)=>({analytics,advertising});
const commands=b=>b.window.dataLayer.filter(x=>typeof x.length==="number").map(x=>Array.from(x));

test("primera visita y rechazo no cargan servicios opcionales",()=>{
  const b=browser();
  assert.equal(b.scripts.length,0);
  const defaults=commands(b).find(x=>x[0]==="consent"&&x[1]==="default")[2];
  for(const key of ["analytics_storage","ad_storage","ad_user_data","ad_personalization"]) assert.equal(defaults[key],"denied");
  const set=commands(b).find(x=>x[0]==="set")[1];
  assert.equal(set.page_location,"https://example.test/lectura");
  assert.equal(set.page_referrer,"");
  b.consent.save(prefs(false,false));
  assert.equal(b.scripts.length,0);
  assert.equal(browser(b.store).consent.get().analytics,false);
});

test("analítica, publicidad y aceptación completa cargan solo los servicios elegidos",()=>{
  for(const [a,p] of [[true,false],[false,true],[true,true]]) {
    const b=browser();
    b.consent.save(prefs(a,p));
    b.consent.save(prefs(a,p));
    assert.equal(b.scripts.length,Number(a)+Number(p));
    assert.equal(b.scripts.some(s=>s.id==="tarot-gtm"),a);
    const ad=b.scripts.find(s=>s.id==="tarot-monetag");
    assert.equal(!!ad,p);
    if(ad)assert.equal(ad.dataset.zone,"12554510");
    const state=commands(b).filter(x=>x[0]==="consent"&&x[1]==="update").at(-1)[2];
    assert.equal(state.analytics_storage,a?"granted":"denied");
    assert.equal(state.ad_storage,p?"granted":"denied");
    assert.equal(state.ad_user_data,p?"granted":"denied");
    assert.equal(state.ad_personalization,"denied");
    assert.equal(browser(b.store).scripts.length,Number(a)+Number(p));
  }
});

test("cambiar o retirar permisos recarga y conserva la nueva elección",()=>{
  const b=browser();
  b.consent.save(prefs(true,true));
  b.consent.save(prefs(false,true));
  assert.equal(b.reloads(),1);
  const next=browser(b.store);
  assert.deepEqual(next.scripts.map(s=>s.id),["tarot-monetag"]);
  next.consent.save(prefs(false,false));
  assert.equal(next.reloads(),1);
  assert.equal(browser(b.store).scripts.length,0);
});

test("cambios entre pestañas, preferencias inválidas y almacenamiento no disponible",()=>{
  const b=browser();
  b.consent.save(prefs(true,false));
  b.events.storage({key:"tarot-consent",newValue:JSON.stringify({version:1,date:new Date().toISOString(),...prefs(false,false)})});
  assert.equal(b.reloads(),1);
  const invalid=new Map([["tarot-consent",'{"version":99}']]);
  assert.equal(browser(invalid).scripts.length,0);
  const blocked=browser(new Map(),true);
  assert.equal(blocked.consent.save(prefs(true,true)),false);
  assert.equal(blocked.scripts.length,0);
});

test("footer, rutas legales y UI están presentes en todas las páginas",()=>{
  for(const {file} of pages) {
    const html=read(file);
    for(const slug of ["aviso-legal","privacidad","cookies","terminos","descargo"]) {
      assert.ok(html.includes('href="'+slug+'.html"'),file);
      assert.ok(fs.existsSync(path.join(root,slug+".html")),slug);
    }
    assert.equal(html.split("data-consent-open").length-1,1,file);
  }
  for(const slug of ["aviso-legal","privacidad","cookies","terminos","descargo"]) {
    const html=read(slug+".html");
    assert.match(html,/noindex,follow/);
    assert.match(html,/PENDIENTE|BORRADOR PENDIENTE/);
  }
});
