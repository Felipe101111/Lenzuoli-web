---

description: "Lista de tareas para el sitio web de Lenzuoli"
---

# Tasks: Sitio web de Lenzuoli

**Input**: Documentos de diseño en `/specs/001-lenzuoli-web-site/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: El plan (R15) define pruebas unitarias con Vitest para la lógica pura (pedido, mensaje de WhatsApp, datos) y un script de verificación sobre `dist/`. Se incluyen solo esas; no hay tests E2E (Playwright diferido).

**Organization**: Tareas agrupadas por historia de usuario del spec para implementar y probar cada una de forma independiente.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (archivos distintos, sin dependencias pendientes)
- **[Story]**: historia de usuario (US1…US5)
- Todas las rutas son relativas a la raíz del repositorio (`C:\Users\Felipe\Desktop\Lenzuoli-web`)

## Reglas transversales (aplican a TODAS las tareas)

- **Paleta (Principio XI)**: ningún literal `#hex`, `rgb()`, `hsl()` fuera de `src/styles/tokens.css`; usar `var(--beige)`, `var(--negro)`, `var(--dorado)`; tonos intermedios con `color-mix()` u `opacity`. El dorado nunca se usa para texto informativo.
- **Textos**: español rioplatense (voseo), sin precios, sin texto de relleno; contenido pendiente → se oculta o se invita a consultar por WhatsApp.
- **Enlaces internos**: siempre con `url()` de `src/lib/paths.ts` (base `/Lenzuoli-web`).
- **Mobile first**: CSS desde 360 px hacia arriba; áreas de toque ≥ 44 px; nada depende de `:hover`; respetar `prefers-reduced-motion`.
- **Imágenes**: `<Image>`/`<Picture>` de `astro:assets`, `alt` obligatorio, `loading="lazy"` salvo hero y primera foto de la ficha.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Inicializar el proyecto Astro estático.

- [ ] T001 Crear `package.json` (name `lenzuoli-web`, `"type": "module"`, `engines.node >=22.18`) con scripts `dev`, `build`, `preview`, `check` (`astro check`), `test` (`vitest run`), `validate` (`node scripts/validate-data.ts`), `validate:strict` (`node scripts/validate-data.ts --strict`), `build:drafts` (`astro build --mode drafts`, incluye productos `draft` para verificar localmente; nunca se usa en el deploy), `verify` (`node scripts/verify-dist.mjs`); documentar en el README que se requiere Node ≥ 22.18; dependencias: `astro`, `@astrojs/sitemap`, `sharp`, `@fontsource-variable/cormorant-garamond`, `@fontsource-variable/inter`; devDependencias: `typescript`, `@astrojs/check`, `vitest`; ejecutar `npm install` (genera `package-lock.json`)
- [ ] T002 [P] Crear `astro.config.mjs`: `output: 'static'`, `site: 'https://felipe101111.github.io'`, `base: '/Lenzuoli-web'`, `trailingSlash: 'always'`, `build.format: 'directory'`, integración `sitemap({ filter: (page) => !page.includes('/pedido/') })` (la 404 no entra al sitemap)
- [ ] T003 [P] Crear `tsconfig.json` (extiende `astro/tsconfigs/strict`, con `"allowImportingTsExtensions": true` y `"noEmit": true` para los scripts `.ts` que corren con `node`) y `src/env.d.ts` (`/// <reference types="astro/client" />`)
- [ ] T004 [P] Crear `vitest.config.ts` (entorno `node`, `include: ['tests/**/*.test.ts']`; para tests de `localStorage` se usará un doble simple, sin jsdom)
- [ ] T005 [P] Crear `.gitignore` con `node_modules/`, `dist/`, `.astro/`, `.DS_Store`
- [ ] T006 [P] Crear `public/robots.txt` (`User-agent: *`, `Allow: /`, `Sitemap: https://felipe101111.github.io/Lenzuoli-web/sitemap-index.xml`) y `public/images/favicon.svg` (monograma «Lz» simple, solo colores de la paleta)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Tokens, datos validados, utilidades y layout base que TODAS las historias necesitan.

**⚠️ CRITICAL**: Ninguna historia puede empezar hasta completar esta fase.

