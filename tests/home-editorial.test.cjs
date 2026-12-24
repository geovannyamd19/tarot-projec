const test=require("node:test"), assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const read=file=>fs.readFileSync(path.join(root,file),"utf8").replace(/\r\n/g,"\n");
const fragment=read("scripts/content/inicio.html").trim();
const count=(text,part)=>text.split(part).length-1;

test("el editorial de inicio es exclusivo y enlaza las seis modalidades y la guía",()=>{
  const home=read("index.html");
  assert.ok(home.includes(fragment));
  assert.equal(count(home,"<!-- home-editorial:start -->"),1);
  assert.equal(count(home,'id="guia"'),1);
  for (const page of ["tarot-diario","una-carta","tres-cartas","tarot-amor","trabajo-dinero","crecimiento-personal"]) {
    assert.ok(fragment.includes('href="'+page+'.html"'),page);
    assert.ok(read(page+".html").includes(read("scripts/content/"+page+".html").trim()),page);
  }
  assert.ok(fragment.includes('href="guia-arcanos.html"'));
  for (const [,href] of fragment.matchAll(/href="([^"]+)"/g)) assert.ok(fs.existsSync(path.join(root,href)),href);
  for (const {file} of require("../scripts/seo-pages.cjs")) {
    if (file!=="index.html") assert.equal(count(read(file),"<!-- home-editorial:start -->"),0,file);
  }
});

test("el generador SEO restaura el parcial únicamente en inicio",()=>{
  const written=new Map();
  const mockFs={
    readdirSync:fs.readdirSync,
    readFileSync:(file,encoding)=>{
      const text=fs.readFileSync(file,encoding);
      return path.basename(file)==="index.html"?text.replace(/<!-- home-editorial:start -->[\s\S]*?<!-- home-editorial:end -->/,"<!-- home-editorial:start -->anterior<!-- home-editorial:end -->"):text;
    },
    writeFileSync:(file,text)=>written.set(path.basename(file),text.replace(/\r\n/g,"\n"))
  };
  const load=id=>id==="node:fs"?mockFs:id==="node:path"?path:id==="./seo-pages.cjs"?require("../scripts/seo-pages.cjs"):null;
  vm.runInNewContext(read("scripts/build-meta.cjs"),{
    require:load,__dirname:path.join(root,"scripts"),URL,console:{log(){}}
  });
  assert.ok(written.get("index.html").includes(fragment));
  assert.equal(count(written.get("index.html"),"<!-- home-editorial:start -->"),1);
  for (const {file} of require("../scripts/seo-pages.cjs")) {
    if (file!=="index.html") assert.equal(count(written.get(file),"<!-- home-editorial:start -->"),0,file);
  }
});
