const test=require("node:test"), assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const read=file=>fs.readFileSync(path.join(root,file),"utf8").replace(/\r\n/g,"\n");
const fragment=read("scripts/content/tarot-amor.html").trimEnd();
const count=(text,part)=>text.split(part).length-1;

test("el editorial de amor está después de la mesa y solo en su página",()=>{
  const html=read("tarot-amor.html"), start="<!-- love-editorial:start -->";
  assert.ok(html.includes(fragment));
  assert.equal(count(html,start),1);
  assert.ok(html.indexOf(start)>html.indexOf("</dialog>"));
  assert.ok(html.indexOf("<!-- love-editorial:end -->")<html.indexOf("</main>"));
  for (const {file} of require("../scripts/seo-pages.cjs")) {
    if (file!=="tarot-amor.html") assert.equal(count(read(file),start),0,file);
  }
  for (const [,href] of fragment.matchAll(/href="([^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(root,href)),href);
  }
  for (const [page,partial] of [
    ["tarot-diario.html","tarot-diario.html"],["una-carta.html","una-carta.html"],["tres-cartas.html","tres-cartas.html"]
  ]) assert.ok(read(page).includes(read("scripts/content/"+partial).trimEnd()),page);
});

test("el generador reserva el parcial para amor",()=>{
  const written=new Map(), mockFs={
    readFileSync:fs.readFileSync,
    writeFileSync:(file,html)=>written.set(path.basename(file),html.replace(/\r\n/g,"\n"))
  };
  const load=id=>id==="node:fs"?mockFs:id==="node:path"?path:
    ["./generate-guide.cjs","./build-meta.cjs"].includes(id)?{}:null;
  vm.runInNewContext(read("scripts/generate-pages.cjs"),{
    require:load,__dirname:path.join(root,"scripts"),console:{log(){}}
  });
  assert.equal(written.size,6);
  for (const [file,html] of written) {
    assert.equal(count(html,"<!-- love-editorial:start -->"),file==="tarot-amor.html"?1:0,file);
  }
  assert.ok(written.get("tarot-amor.html").includes(fragment));
});

test("los arcanos citados tienen significado amoroso en el catálogo",()=>{
  const context=vm.createContext({window:{}});
  vm.runInNewContext(read("data/arcanos.js"),context);
  for (const [name,theme] of [
    ["Los Enamorados","reciprocidad"],["La Templanza","comunicación"],["La Estrella","confianza"],
    ["La Justicia","equitativos"],["El Ermitaño","espacio personal"]
  ]) {
    const card=context.window.TarotCards.find(c=>c.name===name);
    assert.ok(card && card.meanings.amor.toLowerCase().includes(theme),name);
    assert.ok(fragment.includes("<h3>"+name+"</h3>"),name);
  }
});