- [ ] T007 [P] Crear `src/styles/tokens.css` (ÚNICO lugar con colores): `--beige: #F2EFE9; --negro: #1A1A1A; --dorado: #B08D57;`, familias `--font-serif` (Cormorant Garamond Variable) y `--font-sans` (Inter Variable), escala tipográfica fluida con `clamp()` (`--text-xs … --text-4xl`), espaciados `--space-1 … --space-9`, radios, `--touch-min: 2.75rem`, ancho de contenedor
- [ ] T008 [P] Crear `src/styles/base.css`: reset mínimo, `body` con fondo `var(--beige)` y color `var(--negro)`, títulos en serif y texto en sans, foco visible con contorno `var(--negro)` (nunca solo dorado), enlace «saltar al contenido», `@media (prefers-reduced-motion: reduce)` que anula transiciones/animaciones, imágenes `max-width:100%; height:auto`
- [ ] T009 [P] Crear `src/styles/layout.css` y `src/styles/utilities.css`: `.container`, grillas flex/grid responsive mobile first, `.btn` y `.btn--secondary` (alto ≥ `var(--touch-min)`, hover solo decorativo con borde dorado), `.visually-hidden`, `.section`, separadores finos con `var(--dorado)`
- [ ] T010 Crear `src/lib/schemas.ts` con esquemas Zod (`import { z } from 'astro/zod'`) `.strict()` según [data-model.md](./data-model.md) y [contracts/products.schema.json](./contracts/products.schema.json): Category (`slug` único, uno de `comedor, dormitorio, cocina, bano, placard, huellitas`, patrón `^[a-z0-9]+(-[a-z0-9]+)*$`; `name`, `description`, `image`, `imageAlt`, `order` entero; `theme` opcional `"default"|"warm"`; `seoTitle`/`seoDescription` opcionales), Product (`slug` único estable; `categories` ≥ 1 y cada valor existente en categories.json; `sizes` ≥ 1 sin duplicados; `colors` ≥ 1 sin duplicados (ni `sizes` ni `colors` pueden contener el carácter `|`, usado en la `key` de línea de pedido); `images` ≥ 1 con `{src, alt}` y `alt` obligatorio; `specs`, `featured`, `model3d` reservado, `draft`, `seoTitle`, `seoDescription` opcionales; **sin campos de precio**: `.strict()` los rechaza) y SiteConfig (`whatsapp.number` `string|null` con `^\d{8,15}$`; `howToBuy` exactamente 3; `whyLenzuoli` exactamente 3; `faq[].a` puede ser `null`; `legal.artisanNotice` obligatorio; campos pendientes `null`)
- [ ] T011 Crear `src/lib/data.ts`: importar `src/data/products.json`, `categories.json`, `site.json`; validar con `src/lib/schemas.ts`; comprobar slugs únicos y referencias cruzadas (cada categoría de producto existe); excluir productos `draft: true` salvo que `import.meta.env.DEV` o `import.meta.env.MODE === 'drafts'`; exportar `site`, `categories` (ordenadas por `order`), `products`, `getCategory(slug)`, `getProduct(slug)`, `getProductsByCategory(slug)`, `getFeaturedProducts()`; lanzar errores legibles con slug y campo (depende de T010, T016, T017, T019)
- [ ] T012 [P] Crear `src/lib/paths.ts` con `url(path)` que antepone `import.meta.env.BASE_URL` sin duplicar barras, y `absoluteUrl(path)` usando `Astro.site`
- [ ] T013 [P] Crear `src/lib/images.ts`: `import.meta.glob('/src/assets/images/**/*.{jpg,jpeg,png,webp}', { eager: true })` y `resolveImage(relPath): ImageMetadata` que **falla el build** con mensaje claro si la ruta no existe
- [ ] T014 [P] Crear `src/lib/seo.ts`: tipo `SeoProps` (`title`, `description`, `image?`, `type?: 'website'|'product'`, `canonical`), helpers para título (≤ 60) y descripción (≤ 160) y generador de JSON-LD `Organization`
- [ ] T015 [P] Crear `src/lib/whatsapp.ts` con `normalizeNumber(raw): string | null` (quita `+`, espacios y guiones; valida `^\d{8,15}$`) y `buildContactUrl(number, text?)` → `https://wa.me/<numero>[?text=...]`
- [ ] T016 [P] Crear `src/data/categories.json` con las 6 categorías (`comedor`, `dormitorio`, `cocina`, `bano`, `placard`, `huellitas`), nombres con tilde (Baño), `order` 1–6, descripciones en voseo, `imageAlt`, y `theme: "warm"` solo en Huellitas
- [ ] T017 [P] Crear `src/data/site.json`: `brand` (name «Lenzuoli», tagline «Luxury Bedding Collection», `institutionalText` = «Textiles táctiles hechos a mano, con detalles exclusivos y realizados de forma artesanal para transformar los espacios más especiales de tu hogar con calidad y exclusividad.», `story: null`, `storyPreview: null`), `whatsapp` (`number: null`, `greeting` «¡Hola Lenzuoli! Quiero hacer este pedido:», `closing` «¿Me ayudan con el precio y el envío?»), `contact` con `email`/`instagram` en `null`, `howToBuy` (elegís → enviás tu pedido por WhatsApp → fabricamos y coordinamos el envío), `whyLenzuoli` (artesanal, detalles exclusivos, calidad), `shipping` (`coverage` «CABA y zonas de Buenos Aires», `costsNote` que indica que el costo se coordina por WhatsApp, `zones: null`), `faq` (cómo se compra, tiempos de fabricación, envíos, medios de pago, cambios; las pendientes con `a: null`; cada entrada admite `source?: "artisanNotice"` y la de tiempos de fabricación la usa para reutilizar `legal.artisanNotice` en lugar de repetir el texto), `payments: null`, `returnsPolicy: null`, `legal.artisanNotice` = «Se trata de un producto 100% artesanal. El tiempo de fabricación puede ser de 10 días hábiles desde la confirmación de la compra. Las imágenes son solo ilustrativas. El tono de las telas puede variar según la iluminación.», `seo` por defecto
- [ ] T018 [P] Crear `scripts/make-placeholders.mjs` (usa `sharp`) que genera imágenes placeholder neutras (colores de la paleta, 1600×1200) en `src/assets/images/categorias/<slug>.jpg` y `src/assets/images/productos/<slug>-01.jpg`/`-02.jpg`; ejecutarlo para dejar los archivos generados
- [ ] T019 Crear `src/data/products.json` con 3 productos de ejemplo, todos con `"draft": true` (uno en varias categorías, p. ej. `dormitorio` + `huellitas`; uno con una sola foto y sin `specs`; uno con varios tamaños y colores), con `alt` en todas las imágenes y sin precios (depende de T016, T018)
- [ ] T020 Crear `tests/unit/data.test.ts` (depende de T010, T016, T017, T019): casos de `src/lib/schemas.ts` — rechaza precio (`price`), slug inválido o duplicado, producto sin categoría o con categoría inexistente, `sizes`/`colors` vacíos o con duplicados, imagen sin `alt`; acepta producto sin `specs` y con una sola foto; las 6 categorías del seed validan
- [ ] T021 Crear `src/layouts/Layout.astro`: props de SEO obligatorios (`title`, `description`, `image?`, `type?`), `<html lang="es-AR">`, canonical, Open Graph (`og:locale=es_AR`), Twitter Card, favicon, importa fuentes `@fontsource-variable/*` (latin y latin-ext) + `tokens.css`, `base.css`, `layout.css`, `utilities.css`, `preload` solo de los 2 woff2 principales, enlace «Saltar al contenido», landmarks `header/main/footer`, slot `head` para JSON-LD (depende de T007–T009, T012, T014)
- [ ] T022 [P] Crear `src/components/Logo.astro`: lockup provisional con «lenzuoli» en minúsculas (serif), línea dorada y «LUXURY BEDDING COLLECTION» (R17); reemplazable luego por `public/images/logo.svg`
- [ ] T023 [P] Crear `src/components/WhatsAppLink.astro`: props `text`, `class`, `message?`; devuelve nada si `site.whatsapp.number` es `null` (usa `buildContactUrl` de `src/lib/whatsapp.ts`), con `target="_blank" rel="noopener"`
- [ ] T024 Crear `src/components/Header.astro` (Logo, navegación a Inicio, Catálogo, categorías, Nosotros, Preguntas frecuentes, Envíos, Contacto y enlace «Pedido» a `/pedido/` con `<span data-pedido-count>` y `aria-live="polite"`; botón de menú móvil con `aria-expanded`/`aria-controls`) y `src/scripts/menu.ts` (abre/cierra, Escape cierra y devuelve el foco al botón); toque ≥ 44 px (depende de T022)
- [ ] T025 [P] Crear `src/components/Footer.astro`: navegación secundaria, `WhatsAppLink`, Instagram/email solo si no son `null`, texto institucional breve
- [ ] T026 Integrar `Header` y `Footer` en `src/layouts/Layout.astro` y cargar `src/scripts/menu.ts` (depende de T021, T024, T025)

