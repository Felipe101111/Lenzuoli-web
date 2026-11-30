# Lenzuoli-web

Sitio web estático de **Lenzuoli** (*Luxury Bedding Collection*): textiles táctiles hechos a mano. Presenta la marca, muestra el catálogo por categorías y arma un pedido que se envía por WhatsApp. No hay servidor, base de datos, login ni pagos.

Hecho con [Astro](https://astro.build) (salida estática), HTML/CSS moderno y TypeScript vanilla. Se publica en GitHub Pages: <https://felipe101111.github.io/Lenzuoli-web/>.

## Requisitos

- **Node.js ≥ 22.18** (los scripts `.ts` de `scripts/` corren directamente con `node`) y npm.

## Cómo correrlo

```powershell
npm install
npm run dev        # http://localhost:4321/Lenzuoli-web/
```

En `dev` se ven también los productos con `"draft": true`.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run validate` | Valida `src/data/*.json` (esquema, slugs, referencias, imágenes en disco) |
| `npm run validate:strict` | Igual, y exige un `whatsapp.number` válido (lo corre el deploy) |
| `npm run check` | `astro check` (tipos) |
| `npm test` | Vitest: pedido, mensaje de WhatsApp y datos |
| `npm run build` | Genera `dist/` (sin productos `draft`) |
| `npm run build:drafts` | Genera `dist/` incluyendo productos `draft` (solo para verificar fichas; nunca se usa en el deploy) |
| `npm run verify` | Verifica `dist/`: aviso artesanal, `alt`, SEO/OG, sitemap, sin precios, paleta, sin terceros ni 3D |
| `npm run preview` | Sirve `dist/` para probar a mano o con Lighthouse (usar tras `build:drafts`) |

Para verificar también las fichas de ejemplo: `npm run build:drafts` y luego `node scripts/verify-dist.mjs --require-products`.

## Estructura

```text
astro.config.mjs        site, base (/Lenzuoli-web), trailingSlash, sitemap
public/                 robots.txt, favicon, imagen OG por defecto (recursos sin procesar)
scripts/                validate-data.ts, verify-dist.mjs, make-placeholders.mjs
src/
  assets/images/        fotos (categorías y productos), optimizadas por astro:assets
  data/                 products.json, categories.json, site.json  ← el contenido
  layouts/ components/  Layout (SEO, header, footer) y componentes
  pages/                inicio, catálogo, categoría/[slug], producto/[slug], nosotros, FAQ, envíos, contacto, pedido, 404
  scripts/              módulos del cliente (pedido, filtro, galería, selector, menú)
  lib/                  datos validados, esquemas Zod, WhatsApp, rutas, SEO, imágenes
  styles/               tokens.css (único lugar con colores), base, layout, utilities, fonts
tests/unit/             pruebas de pedido, WhatsApp y datos
specs/001-lenzuoli-web-site/   especificación, plan, tareas y contratos
```

## Cómo modificar textos

Todos los textos de marca y de contenido viven en `src/data/site.json`: texto institucional, «Cómo se compra», «Por qué Lenzuoli», envíos, preguntas frecuentes, contacto y el aviso artesanal (`legal.artisanNotice`, que se muestra siempre en cada ficha desde un único componente).

Regla de contenido pendiente: un campo en `null` se oculta o invita a consultar por WhatsApp; nunca se muestra texto de relleno. El sitio **no muestra precios**: el esquema rechaza cualquier campo de precio.

### Número de WhatsApp

Cargalo en `src/data/site.json` → `whatsapp.number`, solo dígitos con código de país (por ejemplo `5491112345678`). Mientras sea `null`, los enlaces de WhatsApp se ocultan y `/pedido/` muestra «Estamos preparando el canal de pedidos». El deploy **falla** (`validate:strict`) si el número falta.

### Probar el pedido en local

1. Poné un número ficticio en `src/data/site.json`: `"number": "5491100000000"` (**no lo commitees**).
2. `npm run dev`, o `npm run build:drafts` + `npm run preview` para ver las fichas de ejemplo sobre la build estática.
3. Agregá productos desde una ficha, revisá `/pedido/` y enviá: se abre `wa.me` con el mensaje.
4. Volvé el número a `null` para probar el escenario de datos pendientes (en ese estado `validate:strict` falla, como corresponde).

## Cómo agregar, editar o quitar un producto

Alcanza con editar `src/data/products.json` y sumar las fotos en `src/assets/images/productos/`. No hay que tocar ninguna página: el catálogo, la categoría y la ficha se generan solas.

```json
{
  "slug": "sabana-lino-arena",
  "name": "Sábana de lino lavado",
  "categories": ["dormitorio"],
  "description": "Texto de la ficha.",
  "material": "Lino lavado",
  "sizes": ["1 plaza", "2 plazas", "Queen"],
  "colors": ["Arena", "Blanco roto"],
  "images": [
    { "src": "productos/sabana-lino-arena-01.jpg", "alt": "Sábana de lino color arena sobre una cama" }
  ],
  "specs": [{ "label": "Cuidados", "value": "Lavar a mano" }],
  "featured": false,
  "draft": false
}
```

| Campo | Obligatorio | Reglas |
|---|---|---|
| `slug` | sí | único y estable (URL `/producto/<slug>/`); minúsculas, números y guiones |
| `name`, `description`, `material` | sí | texto visible |
| `categories` | sí | al menos una de: `comedor`, `dormitorio`, `cocina`, `bano`, `placard`, `huellitas` |
| `sizes`, `colors` | sí | al menos un valor, sin repetidos y sin el carácter `\|`; cualquier combinación tamaño × color es válida |
| `images` | sí | al menos una; `src` relativo a `src/assets/images/` (debe existir); `alt` obligatorio; la primera es la principal |
| `specs` | no | lista `{label, value}`; si falta, no se muestra |
| `featured` | no | marca el producto como destacado |
| `draft` | no | `true` = solo visible en `dev` y `build:drafts`; fuera del deploy |
| `seoTitle`, `seoDescription` | no | reemplazan los textos de SEO derivados |
| `model3d` | no | **reservado** para un futuro visor 3D; hoy no se usa |

**Fotos**: exportalas ya redimensionadas (lado largo ≤ 2400 px) y no subas originales pesadas al repositorio. Astro genera AVIF/WebP y los tamaños responsivos.

**Quitar un producto**: borrá su entrada del JSON (o marcalo `"draft": true`) y, si ya no se usan, sus fotos.

Después corré `npm run validate`. Resultado esperado: `✔ Datos válidos: …`. Si hay un error (imagen inexistente, slug repetido, categoría inexistente, falta `alt`, etc.) el comando lo indica con el archivo, el producto y el campo, y sale con código 1.

## Cómo publicar en GitHub Pages

1. En GitHub: **Settings → Pages → Source = GitHub Actions**.
2. Cargá el número real de WhatsApp, reemplazá los productos `draft` de ejemplo por productos reales con sus fotos y confirmá con `npm run validate:strict`.
3. `git push` a `main`: el workflow `.github/workflows/deploy.yml` valida (estricto), prueba, construye, verifica y publica. Los pull requests corren `.github/workflows/ci.yml`.

Si se agrega un dominio propio, ajustá `site` y `base` en `astro.config.mjs`.

## Paleta y tokens

Los únicos colores del sitio son **beige** `#F2EFE9`, **negro** `#1A1A1A` y **dorado** `#B08D57`, definidos como variables CSS en `src/styles/tokens.css` (único lugar con colores, escala tipográfica y espaciados). Los tonos intermedios se obtienen con `color-mix()` u `opacity`. El dorado se usa solo para líneas, íconos y detalles, nunca para texto informativo. `npm run verify` falla si aparece un color fuera de la paleta.