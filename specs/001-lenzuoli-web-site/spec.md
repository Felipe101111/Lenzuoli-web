# Feature Specification: Sitio web de Lenzuoli

**Feature Branch**: `001-lenzuoli-web-site`

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "Sitio web de Lenzuoli, marca argentina de productos textiles 100% artesanales hechos con tela (colección «Luxury Bedding»). Presenta la marca, muestra el catálogo por categorías y permite armar un pedido que se envía por WhatsApp. Sin local físico, pago online ni modelo 3D en esta primera versión."

## Clarifications

### Session 2026-11-30

- Q: ¿El sitio debe mostrar precios de los productos en esta primera versión? → A: No; no se muestran precios y se cotiza por WhatsApp.
- Q: ¿Cómo se eligen el tamaño y el color de un producto? → A: Por separado, cualquier combinación de los tamaños y colores listados.
- Q: ¿Un producto puede aparecer en más de una categoría? → A: Sí, puede pertenecer a varias categorías.
- Q: ¿El mensaje de WhatsApp debe incluir datos de la persona cargados en el sitio? → A: No; solo la lista de productos, variantes y cantidades; nombre, zona y demás datos se conversan por WhatsApp.
- Q: Mientras falten datos del negocio, ¿qué debe ver la persona visitante en esas secciones? → A: Se oculta lo pendiente o se invita a consultar por WhatsApp; sin textos de relleno.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Descubrir la marca y sus categorías desde Instagram (Priority: P1)

Una persona llega desde Instagram (casi siempre desde un celular) a la página de Inicio. En pocos segundos entiende qué es Lenzuoli, ve las 6 categorías (Comedor, Dormitorio, Cocina, Baño, Placard y Huellitas) con imágenes grandes, percibe la calidad de los productos y puede entrar a la categoría que le interesa o contactar a la marca por WhatsApp.

**Why this priority**: Es la puerta de entrada del tráfico principal. Sin una Inicio que transmita calidad y oriente, el resto del sitio no se llega a usar.

**Independent Test**: Abrir Inicio en un celular y verificar que se ven la propuesta de valor, las 6 categorías navegables, «Cómo se compra», «Por qué Lenzuoli», la vista previa de la historia y el llamado a la acción a WhatsApp, y que cada categoría lleva a su página.

**Acceptance Scenarios**:

1. **Given** una persona en Inicio, **When** la página termina de cargar, **Then** ve la propuesta de valor y la grilla con las 6 categorías, cada una con imagen y nombre.
2. **Given** una persona en Inicio, **When** toca una categoría, **Then** llega a la página de esa categoría con su descripción y sus productos.
3. **Given** una persona en Inicio, **When** recorre la página, **Then** encuentra la sección «Cómo se compra» con 3 pasos (elegís, enviás tu pedido por WhatsApp, fabricamos y coordinamos el envío), el bloque «Por qué Lenzuoli» (artesanal, detalles exclusivos, calidad), una vista previa de la historia de la marca y un llamado a la acción que abre WhatsApp.

---

### User Story 2 - Explorar el catálogo, filtrar por ambiente y elegir variantes (Priority: P1)

Una persona cliente recorre el catálogo, filtra por ambiente (por ejemplo Dormitorio o Huellitas), abre la ficha de un producto, mira las fotos, lee la descripción y especificaciones (tamaño, color, material) y elige tamaño y color.

**Why this priority**: Es el núcleo de la propuesta: mostrar los productos con claridad para que la persona decida y pueda pedirlos.

**Independent Test**: Desde Catálogo, filtrar por una categoría, abrir una ficha, cambiar de foto y seleccionar una variante de tamaño y color; verificar que la selección queda visible y que el aviso artesanal está presente.

**Acceptance Scenarios**:

