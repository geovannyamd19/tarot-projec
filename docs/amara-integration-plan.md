# Auditoría y plan de integración de Amara

**Estado:** auditoría de solo lectura y propuesta. No se han modificado archivos de la aplicación ni sus interpretaciones, lecturas o servicios.

## Resumen ejecutivo

Tarot Platform es una aplicación estática en español, hecha con HTML, CSS y JavaScript sin framework. La portada está escrita en `index.html`; las seis modalidades de lectura son HTML estáticos generados desde `lectura.html`; la guía de arcanos y los metadatos SEO tienen generadores separados. La interfaz de lectura, las reglas de dominio, el arte SVG de las cartas, la composición de PNG y las opciones de compartir están ya separadas en módulos reutilizables.

No se encontró una imagen ni un componente de Amara en `assets/` o en el código examinado. Sí existen una ilustración vectorial de portada, una imagen social genérica y una herramienta local para producirla. La ruta de menor riesgo es crear una imagen original y optimizada de Amara sentada ante una mesa, usarla como elemento visual HTML en la portada y en la mesa de lectura, y reutilizar el mismo recurso al componer la tarjeta PNG en el navegador. Los metadatos Open Graph pueden mostrar una imagen estática de Amara y la identidad de la plataforma, pero **no pueden reflejar por sí solos la lectura personalizada**: las cartas se guardan en el fragmento `#` de la URL, que los rastreadores sociales no procesan. Esa limitación debe respetarse o resolverse en una fase futura con vistas previas renderizadas en el servidor.

La integración puede hacerse sin cambiar significados, selección de cartas, Firebase, Monetag, GTM, GA4 ni Consent Mode. La identidad compartida se puede componer con el nombre/mensaje de la lectura en la tarjeta PNG y en el texto de WhatsApp/Web Share; cada canal tiene límites distintos para adjuntar imágenes.

## 1. Inventario de arquitectura y archivos relevantes

### Páginas públicas

El registro `scripts/seo-pages.cjs` contiene **nueve páginas públicas**:

| Página | Archivo | Construcción y función |
|---|---|---|
| Inicio | `index.html` | Portada editorial y catálogo de modalidades. El HTML se mantiene directamente; el generador de metadatos instala contenido editorial, pie, consentimiento y etiquetas SEO. |
| Lectura compartida | `lectura.html` | Plantilla común de la mesa y página de retorno de enlaces compartidos. Tiene canonical `/lectura` y queda fuera del sitemap por solaparse con Una carta. |
| Tarot diario | `tarot-diario.html` | Salida generada para el modo `diario`. |
| Una carta | `una-carta.html` | Salida generada para el modo `una`. |
| Tres cartas | `tres-cartas.html` | Salida generada para el modo `tres`. |
| Tarot del amor | `tarot-amor.html` | Salida generada para el modo `amor`. |
| Trabajo y dinero | `trabajo-dinero.html` | Salida generada para el modo `trabajo`. |
| Crecimiento personal | `crecimiento-personal.html` | Salida generada para el modo `crecimiento`. |
| Guía de arcanos | `guia-arcanos.html` | Página estática generada con los datos de los 22 arcanos. |

Hay además cinco páginas legales registradas, pero no incluidas en el sitemap: `aviso-legal.html`, `privacidad.html`, `cookies.html`, `terminos.html` y `descargo.html`. `googledc5811d838029ccc.html` es un archivo de verificación, no una página editorial.

### Generación de páginas y contenido

- `scripts/generate-pages.cjs` usa `lectura.html` como plantilla, incorpora el texto de `scripts/content/` y genera las seis páginas de modalidad. Después invoca los generadores de guía, páginas legales y metadatos.
- `scripts/content/tarot-diario.html`, `una-carta.html`, `tres-cartas.html`, `tarot-amor.html`, `trabajo-dinero.html` y `crecimiento-personal.html` contienen bloques editoriales por modalidad.
- `scripts/content/inicio.html` aporta el bloque editorial de la portada; `scripts/seo-pages.cjs` es el registro de archivos, rutas limpias e inclusión en sitemap.
- `scripts/generate-guide.cjs` forma la guía a partir de `data/arcanos.js`, `data/narrativas.js`, `data/guia.js` y `scripts/content/guia-arcanos.html`.
- `scripts/generate-legal.cjs` produce las páginas legales; `scripts/partials/consent-head.html`, `consent-ui.html` y `footer.html` son bloques comunes.
- `scripts/build-meta.cjs` genera canonical, Open Graph, Twitter Cards, `sitemap.xml`, `robots.txt` y `js/site-config.js` usando `config/site.json`.

