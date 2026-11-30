# Research: Sitio web de Lenzuoli

Todas las decisiones de plataforma quedan resueltas aquí; no quedan `NEEDS CLARIFICATION`.

## R1. Generador estático

- **Decision**: Astro (última estable 5.x, salida `static`), Node 22 LTS en CI.
- **Rationale**: Genera HTML multipágina desde JSON (`getStaticPaths`), trae el componente de imágenes (AVIF/WebP, `srcset`, lazy), envía 0 JS por defecto y permite islas de JS vanilla. Cumple el principio X (build mínimo, salida estática).
- **Alternatives**: HTML/CSS a mano (sin optimización de imágenes ni páginas por producto, viola la mantenibilidad de VIII); Eleventy (válido, pero sin pipeline de imágenes integrado); Next/Nuxt (framework pesado, rechazado por X).

## R2. Lenguaje de scripts del cliente

- **Decision**: TypeScript vanilla en módulos (`src/scripts/*.ts`), sin framework de UI. Astro lo compila; solo se valida con `astro check`.
- **Rationale**: Tipos para el esquema de pedido y producto sin costo de runtime ni dependencias extra.
- **Alternatives**: JS plano (menos seguridad en el contrato de datos); React/Preact (innecesario, X).

## R3. Estilos

- **Decision**: CSS plano con variables, Grid y Flex en `src/styles/` (`tokens.css`, `base.css`, `layout.css`, y CSS con alcance por componente de Astro). Sin Tailwind.
- **Tokens**: `--beige #F2EFE9`, `--negro #1A1A1A`, `--dorado #B08D57` definidos **solo** en `tokens.css`. Los tonos intermedios (bordes, texto secundario, hover) se obtienen con `color-mix()` o `opacity` sobre esas variables, sin literales nuevos. Escala tipográfica fluida con `clamp()` y escala de espaciado `--space-1…--space-9`.
- **Rationale**: Principio XI (paleta única). Verificable con un grep de `#[0-9a-f]{3,8}|rgb\(|hsl\(` fuera de `tokens.css`.
- **Alternatives**: Tailwind (rechazado por la propuesta y por X); Sass (dependencia sin necesidad: las variables CSS nativas alcanzan).
- **Nota de contraste**: dorado sobre beige no llega a AA para texto: solo líneas, íconos, separadores y hovers.

## R4. Fuentes autoalojadas

- **Decision**: paquetes `@fontsource-variable/*` (o `@fontsource/*` si no hay variable) con **Cormorant Garamond** (títulos serif) y **Inter** (texto sans), subconjunto `latin` y `latin-ext`, `font-display: swap`, `preload` de la fuente del texto base y de la de títulos en el layout.
- **Rationale**: Sin Google Fonts ni terceros (constitución: sin scripts de terceros). Archivos woff2 empaquetados por Vite con hash. El español usa latin (acentos, ñ, ¿¡).
- **Alternatives**: Descargar woff2 a mano a `public/fonts` (más manual, sin actualizaciones); fuentes del sistema (pierde el carácter editorial). Fraunces/Playfair eran opciones de serif; se elige Cormorant por su aspecto editorial y se puede cambiar editando `tokens.css`.

## R5. Imágenes optimizadas

- **Decision**: las fotos fuente viven en `src/assets/images/` (ya redimensionadas, máx. ~2400 px de lado largo) y se procesan con `<Image>`/`<Picture>` de `astro:assets` (sharp) generando AVIF + WebP + `srcset` y `sizes`. En `public/images/` quedan solo recursos que no se procesan: favicon, imagen OG por defecto y logo SVG.
- **Rationale**: `astro:assets` **no optimiza** archivos de `public/`; para cumplir el requisito de WebP/AVIF responsive hay que importarlos desde `src/`. Es una desviación menor de la estructura propuesta (`public/images`), justificada por el requisito de optimización. Las originales pesadas no se versionan (restricción técnica).
- **Resolución desde JSON**: los JSON guardan rutas relativas de archivo (`"dormitorio/sabana-lino-01.jpg"`). Un helper `src/lib/images.ts` usa `import.meta.glob('/src/assets/images/**/*.{jpg,jpeg,png,webp}', { eager: true })` para resolver la ruta a `ImageMetadata`. Si una ruta no existe, el build **falla** con un mensaje claro (nunca imagen rota en producción).
- **Lazy loading**: por defecto `loading="lazy"` y `decoding="async"`; solo la imagen del hero y la primera foto de la ficha usan `loading="eager"` + `fetchpriority="high"`.
- **Imágenes OG**: se genera una versión JPG 1200×630 con `getImage()` a partir de la foto principal.
- **Alternatives**: `public/` + script de pre-optimización (pipeline propio, más código); CDN de imágenes (servicio externo, prohibido por I/X).