1. **Given** la página de Catálogo, **When** la persona elige una categoría en el filtro, **Then** solo se muestran los productos de esa categoría, cada uno con foto, nombre y acceso a su ficha; y puede volver a ver todos.
2. **Given** una página de categoría, **When** se la abre, **Then** se muestran su descripción y sus productos; la de Huellitas tiene una presentación propia, más cálida, manteniendo la paleta de la marca.
3. **Given** una ficha de producto, **When** la persona la abre, **Then** ve galería de fotos, descripción, especificaciones (tamaño, color, material), selector de variantes, botón «Agregar al pedido» y el aviso artesanal.
4. **Given** una ficha de producto, **When** la persona selecciona un tamaño y un color, **Then** la selección se refleja claramente antes de agregar al pedido.
5. **Given** cualquier ficha de producto, **When** se la visualiza, **Then** incluye íntegro el texto: «Se trata de un producto 100% artesanal. El tiempo de fabricación puede ser de 10 días hábiles desde la confirmación de la compra. Las imágenes son solo ilustrativas. El tono de las telas puede variar según la iluminación.»

---

### User Story 3 - Armar un pedido y enviarlo por WhatsApp sin registrarse (Priority: P1)

Una persona agrega varios productos (con su variante y cantidad) a un pedido, revisa el panel de Pedido, ajusta cantidades o quita productos y, con un botón, abre WhatsApp con un mensaje ya armado que lista todo lo elegido. No necesita crear cuenta ni pagar en el sitio.

**Why this priority**: Es la única vía de conversión del negocio en esta primera versión.

**Independent Test**: Agregar dos productos distintos con variantes, abrir Pedido, cambiar una cantidad, quitar un producto y tocar el botón de envío; verificar que se abre WhatsApp con un mensaje que refleja exactamente el contenido final del pedido.

**Acceptance Scenarios**:

1. **Given** una ficha con variante elegida, **When** la persona toca «Agregar al pedido», **Then** el producto queda en el pedido con su variante y cantidad, y la persona recibe una confirmación visible.
2. **Given** un pedido con productos, **When** la persona abre el panel de Pedido, **Then** ve cada producto con su variante y cantidad, y puede modificar la cantidad o quitarlo.
3. **Given** un pedido con productos, **When** la persona toca el botón de envío, **Then** se abre WhatsApp con un mensaje que lista cada producto, variante y cantidad.
4. **Given** una persona que cierra el sitio y vuelve luego, **When** abre Pedido en el mismo dispositivo, **Then** conserva los productos que había elegido.
5. **Given** un pedido vacío, **When** la persona abre Pedido, **Then** ve un mensaje que lo indica y un acceso para ir al Catálogo, y el botón de envío no está disponible.

---

### User Story 4 - Mantener el catálogo editando un único archivo de datos (Priority: P2)

La dueña o dueño del negocio agrega, edita o quita productos modificando únicamente un archivo de datos, sin tocar las páginas, y los cambios aparecen en Catálogo, categorías y fichas.

**Why this priority**: Permite operar el sitio de forma autónoma y barata, pero no afecta la experiencia de las personas visitantes en el lanzamiento.

**Independent Test**: Agregar un producto de ejemplo al archivo de datos y verificar que aparece en Catálogo, en su categoría y con su ficha propia, sin ningún otro cambio.

**Acceptance Scenarios**:

1. **Given** un producto nuevo cargado en el archivo de datos, **When** se publica el sitio, **Then** aparece en Catálogo, en la página de su categoría y tiene su ficha con galería, especificaciones y variantes.
2. **Given** un producto editado (nombre, medidas, colores o fotos) en el archivo de datos, **When** se publica el sitio, **Then** todas las vistas muestran la información actualizada.
3. **Given** un producto con un dato opcional ausente (por ejemplo, una segunda foto), **When** se muestra, **Then** las páginas funcionan igual y simplemente omiten ese dato.

---

### User Story 5 - Conocer la marca y resolver dudas (Priority: P3)

Una persona quiere conocer la historia de Lenzuoli, leer el texto institucional y encontrar respuestas sobre compras, envíos y contacto en las páginas Nosotros, Preguntas frecuentes, Envíos y Contacto.

