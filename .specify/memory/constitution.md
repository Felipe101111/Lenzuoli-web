# Lenzuoli Web Constitution

Lenzuoli Web es el sitio de un negocio argentino de productos textiles 100% artesanales para
dormitorio, baño, comedor y otros ambientes del hogar.

## Core Principles

### I. Solo frontend, sin backend
El sitio MUST ser 100% estático y publicable en GitHub Pages, Netlify o similar. NO MUST existir
base de datos, login, pasarela de pago ni código que corra en servidor. Los datos MUST vivir en
archivos JSON versionados en el repositorio.

Razón: minimiza costos, superficie de ataque y mantenimiento para un negocio artesanal.

### II. Venta por consulta
NO MUST existir compra online. El visitante arma un pedido y lo envía por WhatsApp con un mensaje
prearmado. Los precios NO MUST ser obligatorios en el sitio: ninguna página puede depender de que
un precio esté definido.

Razón: el negocio cierra cada venta de forma personalizada con la persona cliente.

### III. Identidad visual
El estilo MUST ser premium, minimalista y editorial, con mucho espacio en blanco y fotografía
grande. El fondo MUST ser un beige cálido claro (tomado del logo); el negro MUST usarse para
textos y contrastes; el dorado MUST limitarse a detalles pequeños (líneas, íconos, hovers,
separadores). Los títulos MUST usar tipografía serif elegante y el texto corrido una sans legible.
La estructura y experiencia de referencia es tallerkappa.com.ar.

Razón: la imagen de producto artesanal de calidad es el principal argumento comercial.

### IV. Mobile first
El diseño MUST pensarse primero para celular, porque la mayoría del tráfico llega desde Instagram.
Todo MUST ser responsive y táctil, con botones y áreas de toque grandes. Ninguna funcionalidad
MUST depender de hover para ser usable.

### V. Rendimiento y accesibilidad
- Lighthouse MUST dar más de 90 en todas las categorías.
- Las imágenes MUST estar optimizadas (WebP/AVIF) y cargarse con lazy loading, salvo las críticas
  de la primera pantalla.
- El contraste MUST cumplir WCAG AA.
- La navegación por teclado MUST ser completa, con foco visible.
- Toda imagen MUST tener texto alternativo.
- Las animaciones MUST respetar `prefers-reduced-motion`.

### VI. Preparado para crecer
El sitio inicial NO MUST incluir visor 3D. La arquitectura de la ficha de producto MUST permitir
sumar más adelante un visor 3D solo para sábanas, cargado de forma diferida (bajo demanda) y sin
afectar el rendimiento de la carga inicial ni el presupuesto de Lighthouse.

### VII. Contenido en español rioplatense
Todo texto visible MUST estar en español rioplatense (voseo), con tono cálido, cercano y de
calidad. Los textos legales y de producto MUST vivir en un único lugar y MUST NOT duplicarse en
otras páginas o componentes (se referencian o se incluyen desde esa fuente).

### VIII. Datos desacoplados
Los productos (nombre, categoría, medidas, colores, materiales, imágenes) MUST definirse en JSON y
las páginas MUST generarse a partir de ellos. Agregar un producto MUST NOT requerir modificar el
código de las páginas.

### IX. SEO básico
Cada página MUST tener título y metadescripción propios. El sitio MUST incluir etiquetas Open Graph,
datos estructurados (schema.org) de producto en las fichas y un sitemap actualizado.

### X. Simplicidad
Las dependencias MUST ser pocas y justificadas; NO MUST usarse frameworks pesados innecesarios.
El código MUST ser legible y el README MUST documentar cómo correr, modificar y publicar el sitio,
y cómo agregar productos.

### XI. Paleta fija
Los únicos colores permitidos son beige `#F2EFE9` (fondo), negro `#1A1A1A` (textos y contrastes) y
dorado `#B08D57` (solo detalles pequeños). MUST definirse como variables CSS en un único lugar y
todo el CSS MUST referenciarlas. NO MUST usarse colores fuera de esta paleta (ni literales hex/rgb
sueltos fuera de la definición de variables).

Razón: coherencia de marca y verificabilidad simple en revisión. El dorado sobre beige no cumple
contraste AA para texto, por lo que MUST NOT usarse para texto informativo (Principio V).

## Restricciones Técnicas y de Contenido

- Stack: HTML, CSS y JavaScript simples; cualquier herramienta de build MUST ser mínima y su salida
  MUST ser estática.
- Datos: JSON versionado en el repositorio; el esquema de producto MUST estar documentado en el
  README.
- Pedido por WhatsApp: el mensaje MUST generarse en el cliente a partir de los productos
  seleccionados, sin servicios externos de procesamiento.
- Imágenes: se versionan optimizadas; las originales pesadas MUST NOT subirse al repositorio.
- Sin cookies de seguimiento ni scripts de terceros que degraden el rendimiento sin justificación
  aprobada.

## Flujo de Desarrollo y Calidad

- Cada cambio MUST verificarse en un ancho de celular y en escritorio antes de integrarse.
- Antes de publicar MUST correrse Lighthouse (todas las categorías > 90) y revisar contraste,
  navegación por teclado y textos alternativos.
- Toda revisión MUST comprobar el cumplimiento de los principios I–XI; las excepciones MUST
  justificarse por escrito en la descripción del cambio.
- Los cambios de datos (JSON) y de código se revisan por separado cuando sea posible.

## Governance

Esta constitución prevalece sobre otras prácticas del proyecto. Las enmiendas MUST documentarse en
un cambio versionado que incluya la justificación y, si corresponde, el plan de migración de lo ya
construido. Versionado semántico: MAJOR para eliminar o redefinir principios de forma
incompatible; MINOR para agregar un principio o sección o ampliar materialmente la guía; PATCH
para aclaraciones y correcciones de redacción. Toda revisión de cambios MUST verificar el
cumplimiento; la complejidad adicional MUST justificarse. La guía operativa y de desarrollo vive en
el README.

**Version**: 1.0.0 | **Ratified**: 2026-11-30 | **Last Amended**: 2026-11-30