Los HTML generados no son el lugar durable para una integración de contenido: debe modificarse el archivo fuente o generador correspondiente y volver a generar las salidas. `index.html` es la excepción parcial: su contenido de inicio se integra desde el bloque editorial y el generador SEO sincroniza ciertos bloques.

### Inicio, estilos y recursos de interfaz

- `index.html`: navegación, hero, enlaces a las lecturas, guía y contenido editorial. El área visual del hero es `#hero-art`.
- `js/home.js`: dibuja actualmente en `#hero-art` un SVG ornamental y tres cartas SVG; no es una fotografía ni una imagen de personaje.
- `css/site.css`: variables y estilos compartidos, hero, tarjetas, mesa, resultados, panel de personalización y breakpoints. El layout pasa a una columna en pantallas de hasta 760 px; la hoja también contempla movimiento reducido.
- `css/consent.css`, `js/consent-bootstrap.js`, `js/consent-ui.js` y `scripts/partials/consent-*`: sistema separado de consentimiento. No es parte del punto de integración visual.
- `assets/favicon.svg` y `assets/og-tarot.png`: recursos gráficos actuales. La imagen Open Graph es una composición general de cartas y marca, no contiene a Amara.
- `scripts/create-social-art.ps1`: fuente local para regenerar `assets/og-tarot.png`.

### Lecturas, selección e interpretaciones

- `js/domain/readings.js`: catálogo de seis modos, número/etiqueta, posiciones de las cartas, campos de significado e invitaciones; contiene barajado, carta diaria y agrupación del abanico. No depende del DOM.
- `js/reading.js`: coordina interfaz, selección, animaciones, audio, resultados, personalización de tarjeta y acciones de compartir. Lee el modo de la página y los enlaces compartidos.
- `data/arcanos.js`: 22 arcanos y significados generales/temáticos/invertidos.
- `data/narrativas.js` y `data/invertidas-tematicas.js`: voz narrativa, preguntas y variantes temáticas invertidas.
- `js/art.js`: produce SVG original de frente y dorso de las cartas.
- `js/sound.js`: sonido opcional generado localmente.

La selección y las interpretaciones son independientes de la presentación de Amara. La integración recomendada es de capa visual y de presentación del mensaje; no requiere tocar el dominio ni el contenido de `data/`.

### Imágenes y compartición actuales

- `js/visual-card.js`: dibuja tarjetas PNG en un `<canvas>` del navegador, cuadradas (1080 × 1080) o verticales (1080 × 1350). Ya incluye cartas, posición, orientación, gancho narrativo, interpretación, marca genérica, URL y alias/foto opcionales.
- `js/reading.js`: administra vista previa, fotografía local opcional, alias, descarga y Web Share con archivo cuando el navegador lo admite. La foto elegida se decodifica localmente y no se envía al servidor.
- `js/sharing.js`: codifica y valida lecturas en el fragmento URL; arma el texto de compartir, enlaces de Facebook y WhatsApp y la copia del enlace. No incluye alias ni foto en la URL.
- `config/site.json` y `js/site-config.js`: URL pública e imagen social configuradas.

El enlace compartido restaura cartas y orientaciones, no una imagen personalizada. WhatsApp recibe texto y URL por `wa.me`; Facebook recibe un enlace y usa las etiquetas Open Graph estáticas de esa ruta. Web Share puede adjuntar el PNG solo si el navegador acepta compartir archivos. La descarga PNG es la alternativa disponible en cualquier dispositivo compatible con canvas.

