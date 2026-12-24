const test=require("node:test"), assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const read=file=>fs.readFileSync(path.join(root,file),"utf8").replace(/\r\n/g,"\n");
const fragment=read("scripts/content/guia-arcanos.html").trim();
const count=(text,part)=>text.split(part).length-1;
const context=vm.createContext({window:{}});
vm.runInContext(read("data/arcanos.js"),context);
const cards=context.window.TarotCards;

test("la guía conserva sus 22 fichas, índice y anclas locales",()=>{
  const html=read("guia-arcanos.html");
  assert.equal(cards.length,22);
  assert.equal(new Set(cards.map(c=>c.id)).size,22);
  for (const card of cards) {
    assert.equal(count(html,'<article class="arcana-entry" id="'+card.id+'">'),1,card.name);
    assert.equal(count(html,'href="#'+card.id+'"'),1,card.name);
    assert.ok(html.includes("<h2>"+card.name+"</h2>"),card.name);
  }
  const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
  for (const [,anchor] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(anchor),anchor);
  for (const [,file] of html.matchAll(/href="([^"#]+\.html)(?:#[^"]*)?"/g)) {
    assert.ok(fs.existsSync(path.join(root,file)),file);
  }
});

test("el editorial es estático y exclusivo de la guía",()=>{
  const html=read("guia-arcanos.html"), start="<!-- guide-editorial:start -->";
  assert.ok(html.includes(fragment));
  assert.equal(count(html,start),1);
  assert.ok(html.indexOf(start)<html.indexOf('<article class="arcana-entry"'));
  for (const {file} of require("../scripts/seo-pages.cjs")) {
    if (file!=="guia-arcanos.html") assert.equal(count(read(file),start),0,file);
  }
  for (const page of ["tarot-diario","una-carta","tres-cartas","tarot-amor","trabajo-dinero","crecimiento-personal"]) {
    assert.ok(read(page+".html").includes(read("scripts/content/"+page+".html").trim()),page);
  }
  assert.ok(read("index.html").includes(read("scripts/content/inicio.html").trim()));
});

test("el generador de la guía conserva el parcial y las fichas",()=>{
  const written=new Map();
  const mockFs={
    readFileSync:fs.readFileSync,
    writeFileSync:(file,html)=>written.set(path.basename(file),html.replace(/\r\n/g,"\n"))
  };
  const load=id=>id==="node:fs"?mockFs:id==="node:path"?path:id==="node:vm"?vm:null;
  vm.runInNewContext(read("scripts/generate-guide.cjs"),{
    require:load,module:{},__dirname:path.join(root,"scripts"),console:{log(){}}
  });
  const html=written.get("guia-arcanos.html");
  assert.ok(html.includes(fragment));
  assert.equal(count(html,"<!-- guide-editorial:start -->"),1);
  for (const card of cards) {
    assert.equal(count(html,'id="'+card.id+'"'),1,card.name);
    assert.equal(count(html,'href="#'+card.id+'"'),1,card.name);
  }
});
