const test=require("node:test"), assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const root=path.resolve(__dirname,".."), pages=require("../scripts/seo-pages.cjs");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const count=(s,p)=>s.split(p).length-1;

test("cada página usa el gestor local una vez, antes de etiquetas opcionales",()=>{
  for (const {file} of pages) {
    const html=read(file), head=html.split("<head>")[1].split("</head>")[0];
    assert.equal(count(head,'src="js/consent-bootstrap.js"'),1,file);
    assert.equal(count(html,'src="js/consent-ui.js"'),1,file);
    assert.equal(count(html,'id="consent-dialog"'),1,file);
    assert.equal(count(html,'<footer class="site-footer">'),1,file);
    assert.doesNotMatch(html,/googletagmanager\.com|nap5k\.com|GTM-PBT9XXVN|G-3G1V8H7GQ4/,file);
  }
});

test("la integración se conserva en el generador y no usa GA4 directo",()=>{
  const boot=read("js/consent-bootstrap.js");
  assert.equal(count(boot,"GTM-WGHXJBX2"),1);
  assert.equal(count(boot,"12554510"),1);
  assert.doesNotMatch(boot,/gtag\s*\(\s*["'](?:config|event)["']/);
  assert.ok(read("README.md").includes("G-3G1V8H7GQ4"));
  const meta=read("scripts/build-meta.cjs");
  for (const block of ["consent-head","consent-ui","footer"]) assert.ok(meta.includes('"'+block+'"'));
});