**Why this priority**: Genera confianza y reduce consultas, pero depende de contenido que aún está pendiente.

**Independent Test**: Navegar a cada página desde el menú y verificar que existen, muestran su contenido (o, si falta, se omiten sin texto de relleno e invitan a consultar por WhatsApp) y ofrecen un camino hacia WhatsApp.

**Acceptance Scenarios**:

1. **Given** cualquier página, **When** la persona usa la navegación, **Then** puede llegar a Inicio, Catálogo, categorías, Nosotros, Preguntas frecuentes, Envíos, Contacto y Pedido.
2. **Given** la página Nosotros, **When** se la abre, **Then** muestra la historia de la marca y el texto institucional: «Textiles táctiles hechos a mano, con detalles exclusivos y realizados de forma artesanal para transformar los espacios más especiales de tu hogar con calidad y exclusividad.»
3. **Given** la página de Contacto, **When** se la abre, **Then** ofrece los canales de contacto de la marca, con WhatsApp como canal principal.

---

### Edge Cases

- Pedido vacío: se informa claramente y se bloquea el envío por WhatsApp.
- El mismo producto con la misma variante agregado dos veces: se suma la cantidad en una sola línea; con variante distinta, son líneas separadas.
- Cantidad inválida (cero, negativa o vacía): se corrige a un mínimo de 1 o se quita la línea con confirmación.
- Pedido con muchos productos: el mensaje de WhatsApp sigue siendo completo y legible.
- Dispositivo sin WhatsApp instalado: el enlace se abre igualmente en la versión web de WhatsApp.
- Categoría sin productos: se muestra su descripción y un mensaje amable en lugar de una página vacía.
- Producto con una sola foto o sin variantes: la ficha se muestra correctamente sin galería múltiple ni selector.
- Foto que no carga: se muestra un espacio con el texto alternativo y la página sigue siendo usable.
- Dirección de producto o categoría inexistente: se muestra un mensaje claro con acceso al Catálogo.
- Persona que bloquea el almacenamiento local del navegador: puede armar y enviar el pedido durante la sesión, aunque no se conserve al volver.

## Requirements *(mandatory)*

### Functional Requirements

**Navegación y contenido**

- **FR-001**: El sitio MUST ofrecer las páginas: Inicio, Catálogo, una página por cada una de las 6 categorías (Comedor, Dormitorio, Cocina, Baño, Placard y Huellitas), Ficha de producto, Nosotros, Preguntas frecuentes, Envíos, Contacto y Pedido.
- **FR-002**: Todas las páginas MUST compartir una navegación consistente que dé acceso a las secciones principales y al Pedido, indicando la cantidad de productos del pedido.
- **FR-003**: Inicio MUST incluir: hero con propuesta de valor, grilla con las 6 categorías, sección «Cómo se compra» en 3 pasos, bloque «Por qué Lenzuoli» (artesanal, detalles exclusivos, calidad), vista previa de la historia de la marca y llamado a la acción a WhatsApp.
- **FR-004**: Catálogo MUST mostrar una grilla de productos filtrable por categoría (un producto con varias categorías aparece al filtrar por cualquiera de ellas, y una sola vez en la grilla completa), con foto, nombre y acceso a la ficha de cada uno.
- **FR-005**: Cada página de categoría MUST mostrar su descripción y sus productos; la de Huellitas MUST tener una presentación propia, más cálida, respetando la paleta de la marca.
- **FR-006**: Cada ficha de producto MUST mostrar galería de fotos, descripción, especificaciones (tamaño, color, material), selector de variantes, botón «Agregar al pedido» y el aviso artesanal.
- **FR-007**: El texto obligatorio de las fichas («Se trata de un producto 100% artesanal. El tiempo de fabricación puede ser de 10 días hábiles desde la confirmación de la compra. Las imágenes son solo ilustrativas. El tono de las telas puede variar según la iluminación.») MUST aparecer en todas las fichas, definido en un único lugar.
- **FR-008**: Nosotros MUST mostrar la historia de la marca y el texto institucional; Preguntas frecuentes, Envíos y Contacto MUST existir como páginas con su contenido.
- **FR-009**: Todo texto visible MUST estar en español rioplatense (voseo), con tono cálido, cercano y de calidad.