**Checkpoint**: tokens, datos validados, layout y navegación listos; las historias pueden empezar.

---

## Phase 3: User Story 1 - Descubrir la marca y sus categorías desde Instagram (Priority: P1) 🎯 MVP

**Goal**: Inicio comunica qué es Lenzuoli, muestra las 6 categorías con imagen grande, «Cómo se compra», «Por qué Lenzuoli», vista previa de la historia y CTA a WhatsApp.

**Independent Test**: Abrir `/` a 360 px: se ven propuesta de valor y las 6 categorías en ≤ 2 pantallas, cada una navegable; se ven los 3 pasos, el bloque «Por qué Lenzuoli» y el CTA (si hay número); sin scroll horizontal (escenario 1 del quickstart).

### Implementation for User Story 1

- [ ] T027 [P] [US1] Crear `src/components/Hero.astro`: título serif con la propuesta de valor, subtítulo con `site.brand.institutionalText` resumido o tagline, imagen grande con `loading="eager"` y `fetchpriority="high"`, botón a `url('/catalogo/')`; altura máxima del hero de 70svh en móvil para que las 6 categorías aparezcan en ≤ 2 pantallas (SC-001)
- [ ] T028 [P] [US1] Crear `src/components/CategoryGrid.astro`: grilla (1 columna → 2 → 3) con las 6 categorías de `data.ts`, `<Image>` con `alt` = `imageAlt`, nombre y enlace a `url('/categoria/<slug>/')`, toque ≥ 44 px, sin depender de hover
- [ ] T029 [P] [US1] Crear `src/components/HowToBuy.astro`: renderiza los 3 pasos de `site.howToBuy` numerados (lista ordenada)
- [ ] T030 [P] [US1] Crear `src/components/WhyLenzuoli.astro`: renderiza `site.whyLenzuoli` (artesanal, detalles exclusivos, calidad) con separadores dorados finos
- [ ] T031 [P] [US1] Crear `src/components/StoryPreview.astro`: muestra `site.brand.storyPreview` y enlace a `/nosotros/`; si es `null`, usa `site.brand.institutionalText` (nunca relleno)
- [ ] T032 [US1] Crear `src/pages/index.astro`: `Layout` con título/descripción propios, secciones en el orden Hero → CategoryGrid → HowToBuy → WhyLenzuoli → StoryPreview → CTA con `WhatsAppLink` (se omite el CTA si no hay número) y JSON-LD `Organization` desde `src/lib/seo.ts` (depende de T027–T031)
- [ ] T033 [US1] Ajustar estilos mobile first de Inicio (espaciado generoso, fotografía grande, sin overflow horizontal a 360 px) en los bloques `<style>` de `src/pages/index.astro` y de `src/components/{Hero,CategoryGrid,HowToBuy,WhyLenzuoli,StoryPreview}.astro`