## R3b. Generación de páginas desde datos

- **Decision**: `getStaticPaths()` en `src/pages/categoria/[slug].astro` y `src/pages/producto/[slug].astro` leyendo `src/data/*.json`. Los JSON se importan directamente (Astro/Vite soporta `import x from '...json'`) y se validan en build con un esquema **Zod** (Astro ya incluye `zod` vía `astro/zod`; sin dependencia nueva) en `src/lib/data.ts`.
- **Rationale**: Principio VIII y SC-005: agregar un producto = editar `products.json` + sumar imágenes. Validación temprana con errores legibles (slug duplicado, categoría inexistente, imagen inexistente, tamaños/colores vacíos).
- **Alternatives**: Content Collections con loader `file()` (opción válida y más "Astro"; se descarta para mantener los tres archivos JSON planos propuestos y editables a mano por la dueña, sin carpeta de colecciones ni config adicional).
- **Slugs**: se definen explícitamente en el JSON (estables para SEO y para enlaces compartidos); la validación exige `^[a-z0-9]+(-[a-z0-9]+)*$` y unicidad.

## R6. Pedido en el cliente

- **Decision**: módulo `src/scripts/cart.ts` (TypeScript vanilla) con un store mínimo: estado en memoria + `localStorage` (clave `lenzuoli:pedido:v1`), eventos `CustomEvent('pedido:cambio')` para refrescar el contador del header y la página `/pedido`, y sincronización entre pestañas con el evento `storage`. Sin librería de estado.
- **Reglas** (de los edge cases del spec): clave de línea = `productSlug|tamaño|color`; agregar igual → suma cantidad; cantidad < 1, vacía o NaN → se corrige a 1; quitar la línea es una acción explícita aparte (botón «Quitar»). Cantidad máxima razonable 99.
- **Robustez**: lectura con `try/catch` y validación estructural del JSON guardado; si `localStorage` falla o está bloqueado se usa memoria de la sesión (edge case de almacenamiento bloqueado) sin errores visibles.
- **Datos obsoletos**: la línea guarda `productSlug`, nombre, tamaño y color como snapshot para poder armar el mensaje aunque el catálogo cambie; al renderizar `/pedido` se marca como «ya no disponible» (y se excluye del envío con aviso) toda línea cuyo producto/variante no exista en el catálogo embebido.
- **Dónde vive la UI**: página `/pedido` (panel de Pedido, accesible por teclado, sin depender de hover) + ícono con contador en el header. Confirmación al agregar: región `aria-live="polite"` (toast corto) con enlace «Ver pedido».
- **Alternatives**: drawer lateral (más JS, trampa de foco, más riesgo de accesibilidad); cookies (prohibidas por tracking, innecesarias); IndexedDB (excesivo).

## R7. Mensaje de WhatsApp

- **Decision**: función pura `buildWhatsAppUrl(number, lines)` en `src/lib/whatsapp.ts` (sin DOM, testeable con Vitest) que genera `https://wa.me/<numero>?text=<encodeURIComponent(mensaje)>`.
- **Formato del mensaje** (sin precios ni datos personales):
  ```
  ¡Hola Lenzuoli! Quiero hacer este pedido:

  1. Sábana de lino — Tamaño: Queen — Color: Arena — Cantidad: 2
  2. ...

  ¿Me ayudan con el precio y el envío?
  ```
- **Número**: solo dígitos con código de país (`5491112345678`); se normaliza quitando `+`, espacios y guiones y se valida con `^\d{8,15}$`.
- **Límite de URL**: con muchos productos el enlace puede ser largo; `wa.me` admite textos largos (varios miles de caracteres). Se fija una regla: la línea es compacta y se prueba con 30 líneas (≈3000 caracteres codificados) en el test. No se trunca en silencio: si superara un umbral (≈ 6000 caracteres codificados) se muestra un aviso para enviar el pedido en dos mensajes.
- **Sin WhatsApp instalado**: `wa.me` redirige a WhatsApp Web; el botón es un `<a href target="_blank" rel="noopener">` generado en el cliente.
- **Alternatives**: `api.whatsapp.com/send` (equivalente, menos corto); `whatsapp://` (falla sin la app).

## R8. Número de WhatsApp pendiente (FR-015)

