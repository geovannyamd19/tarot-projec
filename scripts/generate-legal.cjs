// Borradores locales. Completar y revisar los datos del titular antes de publicar.
const fs=require("node:fs"), path=require("node:path");
const root=path.resolve(__dirname,"..");
const pages=[
  ["aviso-legal","Aviso legal","Información sobre el nombre comercial y el titular de Tarot Platform.",`
    <h2>Identificación comercial</h2>
    <p>Tarot Platform se identifica comercialmente con el nombre GIO ART CODE.</p>
    <h2>Titular legal del sitio</h2>
    <p>La identidad jurídica del titular está pendiente de confirmar. El nombre comercial no acredita por sí solo una forma jurídica.</p>
    <ul>
      <li>Nombre legal del titular: [PENDIENTE DE CONFIRMAR]</li>
      <li>País de establecimiento y domicilio legal, cuando corresponda: [PENDIENTE DE CONFIRMAR]</li>
      <li>Datos registrales, si resultan aplicables: [PENDIENTE DE DETERMINAR]</li>
      <li>Medio de contacto legal: [PENDIENTE DE DEFINIR]</li>
    </ul>
    <h2>Actividad</h2><p>Plataforma de lecturas simbólicas de tarot para entretenimiento y reflexión personal.</p>`],
  ["privacidad","Política de privacidad","Información sobre privacidad en Tarot Platform, proyecto identificado comercialmente como GIO ART CODE.",`
    <h2>Responsable del tratamiento</h2><p>GIO ART CODE es el nombre comercial del proyecto. La identidad legal del responsable y su país de establecimiento están pendientes de confirmar.</p>
    <p>Canal para consultas y ejercicio de derechos: [PENDIENTE DE DEFINIR].</p>
    <h2>Finalidades</h2><p>La medición de uso y la publicidad opcionales dependen de tus preferencias. Los proveedores y bases aplicables requieren confirmación del titular.</p>
    <h2>Conservación y destinatarios</h2><p>[PENDIENTE DE CONFIRMAR PLAZOS, PROVEEDORES Y TRANSFERENCIAS]</p>
    <h2>Derechos</h2><p>[PENDIENTE DE DEFINIR EL CANAL PARA EJERCER DERECHOS Y LA INFORMACIÓN APLICABLE]</p>`],
  ["cookies","Política de cookies","Información sobre cookies y preferencias de Tarot Platform, de GIO ART CODE.",`
    <h2>Identificación</h2><p>GIO ART CODE es el nombre comercial del proyecto. La identidad legal del titular está pendiente de confirmar.</p>
    <h2>Categorías</h2><p>Las preferencias necesarias recuerdan tu elección. La analítica y la publicidad son opcionales y se activan según tu decisión.</p>
    <h2>Proveedores</h2><p>Google Analytics y Monetag se utilizan para analítica y publicidad, respectivamente. [PENDIENTE DE CONFIRMAR INVENTARIO Y PLAZOS DE ALMACENAMIENTO]</p>
    <h2>Cambiar tu elección</h2><p>Utiliza «Configurar cookies» en el pie de página para modificar o retirar tus preferencias.</p>`],
  ["terminos","Términos y condiciones","Condiciones de uso de Tarot Platform, de GIO ART CODE.",`
    <h2>Identificación del titular</h2><p>GIO ART CODE es el nombre comercial del proyecto. La identidad legal del titular y su país de establecimiento están pendientes de confirmar.</p>
    <h2>Uso del servicio</h2><p>Las lecturas ofrecen una experiencia de entretenimiento y reflexión personal.</p>
    <h2>Condiciones pendientes</h2><p>[PENDIENTE DE REVISIÓN DEL TITULAR Y DE LAS CONDICIONES APLICABLES]</p>`],
  ["descargo","Descargo de responsabilidad","Alcance de las lecturas de Tarot Platform, de GIO ART CODE.",`
    <h2>Identificación</h2><p>GIO ART CODE es el nombre comercial del proyecto. La identidad legal del titular está pendiente de confirmar.</p>
    <h2>Alcance de las lecturas</h2><p>Las cartas ofrecen interpretaciones simbólicas. No garantizan acontecimientos ni sustituyen asesoramiento profesional médico, psicológico, jurídico o financiero.</p>
    <h2>Decisiones personales</h2><p>Contrasta la información relevante y busca apoyo cualificado cuando lo necesites.</p>`]
];
for (const [slug,title,description,content] of pages) {
  const html=`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,follow">
  <meta name="description" content="${description}">
  <title>${title} | Tarot interactivo</title>
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
  <link rel="stylesheet" href="css/site.css?v=3">
</head>
<body>
  <header class="site-header"><div class="header-inner wrap">
    <a class="identity" href="index.html">Tarot interactivo</a>
    <nav aria-label="Navegación principal"><a href="index.html">Inicio</a></nav>
  </div></header>
  <main class="reading-page wrap">
    <p class="eyebrow">BORRADOR PENDIENTE DE REVISIÓN</p>
    <h1>${title}</h1>
    <p>Este documento requiere completar y revisar la información del titular antes de su publicación.</p>
    <div class="arcana-entry">${content}
    </div>
  </main>
  <footer class="site-footer"><div class="wrap">Tarot interactivo</div></footer>
</body>
</html>
`;
  fs.writeFileSync(path.join(root,slug+".html"),html,"utf8");
}
if (require.main===module) require("./build-meta.cjs");
