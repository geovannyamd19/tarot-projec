// Construye una guía legible e indexable sin depender de JavaScript en el navegador.
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const editorial=fs.readFileSync(path.join(root,"scripts/content/guia-arcanos.html"),"utf8").trimEnd();
const context=vm.createContext({window:{}});
for (const file of ["data/arcanos.js","data/narrativas.js","data/guia.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root,file),"utf8"),context,{filename:file});
}
const {TarotCards:cards,TarotNarratives:stories,TarotGuide:guide}=context.window;
if (cards.length!==guide.length) throw new Error("Faltan entradas de la guía.");
const escape=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
const slug=card=>card.id;
const index=cards.map(c=>`<a href="#${slug(c)}">${escape(c.name)}</a>`).join("\n");
const articles=cards.map((card,i)=>{
  const m=card.meanings, [example,exercise]=guide[i];
  return `<article class="arcana-entry" id="${slug(card)}">
    <p class="eyebrow">ARCANO MAYOR · ${card.number}</p>
    <h2>${escape(card.name)}</h2>
    <p><strong>${escape(stories[i][0])}</strong> ${escape(m.general)}</p>
    <h3>Un ejemplo cotidiano</h3><p>${escape(example)}</p>
    <h3>En una lectura temática</h3>
    <ul><li><strong>Amor.</strong> ${escape(m.amor)}</li>
      <li><strong>Trabajo y dinero.</strong> ${escape(m.trabajo)}</li>
      <li><strong>Crecimiento personal.</strong> ${escape(m.crecimiento)}</li></ul>
    <h3>Si aparece invertida</h3><p>${escape(m.invertida)}</p>
    <h3>Para reflexionar</h3><p>${escape(stories[i][4])} ${escape(exercise)}</p>
  </article>`;
}).join("\n");
const html=`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Guía de los 22 arcanos mayores del tarot con significados, cartas invertidas, ejemplos cotidianos y preguntas de reflexión.">
  <meta name="theme-color" content="#100b19">
  <title>Guía de los 22 arcanos mayores | Tarot interactivo</title>
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
  <link rel="stylesheet" href="css/site.css?v=3">
</head>
<body>
  <header class="site-header"><div class="header-inner wrap">
    <a class="identity" href="index.html"><span class="brand-mark" aria-hidden="true">☾</span><span>Tarot <em>interactivo</em></span></a>
    <nav aria-label="Navegación principal"><a href="index.html">Inicio</a><a href="tarot-diario.html">Tarot diario</a><a href="index.html#lecturas">Lecturas</a><a class="active" href="guia-arcanos.html" aria-current="page">Guía</a></nav>
  </div></header>
  <main class="reading-page wrap">
    <p class="eyebrow">BIBLIOTECA DE TAROT</p>
    <h1>Los 22 arcanos mayores</h1>
    <p class="lead">Explora el significado de cada carta, sus matices invertidos y ejemplos para llevar la lectura a una reflexión cotidiana.</p>
    <p>Los arcanos mayores son símbolos tradicionales del tarot. Estas interpretaciones sirven para el entretenimiento y la reflexión personal.</p>
    <nav class="guide-index" aria-label="Índice de arcanos">${index}</nav>
    <p><a class="button primary" href="una-carta.html">Realizar una lectura</a></p>
    ${editorial}
    ${articles}
    <p><a class="guide-link" href="#top">Volver al índice</a></p>
  </main>
  <footer class="site-footer"><div class="wrap">Tarot interactivo <span>· Entretenimiento y reflexión personal</span></div></footer>
</body>
</html>`;
fs.writeFileSync(path.join(root,"guia-arcanos.html"),html.replace("<main class=",'<main id="top" class='),"utf8");
console.log("Guía de 22 arcanos generada.");
// La ejecución independiente también restaura los metadatos SEO de la guía.
if (require.main===module) require("./build-meta.cjs");