**Checkpoint**: US1 funcional y probable por sí sola (MVP navegable).

---

## Phase 4: User Story 2 - Explorar el catálogo, filtrar por ambiente y elegir variantes (Priority: P1)

**Goal**: Catálogo filtrable, páginas de categoría (Huellitas con presentación cálida) y fichas con galería, specs, selector de tamaño/color y aviso artesanal.

**Independent Test**: En `npm run dev` (productos `draft` visibles): filtrar en `/catalogo/`, abrir una ficha, cambiar de foto, elegir tamaño y color y ver la selección reflejada; el aviso artesanal íntegro está presente (escenarios 2 y 3 del quickstart).

### Implementation for User Story 2

- [ ] T034 [P] [US2] Crear `src/components/ProductCard.astro`: foto (`<Image>` con `alt` de la primera imagen), nombre, enlace a `url('/producto/<slug>/')` y atributo `data-categorias="<slug1> <slug2>"`
- [ ] T035 [P] [US2] Crear `src/components/ProductGrid.astro`: grilla de `ProductCard`s; si no hay productos muestra mensaje amable (con `WhatsAppLink` solo si hay número) en lugar de página vacía
- [ ] T036 [P] [US2] Crear `src/components/CatalogFilter.astro` (enlaces `<a href="?categoria=<slug>">` + «Todos» con `aria-current`/`aria-pressed`) y `src/scripts/catalog-filter.ts` (lee `?categoria=`, oculta/muestra tarjetas con `hidden` según `data-categorias`, actualiza estado accesible; sin JS se ve todo)
- [ ] T037 [US2] Crear `src/pages/catalogo.astro`: título/descripción propios, `CatalogFilter` + `ProductGrid` con cada producto una sola vez, mensaje «Estamos preparando el catálogo» si no hay productos (depende de T034–T036)
- [ ] T038 [US2] Crear `src/pages/categoria/[slug].astro` con `getStaticPaths()` desde `categories.json`: descripción + productos de la categoría; `theme: "warm"` (Huellitas) aplica una clase de presentación propia más cálida usando solo variables de paleta: fondo `color-mix(in srgb, var(--dorado) 8%, var(--beige))`, título serif un escalón mayor, imagen hero a ancho completo, separador con ícono de huella en SVG con `currentColor` y copy más cercano; criterio de aceptación: se distingue de las otras categorías a simple vista; categoría vacía → descripción y mensaje amable (depende de T035)
- [ ] T039 [P] [US2] Crear `src/components/ProductGallery.astro` + `src/scripts/product-gallery.ts`: foto principal (`loading="eager"`, `fetchpriority="high"`) y miniaturas como `<button>` accesibles (≥ 44 px) que cambian la foto activa; con una sola foto no se renderiza galería múltiple; foto que no carga muestra su `alt`
- [ ] T040 [P] [US2] Crear `src/components/VariantSelector.astro` + `src/scripts/variant-selector.ts`: dos `<fieldset>` independientes (tamaño y color) con `<input type="radio">` estilizados (≥ 44 px, foco visible, colores como texto, sin muestras de color); una sola opción → preseleccionada y mostrada como dato; la selección actual se refleja en un resumen `aria-live="polite"` («Tamaño: … · Color: …»)
- [ ] T041 [P] [US2] Crear `src/components/ArtisanNotice.astro`: ÚNICO render de `site.legal.artisanNotice` (texto íntegro, sin override por producto)
- [ ] T042 [P] [US2] Crear `src/components/Viewer3DSlot.astro`: renderiza `<div id="visor-3d" data-product="<slug>" hidden>` solo si `product.model3d` existe, con comentario del contrato futuro (carga diferida con `IntersectionObserver` o `import()` bajo demanda); **no** importa ninguna librería 3D
- [ ] T043 [P] [US2] Crear `src/components/ProductJsonLd.astro`: JSON-LD `Product` (`name`, `description`, `image` absolutas, `brand`, `material`, `url`; **sin `offers` ni precio**) usando `absoluteUrl()`
- [ ] T044 [US2] Crear `src/pages/producto/[slug].astro` con `getStaticPaths()` desde `products.json` (sin `draft` en producción): `ProductGallery`, descripción, material, `specs` opcionales (se omiten si faltan), `VariantSelector`, espacio reservado para el botón «Agregar al pedido» (se integra en T055), `ArtisanNotice`, `Viewer3DSlot`, `ProductJsonLd`, SEO propio con `seoTitle`/`seoDescription` o derivados (depende de T039–T043)

