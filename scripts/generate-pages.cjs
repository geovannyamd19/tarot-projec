// Regenera las páginas HTML estáticas a partir de lectura.html.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const template = fs.readFileSync(path.join(root, "lectura.html"), "utf8");
const editorialDiario = fs.readFileSync(path.join(root, "scripts/content/tarot-diario.html"), "utf8").trimEnd();
const editorialUna = fs.readFileSync(path.join(root, "scripts/content/una-carta.html"), "utf8").trimEnd();
const editorialTres = fs.readFileSync(path.join(root, "scripts/content/tres-cartas.html"), "utf8").trimEnd();
const editorialAmor = fs.readFileSync(path.join(root, "scripts/content/tarot-amor.html"), "utf8").trimEnd();
const editorialTrabajo = fs.readFileSync(path.join(root, "scripts/content/trabajo-dinero.html"), "utf8").trimEnd();
const editorialCrecimiento = fs.readFileSync(path.join(root, "scripts/content/crecimiento-personal.html"), "utf8").trimEnd();
const editoriales = {diario: editorialDiario, una: editorialUna, tres: editorialTres, amor: editorialAmor, trabajo: editorialTrabajo, crecimiento: editorialCrecimiento};
const pages = [
  ["diario", "tarot-diario.html", "Tarot diario", "CARTA DEL DÍA", "Revela la carta que acompaña la fecha de hoy y descubre una invitación a reflexionar."],
  ["una", "una-carta.html", "Lectura de una carta", "UNA CARTA", "Piensa en una pregunta o intención y elige la carta que más te atraiga."],
  ["tres", "tres-cartas.html", "Pasado, presente y futuro", "TRES CARTAS", "Elige tres cartas en orden para explorar lo vivido, el momento actual y una posible dirección."],
  ["amor", "tarot-amor.html", "Tarot del amor", "LECTURA TEMÁTICA", "Elige una carta para reflexionar sobre tus vínculos y tu manera de relacionarte."],
  ["trabajo", "trabajo-dinero.html", "Trabajo y dinero", "LECTURA TEMÁTICA", "Elige una carta para observar tus prioridades profesionales y materiales."],
  ["crecimiento", "crecimiento-personal.html", "Crecimiento personal", "LECTURA TEMÁTICA", "Elige una carta para explorar tus hábitos y tu proceso de aprendizaje."]
];
const escape = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
for (const [mode, file, title, label, description] of pages) {
  const html = template
    .replace(/<title>.*?<\/title>/, `<title>${escape(title)} | Tarot interactivo</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escape(description)}">`)
    .replace("<body>", `<body data-mode="${mode}">`)
    .replace(/(<p class="eyebrow" id="mode-label">).*?(<\/p>)/, `$1${escape(label)}$2`)
    .replace(/(<h1 id="reading-title">).*?(<\/h1>)/, `$1${escape(title)}$2`)
    .replace(/(<p id="reading-description">).*?(<\/p>)/, `$1${escape(description)}$2`)
    .replace("  </main>", editoriales[mode] ? editoriales[mode] + "\n  </main>" : "  </main>");
  fs.writeFileSync(path.join(root, file), html, "utf8");
}
console.log(`${pages.length} páginas generadas.`);
require("./generate-guide.cjs");
require("./generate-legal.cjs");
require("./build-meta.cjs");
