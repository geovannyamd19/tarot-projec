# Modelo de dominio futuro

Este documento define conceptos para decidir la evolución del producto. No representa colecciones creadas ni funcionalidades disponibles.

## Identidad y experiencia

| Entidad | Datos conceptuales | Relación |
|---|---|---|
| Usuario | Identificador, nombre visible opcional, fecha de alta, estado | Tiene preferencias y puede guardar lecturas |
| Preferencias | Idioma, zona horaria, sonido y opciones de presentación | Pertenecen a un usuario |
| Lectura guardada | Modalidad, cartas ordenadas, orientación, fecha, versión de interpretación | Pertenece a su propietario |
| Modalidad de lectura | Identificador estable, posiciones, tema, versión de contenido | Define una tirada |
| Beneficio | Capacidad disponible, límite y periodo | Se concede mediante un plan o una compra futura |
| Uso de beneficio | Usuario, beneficio, periodo y cantidad utilizada | Permite aplicar límites de uso |
| Compra individual | Usuario, producto, importe y moneda, estado | Puede conceder beneficios de una lectura |

El historial será opcional. Quedan pendientes el plazo de conservación y el proceso de eliminación. El contenido de preguntas personales y las fotografías no necesitan guardarse para reconstruir una tirada.

## Marketplace

| Entidad | Datos conceptuales | Relación |
|---|---|---|
| Perfil profesional | Usuario asociado, nombre público, foto, presentación, especialidades, estado de verificación | Extiende una cuenta que solicita actuar como lector |
| Contacto profesional | Canal, número de WhatsApp opcional, preferencia de visibilidad | El lector decide si lo publica |
| Servicio | Lector, tipo de consulta, duración, precio y moneda | Un lector puede ofrecer varios |
| Disponibilidad | Lector, intervalos, zona horaria y excepciones | Determina horarios ofrecidos |
| Reserva | Usuario, lector, servicio, intervalo, estado y precio acordado | Vincula una solicitud con una franja |
| Consulta | Reserva, estado, fechas de inicio y cierre | Registra la realización del servicio |
| Valoración | Consulta, autor, puntuación, texto y estado de publicación | Se vincula a una consulta completada |
| Revisión de verificación | Lector, estado, responsable y fecha de decisión | Registra la decisión administrativa |

Una reserva suele pasar de solicitada a confirmada y completada. Cancelada y no realizada son resultados alternativos. El producto debe definir los cambios permitidos y las reglas de solapamiento antes de implementar reservas.

## Roles y responsabilidades

| Rol | Alcance previsto |
|---|---|
| Usuario | Gestionar su perfil e historial, solicitar reservas y valorar sus consultas completadas |
| Lector profesional | Gestionar su perfil, servicios, precios y disponibilidad, y atender sus reservas |
| Administrador | Resolver verificaciones y reclamaciones y gestionar el catálogo y las políticas del marketplace |

Una persona podría tener los roles de usuario y lector. El rol de administrador requiere un proceso de asignación definido por la plataforma. El backend será responsable de aplicar las decisiones de acceso y las reglas de propiedad. Los perfiles públicos no deben incluir el historial privado.

## Membresías y comisiones

| Entidad | Datos conceptuales |
|---|---|
| Plan de lector | Nombre, beneficios, precio, moneda y periodo |
| Membresía | Lector, plan, estado, inicio, vencimiento y próxima renovación prevista |
| Renovación | Membresía, periodo, estado y fecha |
| Operación de consulta | Reserva, importe acordado, moneda, porcentaje de comisión aplicado, importe de plataforma e importe del lector |
| Movimiento | Operación, tipo, importe, moneda, estado y fecha |

El precio y la comisión acordados se conservan como valores de la operación. Los importes se expresarán en unidades monetarias menores según la moneda elegida. Se deben definir redondeos, impuestos, cancelaciones y reembolsos antes de calcular importes reales.

Los estados económicos son conceptos futuros. No existe cobro, renovación automática ni liquidación en esta versión.

## Premium

El catálogo futuro podrá describir tiradas de cinco y diez cartas, interpretaciones ampliadas y combinaciones. Cada modalidad indicará posiciones, reglas de selección y beneficio requerido. El historial privado y los límites podrán depender del plan acordado.

Las tiradas ampliadas necesitan revisión de contenido, visualización móvil y composición PNG antes de habilitarse. Los beneficios de una suscripción y de una compra individual deberán tener reglas explícitas de vigencia.
