# Implementation Plan: Sitio web de Lenzuoli

**Branch**: `001-lenzuoli-web-site` | **Date**: 2026-11-30 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-lenzuoli-web-site/spec.md`

## Summary

Sitio 100% estático, multipágina, mobile first, que presenta la marca, muestra el catálogo por categorías y arma un pedido que se envía por WhatsApp. Enfoque técnico: **Astro** (salida estática) con HTML/CSS moderno y TypeScript vanilla; datos en `src/data/{products,categories,site}.json` validados en build; páginas `/catalogo`, `/categoria/[slug]`, `/producto/[slug]` generadas con `getStaticPaths`; pedido en el cliente (módulo TS + `localStorage`) que genera un enlace `wa.me` con el mensaje codificado; imágenes optimizadas con `astro:assets`; fuentes autoalojadas; tokens CSS de paleta fija; despliegue en GitHub Pages con GitHub Actions desde `main`. La ficha reserva un contenedor opcional para un futuro visor 3D sin cargar ninguna librería 3D.

## Technical Context

**Language/Version**: TypeScript 5.x (scripts del cliente y utilidades), HTML5, CSS moderno; Node.js 22 LTS para build.

**Primary Dependencies**: `astro` (5.x), `@astrojs/sitemap`, `sharp` (procesamiento de imágenes de Astro), `@fontsource-variable/cormorant-garamond` + `@fontsource-variable/inter` (fuentes autoalojadas). Dev: `typescript`, `@astrojs/check`, `vitest`. Sin Tailwind, sin framework de UI, sin librería 3D, sin scripts de terceros.

**Storage**: Archivos JSON versionados (`src/data/`); estado del pedido en `localStorage` del navegador (clave `lenzuoli:pedido:v1`). Sin servidor ni base de datos.

**Testing**: Vitest (pedido, mensaje de WhatsApp, validación de datos); `astro check`; `scripts/verify-dist.mjs` sobre `dist/` (aviso artesanal, alt, SEO, sin precios, paleta); Lighthouse móvil manual previo a publicar; guion manual en [quickstart.md](./quickstart.md).

**Target Platform**: Navegadores modernos (últimas 2 versiones de Chrome/Safari/Firefox/Edge, iOS Safari 16+, Android Chrome); hospedado en GitHub Pages (`https://felipe101111.github.io/Lenzuoli-web/`, `base: /Lenzuoli-web`).

**Project Type**: Sitio web estático multipágina (frontend only).

**Performance Goals**: Lighthouse > 90 en rendimiento, accesibilidad, buenas prácticas y SEO (móvil) en páginas principales; contenido visible < 3 s en 4G típico (SC-006); JS de cliente total < 15 KB gzip; CLS ≈ 0 (imágenes con dimensiones).

**Constraints**: Paleta fija (3 colores) como variables CSS en un único archivo; sin precios; sin datos personales en el mensaje; WCAG AA; `prefers-reduced-motion`; usable a 360 px sin scroll horizontal; sin hover como requisito; textos en español rioplatense; textos legales en un único lugar.