### Validación existente

- `tests/reading.test.cjs`: modos, selección, enlaces restaurables, texto compartido y compatibilidad básica de páginas/recursos.
- `tests/experience.test.cjs`: audio y composición PNG cuadrada/vertical, incluida foto opcional.
- `tests/seo.test.cjs`: registro de páginas, canonical, tarjetas sociales y sitemap.
- `tests/home-editorial.test.cjs` y pruebas editoriales por modalidad: contenido fuente y generación.
- `tests/mobile-preview.html`: vista embebida de `tres-cartas.html` a 360 px.
- La suite existente se ejecuta con `node --test tests/*.test.cjs` (documentada en `README.md`).

## 2. Propuesta técnica para Amara

### Imagen permanente frente a la mesa

1. Encargar/seleccionar una ilustración original con derechos de uso claros, que represente a Amara sentada frente a una mesa de tarot y mantenga coherencia con la paleta actual. No reutilizar ni transformar la imagen Open Graph como sustituto sin decidir expresamente la dirección artística.
2. Guardar un recurso estable bajo `assets/` (por ejemplo, `amara-tarot-table.webp`; nombre y formatos finales sujetos al arte entregado). Preparar dimensiones y peso adecuados para web; si se necesita transparencia o una composición alternativa para móvil, exportar variantes solo después de medir el recurso y el diseño.
3. En portada, reemplazar o complementar la ilustración creada por `js/home.js` con un elemento `<picture>/<img>` mantenido en el HTML de la portada o en un módulo de presentación. El elemento HTML ofrece texto alternativo y dimensiones explícitas; no usar la ilustración como único `background-image`.
4. En la mesa común, colocar a Amara como anfitriona en una zona reservada del panel (por ejemplo, junto al rótulo de la mesa y la invitación), manteniendo despejada el área interactiva de cartas. En móvil debe pasar a un bloque compacto encima de la selección, no superponerse al abanico ni reducir los controles táctiles.
5. Si la imagen comunica una identidad importante, usar un `alt` breve y contextual; si es puramente ornamental junto a un texto equivalente, usar `alt=""`. Conservar el orden lógico y el foco de teclado de la interacción actual.
6. Usar `loading="lazy"` únicamente en apariciones fuera de pantalla. Para el hero visible en la carga inicial, priorizar dimensiones que reserven espacio y evaluar carga prioritaria sin cargar la imagen más veces de lo necesario.

El punto común de las modalidades es `lectura.html` y las seis salidas que lo reproducen. Por eso, el cambio debe integrarse en la plantilla y reflejarse mediante `scripts/generate-pages.cjs`, no aplicarse manualmente solo a una modalidad. La guía generada usa otro generador y no necesita mostrar a Amara salvo que se decida como requisito de marca para toda página.

### Imagen y mensaje en contenido compartido

- **Tarjeta descargable/adjunta:** extender `js/visual-card.js` para dibujar el recurso fijo de Amara en el PNG, junto a la marca visible “Tarot Platform” y el mensaje de la lectura ya calculado por la interfaz. Preservar el contenido actual de cartas e interpretaciones; acomodar el retrato sin tapar la foto opcional que suba el usuario, el alias, los títulos o el texto. Mantener los dos formatos y no insertar mensajes que se corten cuando haya tres cartas o texto largo.
- **Texto de compartir:** actualizar el formato de `TarotSharing.text` solo para añadir una introducción/atribución de marca coherente y, si corresponde, una línea de anfitriona. Reutilizar el mensaje narrativo existente; no sustituir ni reescribir interpretaciones. Si “mensaje personalizado” significa texto libre introducido por quien comparte y no la lectura ya personalizada por cartas, tratarlo como una decisión de alcance separada antes de añadir un campo editable.
- **Web Share:** conservar la detección de `navigator.canShare({files})`; compartir el PNG con texto/URL cuando el sistema permita el archivo, y mantener la opción de compartir solo el texto/enlace o descargar cuando no lo permita. No presentar disponibilidad universal de adjuntos.
- **WhatsApp:** el enlace `wa.me` actual envía texto y URL, no un archivo de imagen. Incluirá identidad de Tarot Platform y el mensaje; para incluir el PNG, ofrecer Web Share cuando funcione o descarga para que el usuario adjunte la imagen manualmente.
- **Facebook y tarjetas de vista previa:** configurar la imagen estática social general con Amara más la identidad de Tarot Platform. Facebook recibe la URL y puede ignorar texto sugerido; el crawler no ve el fragmento `#lectura=...`, así que no puede generar una vista previa única con las cartas/interpretación del usuario. La imagen social genérica no debe anunciar que contiene el mensaje individual. Para una vista previa dinámica real haría falta una ruta pública por lectura con metadatos y una imagen accesibles al crawler; no existe hoy esa infraestructura y queda fuera de esta integración estática inicial.