- **Decision**: `site.json` → `whatsapp.number: null` mientras no exista. Componentes `WhatsAppLink`/CTA devuelven `null` (se ocultan) y `/pedido` muestra «Estamos preparando el canal de pedidos» **sin** botón de envío falso. Un script `scripts/validate-data.ts --strict` **falla el deploy** en GitHub Actions si el número es `null` o inválido: así el requisito «obligatorio para publicar» se hace cumplir de forma automática, mientras `npm run dev`/`build` local siguen funcionando.
- **Rationale**: evita enlaces rotos y evita publicar sin la única vía de conversión.
- **Contenido pendiente similar** (email, Instagram, zonas/costos, medios de pago, cambios, historia): campos `null`/ausentes en `site.json`; cada componente se oculta o muestra la invitación a consultar por WhatsApp. Cero textos de relleno (clarificación 5).

## R9. Textos legales y de marca en un único lugar (VII, FR-007)

- **Decision**: `site.json` contiene `legal.artisanNotice` (aviso artesanal íntegro), `brand.institutionalText`, `brand.tagline`, `brand.story`, `faq[]`, `shipping`, `contact`. El componente `ArtisanNotice.astro` es el único lugar que renderiza el aviso y la ficha lo incluye siempre (no se admite override por producto). El texto de los pasos de «Cómo se compra» y «Por qué Lenzuoli» también viven en `site.json`.
- **Verificación**: test que busca el texto íntegro del aviso en `dist/producto/*/index.html` (SC-003) y un grep que lo busca como literal fuera de `site.json`.

## R10. Ficha de producto y futuro visor 3D (VI, FR-025)

- **Decision**: `ProductGallery` + `ProductInfo` + un contenedor opcional `<div id="visor-3d" data-product="slug" hidden>` renderizado **solo** si `product.model3d` existe en el JSON (campo reservado, hoy ausente en todos). No se instala ni importa ninguna librería 3D; el contenedor documenta en un comentario el contrato futuro (carga diferida por `IntersectionObserver` o clic con `import()` dinámico).
- **Rationale**: cumple «sin 3D ahora» y no afecta Lighthouse; el layout de la ficha reserva un slot (grid) que no tiene altura si está vacío, evitando CLS futuro.
- **Alternatives**: no dejar nada (obliga a rediseñar); cargar `<model-viewer>` ahora (viola VI).

## R11. Selección de variantes

- **Decision**: dos grupos de opciones independientes (tamaño y color) con `<fieldset>` + `<input type="radio">` estilizados (áreas de toque ≥ 44 px, foco visible, sin hover). Cualquier combinación es válida (clarificación 2). Si el producto tiene un solo tamaño o un solo color, esa opción se preselecciona y se muestra como dato (no como selector). Si el producto no tiene variantes de un tipo, el grupo se omite. Los colores se muestran como **texto** (no muestras de color) para no introducir colores fuera de la paleta (XI).
- **Validación**: «Agregar al pedido» exige tamaño y color elegidos cuando hay más de una opción; muestra mensaje de error en `aria-live` en lugar de bloquear en silencio.

## R12. Filtro del catálogo

- **Decision**: filtro por categoría en `/catalogo` implementado con mejora progresiva: los enlaces de filtro son `<a href="/catalogo/?categoria=slug">`; un script mínimo lee `?categoria=` y oculta/muestra tarjetas con `hidden` y actualiza `aria-pressed`/`aria-current`. Sin JS, el catálogo muestra todo y las categorías siguen disponibles en `/categoria/[slug]`. Un producto con varias categorías tiene `data-categorias="a b"` y aparece una sola vez (FR-004).
- **Rationale**: página estática, 0 dependencias, enlaces compartibles, accesible.
- **Alternatives**: una página por filtro (ya existe `/categoria/[slug]`); búsqueda de texto (fuera de alcance).

## R13. SEO y compartir

- **Decision**: `@astrojs/sitemap` (única integración), `Layout.astro` con `<title>`, meta description, canonical, Open Graph y Twitter Card propios por página (props obligatorios); JSON-LD `Product` en fichas (`name`, `description`, `image`, `brand`, `material`, `color`, `size`, `url`; **sin `offers`/precio** — ver nota) y `Organization` en Inicio; `robots.txt` con enlace al sitemap.
- **Nota JSON-LD**: Google marca `Product` sin `offers` como "sin precio" (advertencia, no error); es aceptable y coherente con FR-018. Se documenta como riesgo conocido.
- **`site`/`base`**: `astro.config.mjs` define `site: 'https://felipe101111.github.io'` y `base: '/Lenzuoli-web'` (GitHub Pages de proyecto). Un helper `url()` (`src/lib/paths.ts`) antepone `import.meta.env.BASE_URL` a **todos** los enlaces y rutas internas; con dominio propio se cambia en un solo lugar (`astro.config.mjs`, o variables `SITE_URL`/`BASE_PATH` en CI).

## R14. Despliegue

