const test=require("node:test"), assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const read=file=>fs.readFileSync(path.join(root,file),"utf8").replace(/\r\n/g,"\n");
const fragment=read("scripts/content/tres-cartas.html").trimEnd();
const count=(text,part)=>text.split(part).length-1;

test("el editorial de tres cartas es exclusivo y enlaza a una carta",()=>{
  const html=read("tres-cartas.html"), start="<!-- triple-editorial:start -->";
  assert.ok(html.includes(fragment));
  assert.equal(count(html,start),1);
  assert.ok(html.indexOf(start)>html.indexOf("</dialog>"));
  assert.ok(html.indexOf("<!-- triple-editorial:end -->")<html.indexOf("</main>"));
  for (const {file} of require("../scripts/seo-pages.cjs")) {
    if (file!=="tres-cartas.html") assert.equal(count(read(file),start),0,file);
  }
  for (const [,href] of fragment.matchAll(/href="([^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(root,href)),href);
  }
  assert.ok(fragment.includes('href="una-carta.html"'));
  for (const [page,partial] of [["tarot-diario.html","tarot-diario.html"],["una-carta.html","una-carta.html"]]) {
    assert.ok(read(page).includes(read("scripts/content/"+partial).trimEnd()),page);
  }
});

test("el generador reserva el parcial para tres cartas",()=>{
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
    assert.equal(count(html,"<!-- triple-editorial:start -->"),file==="tres-cartas.html"?1:0,file);
  }
  assert.ok(written.get("tres-cartas.html").includes(fragment));
});

test("el ejemplo usa arcanos y significados del catálogo",()=>{
  const context=vm.createContext({window:{}});
  vm.runInContext(read("data/arcanos.js"),context);
  const cards=context.window.TarotCards;
  for (const [name,position,meaning,example] of [
    ["El Ermitaño","Pasado","introspección","revisar tu experiencia"],
    ["El Mago","Presente","recursos","herramientas y habilidades"],
    ["La Templanza","Futuro","equilibrio","ritmo sostenible"]
  ]) {
    const card=cards.find(c=>c.name===name);
    assert.ok(card && card.meanings.general.includes(meaning),name);
    assert.ok(fragment.includes(position+" · "+name),name);
    assert.ok(fragment.includes(example),name);
  }
});