Mantener el procesamiento local del canvas y no añadir subida de fotos, almacenamiento de lecturas, endpoints, SDK o dependencias. Revisar la composición con y sin foto/alias antes de publicar.

## 3. Riesgos y mitigaciones

| Área | Riesgo | Mitigación propuesta |
|---|---|---|
| SEO y páginas generadas | Cambiar solo el HTML generado se pierde al regenerar. Una imagen social nueva tampoco aparecerá hasta que se sincronicen configuración y etiquetas. | Integrar en plantilla/fuente y generador; mantener `seo-pages.cjs` como registro; regenerar y verificar las nueve páginas, canonical, sitemap y metadatos. |
| SEO y compartir | Las redes sociales no leen la lectura codificada en el fragmento URL; OG será general y no personalizado. | Ser transparente en el texto compartido; usar PNG personalizado descargable/adjunto. Dejar metadatos dinámicos para una fase con arquitectura compatible. |
| Accesibilidad | Un retrato sin alternativa útil, texto incluido solo en una imagen o Amara cubriendo la baraja puede excluir a usuarios de lector de pantalla/teclado. | Imagen semántica con `alt` adecuado; marca y mensaje también como texto HTML; conservar controles, orden del DOM, estados accesibles y objetivos táctiles. |
| Rendimiento | Imagen grande, variantes duplicadas o carga innecesaria en todas las rutas pueden empeorar LCP y consumo móvil. | Medir peso/dimensiones; optimizar exportación, declarar `width`/`height`, cargar con prioridad solo la imagen hero y lazy-load de apariciones fuera de pantalla; evitar dependencias. |
| Canvas y rendimiento | Decodificación del arte, render repetido y composición de tres cartas pueden afectar vista previa en equipos modestos. | Reutilizar el caché y el patrón asíncrono existente; probar formatos y tres cartas en dispositivos modestos; cancelar/ignorar vistas previas obsoletas como ya hace `reading.js`. |
| Diseño adaptable | Una imagen fija puede estrechar la mesa o hacer ilegibles interpretaciones/tarjetas en móviles de 320–360 px. El canvas tiene alturas fijas por formato. | No superponer a la selección; diseño apilado en móvil, retrato compacto y tests de texto largo, formatos vertical/cuadrado y tirada de una/tres cartas. |
| Composición y preferencias | El lugar usado por Amara puede colisionar con la foto/alias opcionales existentes o reducir espacio para el mensaje. | Diseñar áreas independientes; preservar la opción actual de foto y comprobar distribución, contraste y recorte de cada combinación. |
| Compatibilidad | Web Share con archivos, formatos de imagen, `<picture>` y WebP varían por navegador/contexto. | Mantener PNG descargable y texto/enlace como alternativas; probar navegadores y dispositivos objetivo; no depender de una única ruta de compartir. |
| Alcance operativo | Tocar consentimiento, anuncios o analítica podría cambiar servicios protegidos expresamente por el encargo. | Mantener scripts de consentimiento, configuración y etiquetas fuera del cambio; verificar que no cambian archivos ni comportamiento de Firebase, Monetag, GTM o GA4. |

## 4. Implementación propuesta por fases