**Pedido y WhatsApp**

- **FR-010**: La persona MUST poder agregar productos con su variante (un tamaño y un color elegidos por separado entre los listados del producto) y cantidad a un pedido, sin registrarse ni iniciar sesión.
- **FR-011**: El panel de Pedido MUST listar cada producto con su variante y cantidad, y permitir modificar cantidades y quitar productos.
- **FR-012**: El pedido MUST conservarse al navegar entre páginas y al volver al sitio desde el mismo dispositivo.
- **FR-013**: El botón de envío MUST abrir WhatsApp hacia el número de la marca con un mensaje prearmado que liste todos los productos, variantes y cantidades del pedido, sin pedir ni incluir datos personales cargados en el sitio.
- **FR-014**: El sitio MUST NOT procesar pagos ni exigir cuentas de usuario; el pedido solo se envía por WhatsApp.
- **FR-015**: El número de WhatsApp de la marca todavía no está definido; MUST configurarse en un único lugar y es requisito para publicar el sitio, ya que de él dependen el envío del pedido y los llamados a la acción. Hasta tenerlo, el sitio no MUST mostrar enlaces de WhatsApp rotos.

**Datos y mantenimiento**

- **FR-016**: Los productos (nombre, categorías, descripción, medidas, colores, material, fotos y variantes) MUST definirse en un único archivo de datos, y todas las páginas de producto, catálogo y categoría MUST generarse a partir de él.
- **FR-017**: Agregar, editar o quitar un producto MUST requerir modificar solo ese archivo de datos y sus imágenes, sin cambiar las páginas.
- **FR-018**: El sitio MUST NOT mostrar precios en ninguna página ni en el mensaje de WhatsApp; el precio se cotiza en la conversación por WhatsApp.

**Envíos y políticas**

- **FR-019**: La página de Envíos MUST informar las zonas de cobertura y los costos de envío, y el flujo de compra MUST explicar que el envío se coordina por WhatsApp. Por ahora la cobertura informada es CABA y zonas de Buenos Aires; el detalle de zonas y los costos aún no están definidos, por lo que la página indica que el costo se coordina por WhatsApp en lugar de mostrar valores.
- **FR-020**: Preguntas frecuentes MUST cubrir al menos cómo se compra, tiempos de fabricación, envíos, medios de pago y cambios, con la información que provea el negocio; la política de cambios aún no está definida: hasta que el negocio la provea, no se muestra texto de relleno y se invita a consultar por WhatsApp.

**Identidad, calidad y alcance**

- **FR-021**: El sitio MUST aplicar la identidad visual de la marca: fondo beige #F2EFE9, negro #1A1A1A para textos y contrastes, dorado #B08D57 solo en detalles pequeños; y el logo con el monograma «Lz» en sello, «lenzuoli» en minúsculas y «LUXURY BEDDING COLLECTION». La estructura se inspira en tallerkappa.com.ar.
- **FR-022**: El sitio MUST ser plenamente usable en celulares, con áreas de toque grandes y sin depender de acciones de hover.
- **FR-023**: Toda imagen MUST tener texto alternativo, y el sitio MUST poder recorrerse completamente con teclado y con contraste legible.
- **FR-024**: Cada página MUST tener título y descripción propios para buscadores y para vistas previas al compartir enlaces; las fichas MUST incluir datos estructurados de producto.
- **FR-025**: Quedan fuera de esta versión: visor 3D, pagos online, cuentas de usuario, panel de administración y stock en tiempo real. La ficha MUST poder incorporar más adelante un visor 3D (solo para sábanas) sin rediseñarla.