**Scale/Scope**: 6 categorías, decenas de productos (≈ 10–60), ≈ 10 plantillas/páginas fijas + N fichas; un único idioma; una persona mantiene el contenido editando JSON.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Evaluación | Estado |
|---|---|---|
| I. Solo frontend | Astro `output: 'static'`; sin servidor, DB ni login; datos en JSON | ✅ |
| II. Venta por consulta | Pedido → `wa.me`; ninguna página depende de precio; no hay pagos | ✅ |
| III. Identidad visual | Tokens beige/negro/dorado; serif títulos + sans texto; fotos grandes; ref. tallerkappa | ✅ |
| IV. Mobile first | CSS escrito desde 360 px hacia arriba; toque ≥ 44 px; sin hover obligatorio | ✅ |
| V. Rendimiento y accesibilidad | AVIF/WebP + lazy salvo hero/primera foto; AA; teclado; alt obligatorio; reduced motion; Lighthouse > 90 | ✅ |
| VI. Preparado para crecer | Slot `#visor-3d` opcional; sin lib 3D; carga diferida documentada | ✅ |
| VII. Español rioplatense / textos únicos | `site.json` fuente única; `ArtisanNotice` único render | ✅ |
| VIII. Datos desacoplados | JSON + `getStaticPaths` + validación Zod; agregar producto sin tocar páginas | ✅ |
| IX. SEO básico | Title/description/OG por página, JSON-LD Product, `@astrojs/sitemap` | ✅ |
| X. Simplicidad | 4 dependencias de runtime/build; sin frameworks de UI; README documentado | ✅ (Astro justificado: único build "mínimo" con optimización de imágenes + rutas desde datos; TypeScript es solo de desarrollo, sin costo en runtime y sin framework adicional) |
| XI. Paleta fija | Variables solo en `tokens.css`; tonos con `color-mix()`/`opacity`; verificación por grep en `verify-dist` | ✅ (el principio aplica a CSS, HTML y JS del sitio; los assets standalone como `favicon.svg` y los placeholders usan solo los 3 valores de la paleta, y se registra en el PR) |
| Restricciones técnicas | Mensaje generado en cliente sin servicios; originales pesadas fuera del repo; sin cookies/terceros | ✅ |

**Resultado**: sin violaciones; no se requiere Complejidad Tracking. Desviación menor documentada (no es violación): las imágenes fuente viven en `src/assets/images/` y no en `public/images/` porque `astro:assets` no optimiza `public/` (ver R5).

**Post-diseño (re-evaluación tras Fase 1)**: se mantiene ✅. `data-model.md` prohíbe precios (`.strict()`), el contrato de WhatsApp excluye datos personales, `Viewer3DSlot` no carga JS 3D y los colores de variantes se muestran como texto para no salir de la paleta.

## Project Structure

### Documentation (this feature)

```text
specs/001-lenzuoli-web-site/
├── plan.md              # Este archivo
├── research.md          # Fase 0
├── data-model.md        # Fase 1
├── quickstart.md        # Fase 1
├── contracts/
│   ├── products.schema.json
│   ├── whatsapp-and-order.md
│   └── routes-and-ui.md
└── tasks.md             # Fase 2 (/speckit-tasks; NO lo crea /speckit-plan)
```

### Source Code (repository root)

```text
astro.config.mjs               # site, base, trailingSlash, sitemap
package.json  tsconfig.json  vitest.config.ts
README.md                      # cómo correr, modificar, publicar y agregar productos (Principio X)
.github/workflows/
├── ci.yml                     # PR: validate, check, test, build, verify
└── deploy.yml                 # main: validate:strict, test, build, verify, Pages
public/
├── images/                    # solo sin procesar: logo.svg, favicon, og-default.jpg
└── robots.txt
scripts/
├── validate-data.ts           # esquema + referencias + imágenes (+ --strict); corre con node ≥ 22.18
├── make-placeholders.mjs      # genera fotos placeholder de ejemplo
└── verify-dist.mjs            # chequeos sobre dist/
src/
├── assets/images/             # fotos optimizadas (categorías y productos) procesadas por astro:assets
├── data/
│   ├── products.json
│   ├── categories.json
│   └── site.json
├── layouts/
│   └── Layout.astro           # head SEO/OG, skip-link, header/footer
├── components/
│   ├── Header.astro  Footer.astro  Logo.astro
│   ├── Hero.astro  CategoryGrid.astro  HowToBuy.astro  WhyLenzuoli.astro  StoryPreview.astro
│   ├── ProductCard.astro  ProductGrid.astro  CatalogFilter.astro
│   ├── ProductGallery.astro  VariantSelector.astro  AddToOrder.astro
│   ├── ArtisanNotice.astro  Viewer3DSlot.astro  WhatsAppLink.astro
│   └── FaqList.astro  ProductJsonLd.astro
├── pages/
│   ├── index.astro  catalogo.astro  nosotros.astro  preguntas-frecuentes.astro
│   ├── envios.astro  contacto.astro  pedido.astro  404.astro
│   ├── categoria/[slug].astro
│   └── producto/[slug].astro
├── scripts/
│   ├── cart.ts                # store del pedido + localStorage + eventos
│   ├── order-ui.ts            # contador del header (global)
│   ├── order-page.ts          # render de /pedido, envío por WhatsApp
│   ├── catalog-filter.ts      # filtro por ?categoria=
│   ├── product-gallery.ts  variant-selector.ts  add-to-order.ts
│   └── menu.ts                # menú móvil
├── lib/
│   ├── data.ts                # carga + validación Zod de los JSON
│   ├── images.ts              # import.meta.glob → ImageMetadata
│   ├── whatsapp.ts            # buildWhatsAppUrl (puro)
│   ├── paths.ts               # url() con base
│   └── seo.ts                 # metadatos y JSON-LD
├── styles/
│   ├── tokens.css             # ÚNICO lugar con colores, escala tipográfica y espaciados
│   ├── fonts.css              # @font-face autoalojados (solo latin y latin-ext)
│   ├── base.css  layout.css  utilities.css
└── env.d.ts
tests/
└── unit/                      # cart.test.ts, whatsapp.test.ts, data.test.ts
```