**Checkpoint**: US1 y US2 funcionan de forma independiente.

---

## Phase 5: User Story 3 - Armar un pedido y enviarlo por WhatsApp sin registrarse (Priority: P1)

**Goal**: Agregar productos con variante y cantidad, revisar/ajustar en `/pedido/`, conservar el pedido en el dispositivo y enviar por WhatsApp un mensaje exacto sin precios ni datos personales.

**Independent Test**: Agregar 2 productos con variantes, abrir `/pedido/`, cambiar una cantidad, quitar uno y enviar: se abre `wa.me` con un mensaje que refleja el pedido final; recargar conserva el pedido; pedido vacío muestra mensaje y deshabilita el envío (escenarios 4, 5 y 6 del quickstart).

### Tests for User Story 3

- [ ] T045 [P] [US3] Crear `tests/unit/whatsapp.test.ts` (contrato [whatsapp-and-order.md](./contracts/whatsapp-and-order.md)): 1 línea → mensaje y URL exactos; tildes, ñ, `&`, `#` y emojis se codifican/decodifican sin pérdida; 30 líneas → mensaje completo y `tooLong` coherente (> 6000 caracteres codificados); número con `+`, espacios o guiones se normaliza; número inválido o `lines` vacío lanza error; el mensaje no contiene precios; todos los casos usan el número ficticio `5491100000000`
- [ ] T046 [P] [US3] Crear `tests/unit/cart.test.ts`: misma `key` (`productSlug|size|color`) suma cantidad (tope 99); variante distinta = línea separada; cantidad inválida (0, negativa, vacía, NaN) → 1; `remove` y `clear`; datos corruptos o `version` distinta en storage → pedido vacío; `localStorage` que lanza error → funciona en memoria; `subscribe` se notifica tras cada mutación; usar `vi.stubGlobal` para `window` (`EventTarget` + `CustomEvent`) y un `localStorage` en memoria que pueda configurarse para lanzar error (el entorno de Vitest es `node`, sin jsdom)
### Implementation for User Story 3

- [ ] T047 [US3] Extender `src/lib/whatsapp.ts` con `buildWhatsAppUrl({ number, greeting, closing, lines })` → `{ url, message, tooLong }` con el formato exacto del contrato (`{greeting}`, línea en blanco, `N. {name} — Tamaño: {size} — Color: {color} — Cantidad: {quantity}`, línea en blanco, `{closing}`; `url = "https://wa.me/" + number + "?text=" + encodeURIComponent(message)`), puro y sin DOM (depende de T015)
- [ ] T048 [US3] Crear `src/scripts/cart.ts`: store en memoria + `localStorage` clave `lenzuoli:pedido:v1` con el esquema `{version:1, lines:[{key, productSlug, name, size, color, quantity}], updatedAt}`; API `getOrder()`, `add(item)`, `setQuantity(key, n)`, `remove(key)`, `clear()`, `count()`, `subscribe(fn)`; `quantity` entero 1..99 con valores inválidos → 1; `try/catch` en todo acceso a storage con fallback a memoria; emite `CustomEvent('pedido:cambio', {detail:{count}})` en `window` y escucha `storage` para sincronizar pestañas (acceder vía `globalThis` con guardas `typeof window !== 'undefined'`) (depende de T046 para verificarlo)
- [ ] T049 [P] [US3] Crear `src/components/AddToOrder.astro` + `src/scripts/add-to-order.ts`: botón «Agregar al pedido» que toma la selección de `VariantSelector`; si falta tamaño o color (con más de una opción) muestra error en `aria-live` en vez de bloquear en silencio; al agregar llama a `cart.add` y muestra confirmación visible (toast `aria-live="polite"`) con enlace «Ver pedido» a `url('/pedido/')`
- [ ] T050 [P] [US3] Crear `src/scripts/order-ui.ts` (parte global): suscribe a `cart` y actualiza `[data-pedido-count]` del `Header` (texto accesible, p. ej. «Pedido (2)»); se carga desde `src/layouts/Layout.astro` (editar ese archivo para incluir el script)
- [ ] T051 [US3] Crear `src/pages/pedido.astro`: embebe un índice mínimo del catálogo (`slug → {name, sizes, colors}`) como JSON para validar líneas, contenedor del panel y `<template>`s para líneas; estado vacío con mensaje y enlace a `url('/catalogo/')`; si no hay `whatsapp.number`, muestra «Estamos preparando el canal de pedidos» sin botón de envío falso
- [ ] T052 [US3] Completar `src/scripts/order-ui.ts` (parte de `/pedido/`): renderizar cada línea con producto, variante y cantidad; controles de cantidad (entrada numérica o +/− con toque ≥ 44 px) que corrigen a mínimo 1; botón «Quitar» con confirmación; marcar «ya no disponible» (y excluir del mensaje, con aviso) las líneas cuyo producto/tamaño/color no existan en el índice; botón/enlace de envío generado con `buildWhatsAppUrl` (`target="_blank" rel="noopener"`), deshabilitado si el pedido está vacío; aviso si `tooLong` (depende de T047, T048, T051)
- [ ] T053 [US3] Estilos de pedido, toast y contador en los bloques `<style>` de `src/components/AddToOrder.astro`, `src/pages/pedido.astro` y `src/components/Header.astro` (mobile first, sin hover obligatorio, `prefers-reduced-motion` respetado)
- [ ] T054 [US3] Integrar `AddToOrder` en `src/pages/producto/[slug].astro` en el espacio reservado en T044 (depende de T044, T049)
- [ ] T075 [US3] Documentar en `specs/001-lenzuoli-web-site/quickstart.md` y `README.md` cómo probar US3 en local: cargar `whatsapp.number: "5491100000000"` (número ficticio) en `src/data/site.json` **sin commitear** (el deploy estricto lo rechaza si queda) y volver a `null` para el escenario 8; usar `npm run build:drafts` para tener fichas

