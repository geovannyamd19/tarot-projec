# TAROT PROJECT

Nombre interno provisional de una plataforma estática de tarot en español. Las lecturas se ofrecen para entretenimiento y reflexión personal.

## Uso local

Abre `index.html` o ejecuta desde esta carpeta

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Abre `http://127.0.0.1:8000`. Las lecturas y las tarjetas PNG funcionan localmente. Algunas funciones del navegador, como compartir y copiar al portapapeles, dependen del dispositivo y del contexto seguro.

## Experiencia

- Tarot diario estable según la fecha local, lecturas de una y tres cartas y tres temas.
- Baraja de 22 cartas sin repeticiones dentro de una tirada, con orientación aleatoria. El abanico permite recorrer cuatro grupos.
- Mezcla y volteos animados, navegación por teclado y respeto de la preferencia de movimiento reducido.
- Sonido sintetizado mediante Web Audio, apagado inicialmente. El control de la mesa lo activa tras una interacción.
- Narrativa y preguntas propias de cada arcano, con interpretaciones temáticas invertidas.
- Tarjetas PNG cuadradas o verticales con vista previa, alias y foto opcionales.
- Compartición voluntaria mediante WhatsApp, Facebook y Web Share cuando esté disponible.
- Retos de tres cartas compartibles, con elección independiente para quien recibe el enlace.
- Guía estática de los 22 arcanos con ejemplos y ejercicios en `guia-arcanos.html`.

Las fotografías se decodifican en el navegador. No hay almacenamiento en servidores ni persistencia local de fotos o alias. Quitar la foto o cerrar la personalización elimina las referencias de la interfaz. Los enlaces de lectura contienen únicamente el modo, las cartas y su orientación.

## Organización

- `index.html` es la portada. `lectura.html` es la plantilla de lectura.
- Los seis HTML de modalidades tienen títulos y descripciones propios.
- `data/arcanos.js`, `data/narrativas.js` y `data/invertidas-tematicas.js` contienen los significados y la voz narrativa.
- `js/art.js` dibuja las cartas mediante SVG original.
- `js/domain/readings.js` contiene las reglas locales de modalidades y selección.
- `js/reading.js` coordina la interfaz de la mesa y la lectura.
- `js/sound.js` genera los sonidos opcionales.
- `js/visual-card.js` compone las imágenes en un lienzo local.
- `js/sharing.js` prepara los mensajes y reconstruye lecturas desde enlaces.
- `css/site.css` incluye estilos adaptables y animaciones.
- `data/guia.js` contiene ejemplos y ejercicios de la guía. `scripts/generate-guide.cjs` genera su HTML.
- `CRECIMIENTO.md` recoge propuestas de crecimiento y monetización por etapas.

## Dominio y vistas previas sociales

El campo `publicBaseUrl` de `config/site.json` está vacío hasta disponer del dominio definitivo. Cuando exista, introduce su URL HTTPS pública, incluida la ruta base si corresponde, y ejecuta

```sh
node scripts/generate-pages.cjs
```

El proceso regenera las páginas y llama a `scripts/build-meta.cjs`. Este último escribe las etiquetas Open Graph estáticas y la configuración del navegador. La imagen social general es `assets/og-tarot.png`. Su fuente se puede regenerar en Windows con `./scripts/create-social-art.ps1`.

Los enlaces públicos configurados restauran la lectura mediante el fragmento de la URL. Facebook abre su diálogo de compartir con esa URL y WhatsApp recibe el mensaje completo, con ambas interpretaciones. Si falta el dominio, los controles muestran cómo configurarlo. No se envían enlaces locales a las redes. La descarga PNG sigue disponible.

Los rastreadores sociales reciben las etiquetas de la página HTML y no pueden leer el fragmento ni el PNG generado en el dispositivo. Para vistas previas individuales futuras se necesitarán páginas públicas por lectura con metadatos Open Graph e imágenes alojadas accesibles. Antes de publicar, verifica esas páginas y sus imágenes con las herramientas de cada red. Facebook puede ignorar el texto sugerido al compartir.

## Metadatos SEO

Ejecuta `node scripts/generate-pages.cjs` para regenerar las páginas, las etiquetas sociales, las canonical, `sitemap.xml` y `robots.txt`. La URL base procede de `config/site.json`.

Al añadir una página pública, regístrala en `scripts/seo-pages.cjs` con su archivo, ruta limpia y decisión de inclusión en el sitemap. El generador avisa si encuentra un HTML de raíz sin registrar. `/lectura` conserva los enlaces compartidos y queda fuera del sitemap por su solapamiento con `/una-carta`.

## Pruebas

```sh
node --test tests/*.test.cjs
```

Las pruebas cubren datos, modalidades, navegación, ausencia de cartas repetidas, enlaces, sonido sintetizado y composición de PNG con y sin personalización. La prueba de composición usa un lienzo simulado. `tests/mobile-preview.html` permite revisar la interfaz a 360 px.

## Arquitectura futura

Consulta [el diagnóstico y la hoja de ruta](docs/arquitectura.md) y [el modelo conceptual](docs/modelo-dominio.md). Las cuentas, el marketplace y las funciones premium aún no están implementados.

## Publicación futura

`firebase.json` prepara Firebase Hosting y excluye las herramientas de desarrollo. No se ha configurado ni realizado ningún despliegue. No hay pagos ni registro.

## Google Tag Manager y Analytics

El gestor local js/consent-bootstrap.js establece los estados iniciales de Consent Mode v2 y carga GTM-WGHXJBX2 únicamente al autorizar analítica. No se incluye el iframe noscript, ya que no puede consultar la elección guardada. Monetag 12554510 se carga únicamente al autorizar publicidad.
La propiedad GA4 `G-3G1V8H7GQ4` se configura dentro de GTM. Evita instalar otra etiqueta de GA4 directamente en el HTML para no duplicar vistas de página.
Tras cambiar el contenedor, comprueba en la vista previa de GTM y en DebugView que se registra una sola vista por carga.


## Consentimiento y revisión previa a publicación

Las preferencias se guardan en localStorage con versión y fecha. «Configurar cookies» permite cambiarlas. Al retirar un permiso activo se recarga la página para retirar los scripts. La recarga no elimina cookies que terceros ya hayan creado.

Antes de publicar, revisa el contenedor de GTM. La etiqueta Google de la propiedad indicada debe requerir consentimiento analítico. Revisa las demás etiquetas y sus activadores, y confirma en Vista previa y DebugView que no hay vistas duplicadas. Configura page_location sin consulta ni fragmento y evita enviar el referente, datos de formularios, alias, fotos y lecturas. Revisa también la medición mejorada y las etiquetas personalizadas, que podrían leer la URL o el contenido directamente. La configuración remota de GTM no se puede verificar desde estos archivos.

Los cinco documentos legales son borradores con marcadores y noindex. Completa los datos del titular, proveedores, conservación y condiciones aplicables antes de publicarlos. Revisa los requisitos de cada territorio y las condiciones del proveedor publicitario. sw.js y su zona permanecen sin cambios.