**Structure Decision**: proyecto único Astro estático (sin backend ni segundo proyecto), siguiendo la estructura propuesta (`src/pages, components, layouts, data, styles`) con tres añadidos justificados: `src/lib` (lógica pura testeable), `src/scripts` (módulos de cliente) y `src/assets/images` (porque la optimización de imágenes de Astro requiere importar desde `src/`; `public/images` queda para recursos sin procesar).

## Mapa de requisitos → diseño

| Requisito | Dónde se resuelve |
|---|---|
| FR-001/002 | `pages/*`, `Header` con contador (`order-ui.ts`) |
| FR-003 | `index.astro` + `Hero`, `CategoryGrid`, `HowToBuy`, `WhyLenzuoli`, `StoryPreview`, CTA |
| FR-004 | `catalogo.astro` + `catalog-filter.ts` (R12) |
| FR-005 | `categoria/[slug].astro`, `theme: warm` para Huellitas |
| FR-006/007 | `producto/[slug].astro`, `ArtisanNotice` (R9, R10, R11) |
| FR-008 | `nosotros`, `preguntas-frecuentes`, `envios`, `contacto` leyendo `site.json` |
| FR-010–014 | `cart.ts`, `order-ui.ts`, `order-page.ts`, `whatsapp.ts` (R6, R7) |
| FR-015 | `site.json` + `validate:strict` en deploy (R8) |
| FR-016/017/018 | `src/lib/data.ts` con esquema `.strict()` sin precios (R3b) |
| FR-019/020 | `envios`, `preguntas-frecuentes`; contenido pendiente → invitación a WhatsApp |
| FR-021 | `tokens.css`, `Logo.astro` (R3, R17) |
| FR-022/023 | CSS mobile first, R16 |
| FR-024 | `Layout` + `seo.ts` + `@astrojs/sitemap` (R13) |
| FR-025 | `Viewer3DSlot` (R10) |
| SC-003/007/008/009 | `verify-dist.mjs` + Lighthouse (R15) |

## Riesgos y dependencias externas

- **Logo vectorial** y **fotos reales** aún no disponibles → lockup tipográfico provisional (R17) y productos `draft` de ejemplo (R18); no se publican.
- **Número de WhatsApp** es bloqueante de publicación (R8) → el deploy estricto lo hace cumplir.
- **JSON-LD sin precio** genera advertencia (no error) en el Rich Results Test (R13).
- **Base path de GitHub Pages**: todo enlace interno debe pasar por `url()`; si se agrega dominio propio, ajustar `site`/`base` (R13).
- **Lighthouse > 90** depende del peso de las fotos; mitigado con AVIF/WebP, `sizes` correcto y límite de 2400 px en las fuentes.
- **Fuentes**: se precargan solo 2 archivos woff2 para no perjudicar LCP.

## Complexity Tracking

Sin violaciones a la constitución; no aplica.