**Checkpoint**: Las tres historias P1 funcionan; el flujo Inicio → ficha → pedido → WhatsApp está completo.

---

## Phase 6: User Story 4 - Mantener el catálogo editando un único archivo de datos (Priority: P2)

**Goal**: Agregar, editar o quitar productos modificando solo `src/data/products.json` (y sus imágenes), con errores claros si el dato es inválido.

**Independent Test**: Agregar un producto de ejemplo al JSON con sus fotos y verificar que aparece en catálogo, categoría y ficha sin tocar páginas; quitar una imagen del disco hace fallar `npm run validate` con mensaje claro (escenario 7 del quickstart).

### Implementation for User Story 4

- [ ] T055 [US4] Crear `scripts/validate-data.ts` (ejecutable con `node`, imports con extensión `.ts`): valida los 3 JSON con `src/lib/schemas.ts`, slugs únicos, referencias de categorías, **existencia en disco** de cada `src` bajo `src/assets/images/`, y con `--strict` exige `whatsapp.number` válido (`^\d{8,15}$`); imprime errores legibles (archivo, slug, campo) y sale con código 1 si hay alguno
- [ ] T056 [P] [US4] Ampliar `tests/unit/data.test.ts` con casos de datos opcionales: producto sin segunda foto, sin `specs`, sin variantes múltiples (un solo tamaño/color) y con `model3d` presente; `draft: true` queda fuera de la lista en modo producción y entra con `MODE === 'drafts'` (usar `vi.stubEnv('MODE', ...)`)
- [ ] T057 [P] [US4] Escribir en `README.md` la sección «Cómo agregar, editar o quitar un producto»: esquema de producto documentado campo por campo (copiado de [data-model.md](./data-model.md)), cómo preparar las fotos (≤ 2400 px, no subir originales pesadas, carpeta `src/assets/images/productos/`), cómo marcar `draft`, cómo correr `npm run validate` y resultado esperado (SC-005)
- [ ] T058 [US4] Verificar el flujo: agregar un producto de prueba en `src/data/products.json`, correr `npm run validate` y `npm run build`, confirmar que aparece en `dist/catalogo/`, `dist/categoria/<slug>/` y `dist/producto/<slug>/`; luego revertir el producto de prueba

**Checkpoint**: Mantenimiento por datos verificado.

---

## Phase 7: User Story 5 - Conocer la marca y resolver dudas (Priority: P3)

**Goal**: Páginas Nosotros, Preguntas frecuentes, Envíos, Contacto y 404, con contenido pendiente oculto o reemplazado por invitación a WhatsApp.

**Independent Test**: Navegar a cada página desde el menú: existen, muestran su contenido (o se omite lo pendiente sin relleno) y ofrecen camino a WhatsApp si hay número (escenario 8 del quickstart).

### Implementation for User Story 5

