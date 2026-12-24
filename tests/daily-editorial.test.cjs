const test=require("node:test"), assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const read=file=>fs.readFileSync(path.join(root,file),"utf8");
const fragment=read("scripts/content/tarot-diario.html").trimEnd();
const count=(text,part)=>text.split(part).length-1;

test("el contenido diario está después de la mesa y solo en su página",()=>{
  const daily=read("tarot-diario.html");
  assert.ok(daily.includes(fragment));
  assert.equal(count(daily,"<!-- daily-editorial:start -->"),1);
  assert.ok(daily.indexOf("</dialog>")>=0);
  assert.ok(daily.indexOf("<!-- daily-editorial:start -->")>daily.indexOf("</dialog>"));
  assert.ok(daily.indexOf("<!-- daily-editorial:end -->")<daily.indexOf("</main>"));
  for (const file of fs.readdirSync(root).filter(f=>f.endsWith(".html") && f!=="tarot-diario.html")) {
    assert.equal(count(read(file),"<!-- daily-editorial:start -->"),0,file);
  }
  for (const [,href] of fragment.matchAll(/href="([^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(root,href)),href);
  }
});

test("el generador incorpora el editorial únicamente en la modalidad diaria",()=>{
  const written=new Map();
  const mockFs={
    readFileSync:fs.readFileSync,
    writeFileSync:(file,html)=>written.set(path.basename(file),html)
  };
  const load=id=>id==="node:fs"?mockFs:id==="node:path"?path:
    ["./generate-guide.cjs","./build-meta.cjs"].includes(id)?{}:null;
  vm.runInNewContext(read("scripts/generate-pages.cjs"),{
    require:load,__dirname:path.join(root,"scripts"),console:{log(){}}
  });
  assert.equal(written.size,6);
  for (const [file,html] of written) {
    assert.equal(count(html,"<!-- daily-editorial:start -->"),file==="tarot-diario.html"?1:0,file);
  }
  assert.ok(written.get("tarot-diario.html").includes(fragment));
});