**Fase 0 — Aprobación y dirección de arte.** Confirmar aspecto/licencia de Amara, alcance visual (portada y mesa; si también aparece en guía/páginas legales), variante móvil, formato final y qué significa “mensaje personalizado”. No editar lecturas ni significados.

**Fase 1 — Recurso y portada.** Incorporar el arte final optimizado en `assets/`; reemplazar o integrar el hero actual mediante HTML semántico y estilos adaptables. Mantener el acceso principal a lecturas y el contenido editorial.

**Fase 2 — Anfitriona en la mesa.** Añadir Amara en la plantilla común y regenerar las seis modalidades. Mantener legibles, accesibles y operativas selección, cartas, navegación, sonido, resultados, reinicio y personalización.

**Fase 3 — Compartición e identidad.** Integrar el arte, mensaje de lectura y marca Tarot Platform en la composición PNG. Actualizar atribución textual de los mensajes y la imagen Open Graph general. Conservar enlaces y datos actuales; documentar explícitamente las limitaciones de imagen por canal. No implementar vistas previas dinámicas por lectura en esta fase.

**Fase 4 — Regeneración, comprobación y publicación.** Ejecutar generadores, revisar todas las salidas y validar tests, accesibilidad, responsividad, peso de recursos y vistas previas sociales. Publicar solo tras revisar el recurso final y aprobar los resultados.

Estas fases no incluyen cambios de Firebase, monetización/anuncios, consentimiento, analítica, lógica de lectura ni interpretación. Las fases 1–3 dependen de la aprobación del arte y de las decisiones de alcance de la Fase 0.

## 5. Pruebas necesarias antes de aprobar la integración

### Automatizadas

- Ejecutar `node --test tests/*.test.cjs`.
- Extender `tests/reading.test.cjs` solo para comprobar que el texto conserva el mensaje/URL e incorpora la identidad prevista, y que los seis modos siguen generando y restaurando lecturas sin cambiar su contenido.
- Extender `tests/experience.test.cjs` para comprobar PNG cuadrado y vertical con Amara, marca y mensajes de una y tres cartas, tanto con alias/foto opcionales como sin ellos; verificar que no se omita el texto con contenido largo.
- Extender `tests/seo.test.cjs` para verificar la ruta de imagen social absoluta, la accesibilidad de archivos referenciados y que las etiquetas esperadas se mantengan tras generación.
- Comprobar que `scripts/generate-pages.cjs` seguido de los tests no deja salidas desincronizadas; no añadir nuevas herramientas o dependencias.

### Manuales y dispositivos

- Revisar portada y lectura en anchuras de 320, 360, 390, 760 px y escritorio; comprobar que no haya scroll horizontal, texto superpuesto ni controles pequeños.
- Probar navegación por teclado, lector de pantalla para el retrato/estados, contraste, zoom y `prefers-reduced-motion`.
- Realizar lecturas diaria, de una y tres cartas, las tres modalidades temáticas y un enlace restaurado; verificar que Amara no altera cartas, orientación, posiciones o interpretaciones.
- Generar, previsualizar y descargar ambos formatos; incluir foto/alias y probar texto de interpretación largo.
- Probar WhatsApp, Facebook y Web Share con/sin capacidad de compartir archivos y con ventanas emergentes bloqueadas. Verificar que la descarga/texto continúan disponibles cuando falla el adjunto.
- Revisar el tamaño de la imagen y el rendimiento de carga en móvil. Validar Open Graph de la URL pública con las herramientas de depuración de las redes; confirmar que se muestra la imagen estática de Amara y no insinuar que es una vista previa individual.
- Confirmar que no hay modificaciones de Firebase, Monetag, GTM, GA4 o Consent Mode.

## Recomendación

Proceder primero con aprobación de arte y dirección de arte, y luego integrar de forma centralizada en el hero, la plantilla común de lectura, la composición PNG y los metadatos sociales estáticos. La arquitectura actual permite hacerlo con recursos y código existentes; el límite principal es que una vista previa social dinámica y personalizada no puede obtenerse solo con JavaScript del navegador ni con los fragmentos URL actuales.
