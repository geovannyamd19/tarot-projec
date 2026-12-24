const test=require("node:test"), assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const read=file=>fs.readFileSync(path.join(root,file),"utf8").replace(/\r\n/g,"\n");
const fragment=read("scripts/content/crecimiento-personal.html").trimEnd();
const count=(text,part)=>text.split(part).length-1;

test("el editorial de crecimiento está después de la mesa y solo en su página",()=>{
  const html=read("crecimiento-personal.html"), start="<!-- growth-editorial:start -->";
  assert.ok(html.includes(fragment));
  assert.equal(count(html,start),1);
  assert.ok(html.indexOf(start)>html.indexOf("</dialog>"));
  assert.ok(html.indexOf("<!-- growth-editorial:end -->")<html.indexOf("</main>"));
  for (const {file} of require("../scripts/seo-pages.cjs")) {
    if (file!=="crecimiento-personal.html") assert.equal(count(read(file),start),0,file);
  }
  for (const [,href] of fragment.matchAll(/href="([^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(root,href)),href);
  }
  for (const page of ["tarot-diario","una-carta","tres-cartas","tarot-amor","trabajo-dinero"]) {
    assert.ok(read(page+".html").includes(read("scripts/content/"+page+".html").trimEnd()),page);
  }
});

test("el generador reserva el parcial para crecimiento",()=>{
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
    assert.equal(count(html,"<!-- growth-editorial:start -->"),file==="crecimiento-personal.html"?1:0,file);
  }
  assert.ok(written.get("crecimiento-personal.html").includes(fragment));
});

test("los arcanos citados tienen significado de crecimiento en el catálogo",()=>{
  const context=vm.createContext({window:{}});
  vm.runInContext(read("data/arcanos.js"),context);
  for (const [name,theme] of [
    ["El Ermitaño","prioridades"],["La Estrella","progreso"],["La Fuerza","emociones"],
    ["El Mago","herramientas"],["La Templanza","recuperación"]
  ]) {
    const card=context.window.TarotCards.find(c=>c.name===name);
    assert.ok(card && card.meanings.crecimiento.toLowerCase().includes(theme),name);
    assert.ok(fragment.includes("<h3>"+name+"</h3>"),name);
  }
});
