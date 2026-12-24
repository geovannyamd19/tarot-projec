# Arquitectura y decisiones de la fase 4

## Diagnóstico actual

La aplicación se sirve como archivos estáticos HTML, CSS y JavaScript sin framework. Los scripts clásicos permiten abrir `index.html` directamente. Node se utiliza para generar páginas y ejecutar pruebas, no como servidor de la aplicación.

- `index.html` presenta las categorías y modalidades.
- `lectura.html` y los HTML generados presentan la mesa. `js/reading.js` coordina selección, estado de la interfaz, animación y resultados.
- `js/domain/readings.js` reúne el catálogo de modalidades y las reglas puras de selección.
- `data/` contiene cartas, interpretaciones, narrativas y material de la guía.
- `js/art.js`, `js/sound.js`, `js/visual-card.js` y `js/sharing.js` gestionan ilustraciones, audio, PNG y enlaces.
- `scripts/` genera HTML y metadatos. `tests/` verifica los comportamientos locales.
- `firebase.json` describe Hosting para un posible despliegue futuro. No hay un proyecto Firebase conectado, SDK de cuentas, base de datos ni funciones de servidor.

Los enlaces de lectura contienen modo y cartas en el fragmento. Las fotografías y los alias se procesan en memoria para la imagen y no se incluyen en los enlaces. No existe historial privado persistente.

## Decisión de esta fase

Mantener la aplicación estática. El módulo de dominio no depende del DOM ni de servicios externos. La interfaz le entrega las cartas y la fuente de aleatoriedad. Esta separación permite probar las reglas de lectura y ampliar el catálogo con cambios controlados.

Los modelos de `modelo-dominio.md` son propuestas. No hay cuentas, reservas, membresías ni permisos activos. No se incorporan SDK, credenciales, pasarelas o servicios facturables.

## Evolución propuesta

1. **Cuentas e historial opcional.** Definir datos que el usuario desea conservar y su eliminación. Incorporar un servicio de aplicación para perfil, preferencias e historial privado cuando se autorice esta fase.
2. **Premium.** Añadir un catálogo de tiradas y beneficios, con límites evaluados por el backend. Una interfaz de consulta de beneficios permitirá conservar el acceso gratuito actual.
3. **Marketplace.** Incorporar perfiles profesionales y servicios cuando se definan la verificación, disponibilidad y operación de reservas. Separar el catálogo público de los datos privados del profesional.
4. **Operaciones económicas.** Diseñar membresías y comisiones antes de elegir un proveedor. Las compras, renovaciones y liquidaciones requerirán decisiones y una fase propia.

La interfaz futura consumirá servicios de aplicación para cada caso de uso. Los adaptadores de persistencia, identidad y proveedores quedarán detrás del backend. El cliente mostrará las capacidades concedidas por el backend y nunca decidirá precios, comisiones o privilegios administrativos por sí solo.

## Evaluación de Firebase

- **Hosting** encaja con el sitio estático y ya tiene configuración básica. El dominio público sigue pendiente.
- **Authentication** podría gestionar la identidad de cuentas cuando se elijan los métodos de acceso.
- **Cloud Firestore** puede almacenar documentos de perfiles, historial y catálogo. Las reservas concurrentes y los límites de uso requerirán un diseño transaccional específico.
- **Cloud Functions** podría ejecutar los casos de uso que necesitan autoridad del servidor. Su despliegue requiere el plan Blaze y una cuenta de facturación.

Firestore ofrece una cuota gratuita limitada. Las lecturas, escrituras, almacenamiento y transferencia pueden generar costes al ampliar el uso. Revisar cuotas, ubicación y costes antes de activar facturación.

Fuentes oficiales consultadas

- [Productos Firebase](https://firebase.google.com/products-build)
- [Facturación de Firestore](https://firebase.google.com/docs/firestore/pricing)
- [Requisitos de Cloud Functions](https://firebase.google.com/docs/functions/faq-and-troubleshooting)

## Decisiones pendientes

- Métodos de acceso, edad mínima, política de retención y eliminación del historial.
- Países, monedas, zona horaria de referencia y reglas de disponibilidad.
- Qué verifica la plataforma en un lector y quién resuelve reclamaciones.
- Si las consultas se conciertan dentro del sitio o por contacto externo.
- Beneficios y límites de cada plan, precios y duración de membresías.
- Base de cálculo de comisiones, cancelaciones, reembolsos e impuestos.
- Presupuesto autorizado y condiciones para activar facturación.

Cada decisión debe resolverse antes de construir el flujo correspondiente.
