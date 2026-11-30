# Contrato: rutas, SEO y UI

## Rutas (todas bajo `base` = `/Lenzuoli-web`)

| Ruta | Origen | Datos | Notas |
|---|---|---|---|
| `/` | `pages/index.astro` | categories, site | hero, 6 categorías, Cómo se compra, Por qué Lenzuoli, vista previa historia, CTA WhatsApp |
| `/catalogo/` | `pages/catalogo.astro` | products, categories | filtro `?categoria=<slug>`; un producto una sola vez |
| `/categoria/[slug]/` | `pages/categoria/[slug].astro` | `getStaticPaths` desde categories | `theme: warm` para Huellitas; vacía ⇒ mensaje amable |
| `/producto/[slug]/` | `pages/producto/[slug].astro` | `getStaticPaths` desde products (sin `draft` en prod) | galería, specs, variantes, AgregarAlPedido, aviso artesanal, slot 3D opcional, JSON-LD |
| `/nosotros/` | `pages/nosotros.astro` | site | historia + texto institucional |
| `/preguntas-frecuentes/` | `pages/preguntas-frecuentes.astro` | site | |
| `/envios/` | `pages/envios.astro` | site | |
| `/contacto/` | `pages/contacto.astro` | site | WhatsApp canal principal |
| `/pedido/` | `pages/pedido.astro` | índice de catálogo embebido | UI de pedido en cliente |
| `/404.html` | `pages/404.astro` | — | mensaje claro + acceso al Catálogo (producto/categoría inexistente) |
| `/sitemap-index.xml`, `/robots.txt` | integración sitemap + `public/robots.txt` | — | |

`trailingSlash: 'always'`; `build.format: 'directory'`.

## Metadatos por página (obligatorios, props del `Layout`)

`title` (≤ 60), `description` (≤ 160), canonical, `og:title`, `og:description`, `og:image` (1200×630), `og:type` (`website` / `product`), `og:locale=es_AR`, `twitter:card=summary_large_image`.

## JSON-LD en fichas

```json
{ "@context": "https://schema.org", "@type": "Product",
  "name": "...", "description": "...", "image": ["abs-url"],
  "brand": { "@type": "Brand", "name": "Lenzuoli" },
  "material": "...", "url": "abs-url" }
```
Sin `offers` ni precio (FR-018). Validar con el Rich Results Test (advertencia de precio esperada).

## Contrato de UI (componentes)

| Componente | Entradas | Garantías |
|---|---|---|
| `Layout` | metadatos, slot | skip-link, landmarks, header con contador de pedido, footer con WhatsApp (oculto sin número) |
| `ProductCard` | producto | foto con `alt`, nombre, enlace a ficha; atributo `data-categorias` |
| `VariantSelector` | `sizes`, `colors` | radios en `fieldset`, toque ≥ 44 px, foco visible, sin hover; error en `aria-live` |
| `AddToOrder` | producto + selección | confirmación visible (`aria-live=polite`) con enlace a `/pedido/` |
| `ArtisanNotice` | — | única fuente del aviso (`site.legal.artisanNotice`) |
| `WhatsAppLink` | texto opcional | devuelve nada si `whatsapp.number` es `null` |
| `Viewer3DSlot` | `product.model3d?` | solo renderiza contenedor `#visor-3d[hidden]`; **sin JS 3D** |
| `OrderPanel` (cliente) | store `cart` | vacío ⇒ mensaje + acceso a Catálogo + envío deshabilitado |

## Reglas transversales verificables

- Sin precios: el HTML de `dist/` no contiene `$` seguido de dígitos ni «precio» como dato de producto.
- Sin color fuera de `tokens.css`.
- Todo `<img>` tiene `alt` no vacío (salvo decorativas con `alt=""` explícito y `role="presentation"`).
- Ningún `fetch`/script a dominios de terceros.