- [ ] T059 [P] [US5] Crear `src/pages/nosotros.astro`: historia (`site.brand.story`, si es `null` se omite esa sección) y texto institucional exacto de `site.brand.institutionalText`, con CTA `WhatsAppLink`
- [ ] T060 [P] [US5] Crear `src/components/FaqList.astro` y `src/pages/preguntas-frecuentes.astro`: usa `<details>/<summary>` accesibles; cubre cómo se compra, tiempos de fabricación, envíos, medios de pago y cambios; entradas con `a: null` muestran «Consultanos por WhatsApp» (o se omiten si no hay número), sin texto de relleno; las entradas con `source: "artisanNotice"` renderizan `site.legal.artisanNotice` (vía `ArtisanNotice.astro`) en lugar de texto propio
- [ ] T061 [P] [US5] Crear `src/pages/envios.astro`: cobertura (`site.shipping.coverage`), explicación de que el envío se coordina por WhatsApp (`costsNote`), `zones` solo si no es `null`, sin valores de costo inventados
- [ ] T062 [P] [US5] Crear `src/pages/contacto.astro`: WhatsApp como canal principal (`WhatsAppLink` destacado), email e Instagram solo si no son `null`; si no hay ningún canal disponible, mensaje claro sin enlaces rotos
- [ ] T063 [P] [US5] Crear `src/pages/404.astro`: mensaje claro en voseo con enlace al Catálogo (cubre producto o categoría inexistente)
- [ ] T064 [US5] Revisión editorial de todos los textos visibles (`src/data/*.json`, `src/pages/*.astro`, `src/components/*.astro`): voseo, tono cálido y cercano, sin texto de relleno ni precios (FR-009, FR-018); la presencia de los enlaces de navegación en todas las páginas (FR-002) la verifica T065(k)

**Checkpoint**: Todas las historias completas.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Calidad, publicación y documentación final.

- [ ] T065 [P] Crear `scripts/verify-dist.mjs`: sobre `dist/` comprueba (a) texto artesanal íntegro en cada `producto/*/index.html` (SC-003), (b) todo `<img>` con `alt` (SC-008), (c) `<title>` y `<meta name="description">` únicos por página, (d) JSON-LD `Product` válido y sin `offers`, (e) sin `$` seguido de dígitos ni `"price"`/`"offers"` en el HTML ni en el JSON-LD (FR-018; la palabra «precio» en texto de copy está permitida), (f) ningún literal de color (`#hex`, `rgb(`, `hsl(`) en CSS/HTML fuera de `src/styles/tokens.css` (SC-009), (g) ningún `<script src>` a dominios de terceros, (h) ninguna referencia a librerías 3D, (i) `og:title`, `og:description`, `og:image` y `canonical` por página (FR-024), (j) existe `dist/sitemap-index.xml` y excluye `/pedido/` y `404`, (k) todas las páginas incluyen enlaces a Inicio, Catálogo, Nosotros, Preguntas frecuentes, Envíos, Contacto y Pedido (FR-002); con el flag `--require-products` falla si `dist/producto/` está vacío (se usa tras `build:drafts`)
- [ ] T066 [P] Crear `.github/workflows/ci.yml` (en `pull_request`): `actions/checkout`, `actions/setup-node` (Node 22, caché npm), `npm ci`, `npm run validate`, `npm run check`, `npm test`, `npm run build`, `npm run verify`
- [ ] T067 [P] Crear `.github/workflows/deploy.yml` (en `push` a `main` y `workflow_dispatch`): permisos `contents: read`, `pages: write`, `id-token: write`; `concurrency: pages`; pasos `npm ci` → `npm run validate:strict` → `npm test` → `npm run build` → `npm run verify` → `actions/upload-pages-artifact` (`path: dist`) → job `deploy` con `actions/deploy-pages`
- [ ] T068 Completar `README.md`: qué es el proyecto, requisitos, cómo correr (`npm install`, `npm run dev`), comandos de verificación, estructura de carpetas, cómo modificar textos (`site.json`), cómo cargar el número de WhatsApp, cómo publicar en GitHub Pages (Settings → Pages → Source = GitHub Actions) y paleta/tokens (Principio X)
- [ ] T069 Ejecutar `npm run validate`, `npm run check`, `npm test`, `npm run build` y `npm run verify`; luego `npm run build:drafts` y `node scripts/verify-dist.mjs --require-products` para verificar también las fichas de ejemplo; corregir todo lo que falle
- [ ] T070 Revisar a 360 px y en escritorio todas las páginas (`npm run build:drafts` + `npm run preview`): sin scroll horizontal, áreas de toque ≥ 44 px, menú móvil funcional (SC-006, escenario 1); a 360×640 las 6 categorías se alcanzan en ≤ 2 desplazamientos (SC-001) y un recorrido cronometrado de Inicio a pedido listo para enviar toma < 2 min y ≤ 6 pasos (SC-002)
- [ ] T071 Revisar accesibilidad: recorrido completo solo con teclado (foco visible, menú, galería, selector, pedido), contraste AA, y comportamiento con `prefers-reduced-motion` (SC-008, escenario 9)
- [ ] T072 Con `npm run build:drafts` y `npm run preview`, correr Lighthouse móvil sobre `/`, `/catalogo/`, una categoría, una ficha y `/pedido/` y lograr > 90 en rendimiento, accesibilidad, buenas prácticas y SEO; si algo no llega, optimizar `sizes`, preloads de fuentes o peso de imágenes (SC-007, escenario 10)
- [ ] T073 Con `npm run build:drafts`, verificar que la ficha no carga ninguna librería 3D ni muestra contenedor visible, y recorrer los 11 escenarios de [quickstart.md](./quickstart.md) (escenarios 8 y 11 incluidos)
- [ ] T074 Pre-publicación (bloqueante, requiere datos del negocio): cargar `whatsapp.number` real en `src/data/site.json`, reemplazar productos `draft` por reales (con fotos optimizadas) y el lockup del logo por `public/images/logo.svg` si está disponible; confirmar que `npm run validate:strict` pasa
- [ ] T076 Registrar en la descripción del PR la excepción de la regla XI (paleta) para `public/images/favicon.svg` y `scripts/make-placeholders.mjs`: son assets/herramientas standalone que usan únicamente los 3 valores de la paleta
- [ ] T077 Alinear `plan.md`, `research.md`, `data-model.md` y `quickstart.md` con los cambios de este análisis (`validate-data.ts`, `build:drafts`, `faq[].source`, restricción `|`, nuevos archivos de `src/scripts`, notas de Constitution Check X y XI)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias.
- **Foundational (Phase 2)**: depende de Setup; BLOQUEA todas las historias.
- **US1, US2, US3 (P1)**: dependen solo de Foundational. Pueden ir en paralelo; el orden recomendado es US1 → US2 → US3.
- **US4 (P2)**: depende de Foundational (usa `schemas.ts` y datos); T058 necesita que existan catálogo, categorías y fichas (US2).
- **US5 (P3)**: depende de Foundational; independiente de las demás.
- **Polish (Phase 8)**: depende de las historias deseadas; T065–T067 pueden prepararse antes.