- **Decision**: workflow `.github/workflows/deploy.yml` en push a `main`: `actions/checkout` → `actions/setup-node` (Node 22, caché npm) → `npm ci` → `npm run validate:strict` → `npm test` → `npm run build` → `actions/upload-pages-artifact` → `actions/deploy-pages`, con permisos `pages: write` e `id-token: write` y `concurrency: pages`. Un workflow de PR aparte (`ci.yml`) corre validate (no estricto), test, `astro check` y build.
- **Rationale**: acciones oficiales (`withastro/action` es equivalente; se usan las oficiales de GitHub por transparencia). Sin secretos requeridos.
- **Alternatives**: Netlify/Vercel (permitidos por la constitución, pero la propuesta fija GitHub Pages).

## R15. Pruebas y calidad

- **Decision**:
  - **Vitest** para lógica pura: `cart` (reglas de líneas, normalización de cantidades, persistencia con `localStorage` simulado, fallo de storage), `whatsapp` (formato exacto, codificación, número inválido, 30 líneas) y `data` (esquema, slugs, referencias cruzadas, imágenes existentes).
  - **`astro check`** para tipos.
  - **Script de verificación sobre `dist/`** (`scripts/verify-dist.mjs`): aviso artesanal íntegro en todas las fichas (SC-003), todas las `<img>` con `alt` (SC-008), `<title>` y `meta description` únicos por página, JSON-LD de producto presente y válido, ausencia de `$`+dígitos y de campos `price`/`offers` en el HTML y el JSON-LD (la palabra «precio» en copy está permitida), Open Graph y canonical por página, sitemap sin `/pedido/` ni 404, enlaces de navegación en todas las páginas, y ausencia de literales de color fuera de `tokens.css` (SC-009).
  - **Lighthouse** (CLI, `npx lighthouse`) manual antes de publicar en Inicio, Catálogo, una categoría, una ficha y Pedido, en móvil (>90 en las 4 categorías, SC-007). Opcionalmente `@lhci/cli` en el workflow de PR; se difiere para no sumar dependencias salvo que la dueña lo pida.
  - **Playwright**: se **difiere**; el flujo de pedido se cubre con Vitest (lógica) y con el guion manual de `quickstart.md`. Se reevaluará si el flujo se vuelve más complejo.
- **Rationale**: máxima cobertura de requisitos verificables con mínimas dependencias (X).

## R16. Accesibilidad y movimiento

- **Decision**: enlace «Saltar al contenido», landmarks (`header/nav/main/footer`), foco visible con contorno `--negro` (el dorado no pasa AA para foco sobre beige), menú móvil como `<button aria-expanded>` con `<nav>` desplegable (con CSS + 10 líneas de JS; sin trampa de foco, se cierra con Escape), `@media (prefers-reduced-motion: reduce)` que anula transiciones y animaciones, tamaño mínimo de toque 44×44 px, contraste texto negro sobre beige (≈ 15:1).
- **Navegación sin hover**: ningún contenido ni acción depende de `:hover`; los hovers solo agregan detalle dorado.

## R17. Identidad de marca y logo

- **Decision**: el logo («Lz» en sello + «lenzuoli» + «LUXURY BEDDING COLLECTION») se incorpora como `public/images/logo.svg` (y se inlinea en el header cuando se tenga el archivo vectorial). **Dependencia externa**: se requiere el logo en SVG/PNG de alta resolución; mientras no esté, se usa un lockup tipográfico provisional (serif «lenzuoli» en minúsculas + línea dorada) construido con los tokens, sin inventar un monograma distinto.
- **Estructura de referencia**: tallerkappa.com.ar (hero grande, grilla de categorías con foto, secciones editoriales amplias, header simple con carrito). Se toma como inspiración de estructura, sin copiar código ni imágenes.

## R18. Datos iniciales (seed)

- **Decision**: el repositorio se entrega con las 6 categorías reales y `products.json` con **2–3 productos de ejemplo claramente marcados** (`"draft": true` → se excluyen del build de producción: solo entran en `npm run dev` y en `npm run build:drafts`, que usa `--mode drafts` y nunca se usa en el deploy) o, si el negocio ya entrega su lista, con los productos reales. Las fotos de ejemplo son placeholders neutros dentro de la paleta. Los productos `draft` solo se ven en `npm run dev` y en `npm run build:drafts` (para verificar fichas con `verify` y Lighthouse sobre `preview`).
- **Rationale**: el catálogo real está pendiente (spec); sin datos de prueba no se pueden probar los flujos, pero no se debe publicar relleno (clarificación 5). El campo `draft` evita que el relleno llegue a producción.
- **Efecto**: con 0 productos reales, la categoría vacía muestra descripción + mensaje amable (edge case) y el catálogo muestra el mensaje de «Estamos preparando el catálogo» e invita a WhatsApp.