### Key Entities

- **Categoría**: ambiente del hogar (Comedor, Dormitorio, Cocina, Baño, Placard, Huellitas). Atributos: nombre, descripción, imagen y presentación (Huellitas con estilo propio). Contiene muchos productos; un producto puede estar en varias categorías.
- **Producto**: artículo textil artesanal. Atributos: nombre, una o más categorías, descripción, material, fotos, lista de tamaños y lista de colores disponibles (sin precio).
- **Variante**: combinación elegida de un tamaño y un color de las listas del producto; cualquier combinación es seleccionable.
- **Pedido**: conjunto de líneas elegidas por la persona visitante, conservado en su dispositivo hasta enviarse; no se asocia a una cuenta.
- **Línea de pedido**: producto + variante + cantidad.
- **Contenido institucional**: textos de marca y legales (texto institucional, aviso artesanal, historia, preguntas frecuentes, envíos, políticas, datos de contacto) mantenidos cada uno en un único lugar.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Desde Inicio en un celular, una persona nueva llega a la página de una categoría en 2 toques o menos y sin desplazarse más de dos pantallas hasta ver las 6 categorías.
- **SC-002**: Una persona puede ir de Inicio a tener un pedido de un producto listo para enviar por WhatsApp en menos de 2 minutos y en 6 pasos o menos.
- **SC-003**: El 100% de las fichas de producto muestran el texto artesanal obligatorio completo.
- **SC-004**: El mensaje de WhatsApp refleja exactamente los productos, variantes y cantidades del pedido en el 100% de las pruebas realizadas.
- **SC-005**: La dueña o dueño del negocio agrega un producto nuevo (con sus fotos) y lo ve publicado en Catálogo, categoría y ficha en menos de 15 minutos, modificando solo el archivo de datos.
- **SC-006**: Todas las páginas son utilizables en pantallas de 360 px de ancho sin desplazamiento horizontal, y las páginas principales cargan su contenido visible en menos de 3 segundos con una conexión móvil típica.
- **SC-007**: Se cumplen los umbrales de calidad del proyecto: más de 90 puntos en rendimiento, accesibilidad, buenas prácticas y SEO en las páginas principales.
- **SC-008**: El 100% de las imágenes tiene texto alternativo y todas las funciones son operables solo con teclado.
- **SC-009**: Ninguna página usa colores fuera de la paleta definida, y el dorado no se usa para texto informativo.

## Assumptions

- El público principal llega desde Instagram usando celular; la experiencia se diseña primero para celular y luego para escritorio.
- No hay local físico: la venta se cierra por conversación de WhatsApp y el pago y la coordinación del envío ocurren fuera del sitio.
- El sitio es de solo lectura para las personas visitantes: no guarda datos personales ni pedidos en servidores; el pedido en curso se guarda solo en el dispositivo de la persona.
- El mensaje de WhatsApp no incluye datos personales; nombre, zona y demás datos se acuerdan en la conversación.
- El sitio no muestra precios en esta versión; mostrarlos queda para una versión futura.
- Las variantes se componen de un tamaño y un color elegidos por separado entre los listados de cada producto; cualquier combinación es seleccionable y las no producibles se resuelven en la conversación por WhatsApp (no hay stock en tiempo real).
- Contenido pendiente del negocio: lista de productos y sus especificaciones, historia de la marca, número de WhatsApp, email, Instagram oficial, detalle de zonas y costos de envío, medios de pago y política de cambios. Mientras falte, el sitio no muestra textos de relleno ni enlaces rotos: la sección o dato se oculta o se reemplaza por una invitación a consultar por WhatsApp, y se completa luego sin cambios de diseño (el número de WhatsApp es requisito para publicar).
- Las decisiones de plataforma, hospedaje y herramientas se toman en la etapa de planificación, conforme a la constitución del proyecto (sitio estático, datos en JSON versionado, paleta fija).
- Solo se ofrece una versión en español rioplatense.
