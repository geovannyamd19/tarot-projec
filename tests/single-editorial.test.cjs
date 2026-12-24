const test=require("node:test"), assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const read=file=>fs.readFileSync(path.join(root,file),"utf8").replace(/\r\n/g,"\n");
const fragment=read("scripts/content/una-carta.html").trimEnd();
const count=(text,part)=>text.split(part).length-1;

test("el editorial de una carta está después de la mesa y solo en su página",()=>{
  const html=read("una-carta.html"), start="<!-- single-editorial:start -->";
  assert.ok(html.includes(fragment));
  assert.equal(count(html,start),1);
  assert.ok(html.indexOf(start)>html.indexOf("</dialog>"));
  assert.ok(html.indexOf("<!-- single-editorial:end -->")<html.indexOf("</main>"));
  for (const {file} of require("../scripts/seo-pages.cjs")) {
    if (file!=="una-carta.html") assert.equal(count(read(file),start),0,file);
  }
  for (const [,href] of fragment.matchAll(/href="([^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(root,href)),href);
  }
});

test("el generador reserva el parcial para la modalidad una",()=>{
  const written=new Map();
  const mockFs={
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
    assert.equal(count(html,"<!-- single-editorial:start -->"),file==="una-carta.html"?1:0,file);
  }
  assert.ok(written.get("una-carta.html").includes(fragment));
});