### User Story Dependencies

- **US1**: sin dependencias de otras historias.
- **US2**: sin dependencias de otras historias (el botón «Agregar al pedido» se integra en T054).
- **US3**: lógica (`cart`, `whatsapp`, `/pedido/`) independiente; T054 integra con la ficha de US2 (requiere T044).
- **US4**: T055–T057 independientes; T058 requiere US2.
- **US5**: independiente.

### Within Each Story

- Tests (T045, T046) se escriben primero y deben fallar antes de T047/T048.
- Lógica pura (`lib`) → scripts de cliente → componentes → páginas → integración.

### Parallel Opportunities

- Setup: T002–T006 en paralelo tras T001.
- Foundational: T007–T009 (CSS), T012–T018 (utilidades y datos) y T022, T023, T025 en paralelo; T010 → T016/T017/T019 → T011 → T020 en secuencia.
- US1: T027–T031 en paralelo.
- US2: T034–T036 y T039–T043 en paralelo.
- US3: T045, T046, T049, T050 en paralelo.
- US5: T059–T063 en paralelo.
- Polish: T065–T067 en paralelo.

---

## Parallel Example: User Story 1

```text
# Componentes de Inicio, todos en archivos distintos:
Task: "Crear src/components/Hero.astro"            (T027)
Task: "Crear src/components/CategoryGrid.astro"    (T028)
Task: "Crear src/components/HowToBuy.astro"        (T029)
Task: "Crear src/components/WhyLenzuoli.astro"     (T030)
Task: "Crear src/components/StoryPreview.astro"    (T031)
```

## Parallel Example: User Story 3

```text
Task: "tests/unit/whatsapp.test.ts"        (T045)
Task: "tests/unit/cart.test.ts"            (T046)
Task: "src/components/AddToOrder.astro"    (T049)
Task: "src/scripts/order-ui.ts (global)"   (T050)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1: Setup → 2. Phase 2: Foundational → 3. Phase 3: US1.
4. **STOP y VALIDAR**: escenario 1 del quickstart en 360 px.

### Incremental Delivery

1. Setup + Foundational → base lista.
2. US1 → validar (sitio navegable con marca y categorías).
3. US2 → validar catálogo y fichas.
4. US3 → validar pedido y WhatsApp: **primer incremento realmente vendible** (US1+US2+US3 = MVP comercial; requiere número de WhatsApp y productos reales para publicar).
5. US4 → mantenimiento por datos; US5 → páginas institucionales.
6. Polish → CI/CD, Lighthouse y publicación (T074 bloquea el deploy hasta tener datos reales).

### Notes

- [P] = archivos distintos y sin dependencias pendientes.
- Hacer commit tras cada tarea o grupo lógico; cambios de datos (JSON) y de código por separado cuando sea posible.
- No hay precios en ningún dato, página ni mensaje (FR-018).
- Antes de integrar, verificar en ancho de celular y en escritorio (constitución, Flujo de Desarrollo).
