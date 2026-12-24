const test=require("node:test"), assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const root=path.resolve(__dirname,"..");
const pages=require("../scripts/seo-pages.cjs");
const read=file=>fs.readFileSync(path.join(root,file),"utf8");
const config=JSON.parse(read("config/site.json"));
const base=new URL(config.publicBaseUrl.replace(/\/?$/,"/"));
const pageUrl=page=>new URL(page.path,base).href;
const image=new URL(config.socialImage,base).href;
const occurrences=(text,part)=>text.split(part).length-1;

test("registro SEO cubre las páginas públicas de la raíz",()=>{
  const files=fs.readdirSync(root).filter(f=>f.endsWith(".html") && !/^google[0-9a-f]+\.html$/i.test(f)).sort();
  assert.deepEqual(pages.map(p=>p.file).sort(),files);
  assert.equal(new Set(pages.map(pageUrl)).size,pages.length);
});

test("canonical, tarjetas sociales y gestor de consentimiento únicos",()=>{
  for (const page of pages) {
    const html=read(page.file), head=html.split("<head>")[1].split("</head>")[0];
    assert.equal(occurrences(html,'rel="canonical"'),1,page.file);
    assert.ok(head.includes('<link rel="canonical" href="'+pageUrl(page)+'">'),page.file);
    assert.ok(head.includes('<meta property="og:url" content="'+pageUrl(page)+'">'),page.file);
    assert.ok(head.includes('<meta name="twitter:card" content="summary_large_image">'),page.file);
    for (const key of ["title","description","image"]) {
      assert.equal(occurrences(head,'name="twitter:'+key+'"'),1,page.file);
    }
    assert.ok(head.includes('<meta name="twitter:image" content="'+image+'">'),page.file);
    assert.equal(occurrences(html,'src="js/consent-bootstrap.js"'),1,page.file);
    assert.equal(occurrences(head,'src="js/consent-bootstrap.js"'),1,page.file);
    assert.doesNotMatch(html,/nap5k\.com|googletagmanager\.com/,page.file);
  }
});

test("sitemap contiene solo las rutas registradas para indexación",()=>{
  const xml=read("sitemap.xml");
  assert.ok(xml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  const urls=Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g),m=>m[1]);
  assert.deepEqual(urls,pages.filter(p=>p.sitemap).map(pageUrl));
  assert.equal(new Set(urls).size,urls.length);
  assert.ok(!urls.includes(new URL("lectura",base).href));
  assert.ok(!xml.includes("<lastmod>"));
  for (const page of pages) assert.ok(fs.existsSync(path.join(root,page.file)));
});

test("robots permite el rastreo y anuncia el sitemap",()=>{
  const robots=read("robots.txt");
  assert.match(robots,/User-agent: \*/i);
  assert.match(robots,/Allow: \//i);
  assert.doesNotMatch(robots,/Disallow:/i);
  assert.ok(robots.includes("Sitemap: "+new URL("sitemap.xml",base).href));
});
