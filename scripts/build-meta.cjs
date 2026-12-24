// Genera metadatos sociales y SEO, sitemap y robots desde un único registro.
const fs=require("node:fs");
const path=require("node:path");
const pages=require("./seo-pages.cjs");
const root=path.resolve(__dirname,"..");
const config=JSON.parse(fs.readFileSync(path.join(root,"config/site.json"),"utf8"));
if (!config.publicBaseUrl) throw new Error("Configura publicBaseUrl para generar las URLs canónicas.");
const url=new URL(config.publicBaseUrl);
if (url.protocol!=="https:" || url.search || url.hash) {
  throw new Error("Configura una URL HTTPS pública sin parámetros ni fragmentos.");
}
if (!url.pathname.endsWith("/")) url.pathname+="/";
const base=url.href;
const escape=s=>s.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const pageUrl=page=>new URL(page.path,base).href;
if (new Set(pages.map(p=>p.file)).size!==pages.length ||
    new Set(pages.map(p=>pageUrl(p))).size!==pages.length) {
  throw new Error("Hay páginas o rutas duplicadas en seo-pages.cjs.");
}
// Una página nueva requiere una decisión explícita sobre su inclusión en el sitemap.
for (const file of fs.readdirSync(root).filter(f=>f.endsWith(".html"))) {
  // Los archivos de verificación de Google no son páginas editoriales.
  if (/^google[0-9a-f]+\.html$/i.test(file)) continue;
  if (!pages.some(p=>p.file===file)) throw new Error("Registra la página en seo-pages.cjs: "+file);
}
const image=new URL(config.socialImage,base).href;
const partial=name=>fs.readFileSync(path.join(root,"scripts/partials",name+".html"),"utf8").trim();
function installBlock(html,name,insert) {
  const block=new RegExp("^[ \\t]*<!-- "+name+":start -->[\\s\\S]*?<!-- "+name+":end -->[ \\t]*\\r?\\n?","gm");
  return insert(html.replace(block,""),partial(name));
}
const homeEditorial=fs.readFileSync(path.join(root,"scripts/content/inicio.html"),"utf8").trimEnd();
const homeBlock=/<!-- home-editorial:start -->[\s\S]*?<!-- home-editorial:end -->/g;
const outputs=pages.map(page=>{
  const target=path.join(root,page.file);
  let html=fs.readFileSync(target,"utf8").replace(/\s*<!-- social-meta:start -->[\s\S]*?<!-- social-meta:end -->/g,"");
  html=installBlock(html,"consent-head",(h,block)=>{
    if (!/<meta charset="utf-8">/i.test(h)) throw new Error("Falta charset en "+page.file);
    return h.replace(/<meta charset="utf-8">/i,m=>m+"\n  "+block);
  });
  html=installBlock(html,"consent-ui",(h,block)=>{
    if (!/<body\b[^>]*>/i.test(h)) throw new Error("Falta body en "+page.file);
    return h.replace(/<body\b[^>]*>/i,m=>m+"\n  "+block);
  });
  const footer=/\s*<footer class="site-footer">[\s\S]*?<\/footer>/i;
  const footerBlock=/<!-- site-footer:start -->[\s\S]*?<!-- site-footer:end -->/g;
  if (footerBlock.test(html)) {
    footerBlock.lastIndex=0;
    html=html.replace(footerBlock,()=>partial("footer"));
  } else {
    if (!footer.test(html)) throw new Error("Falta footer en "+page.file);
    html=html.replace(footer,()=>"\n  "+partial("footer"));
  }
  if (page.file==="index.html") {
    if ([...html.matchAll(homeBlock)].length!==1) throw new Error("Falta o se repite el bloque editorial de inicio.");
    html=html.replace(homeBlock,()=>homeEditorial.trimStart());
  }
  const title=/<title>(.*?)<\/title>/.exec(html)?.[1];
  const description=/<meta name="description" content="([^"]*)">/.exec(html)?.[1];
  if (!title || !description) throw new Error("Faltan título o descripción en "+page.file);
  const canonical=pageUrl(page);
  const tags=[
    "<!-- social-meta:start -->",
    '<link rel="canonical" href="'+escape(canonical)+'">',
    '<meta property="og:type" content="website">',
    '<meta property="og:title" content="'+escape(title)+'">',
    '<meta property="og:description" content="'+escape(description)+'">',
    '<meta property="og:url" content="'+escape(canonical)+'">',
    '<meta property="og:image" content="'+escape(image)+'">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="'+escape(title)+'">',
    '<meta name="twitter:description" content="'+escape(description)+'">',
    '<meta name="twitter:image" content="'+escape(image)+'">',
    "<!-- social-meta:end -->"
  ];
  if (!html.includes("</head>")) throw new Error("Falta head en "+page.file);
  return [target,html.replace("</head>","  "+tags.join("\n  ")+"\n</head>")];
});
for (const [target,html] of outputs) fs.writeFileSync(target,html,"utf8");
const urls=pages.filter(p=>p.sitemap).map(p=>"  <url><loc>"+escape(pageUrl(p))+"</loc></url>");
const sitemap=['<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls,"</urlset>",""].join("\n");
fs.writeFileSync(path.join(root,"sitemap.xml"),sitemap,"utf8");
fs.writeFileSync(path.join(root,"robots.txt"),
  "User-agent: *\nAllow: /\n\nSitemap: "+new URL("sitemap.xml",base).href+"\n","utf8");
fs.writeFileSync(path.join(root,"js/site-config.js"),
  "/* Generado por scripts/build-meta.cjs. */\nwindow.TarotSiteConfig = "+JSON.stringify({...config,publicBaseUrl:base})+";\n","utf8");
console.log("Metadatos SEO y sitemap generados con "+urls.length+" URLs.");
