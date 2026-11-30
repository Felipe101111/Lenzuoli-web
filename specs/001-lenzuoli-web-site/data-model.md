# Modelo de datos: Sitio web de Lenzuoli

Tres archivos JSON versionados en `src/data/` + un modelo de pedido en el cliente. Los esquemas se validan en build con Zod (`src/lib/data.ts`). Los contratos formales están en [contracts/](./contracts/).

## Relaciones

```text
Category 1 ──── * Product (un producto tiene 1..n categorías, por slug)
Product  1 ──── * ProductImage (orden = orden de la lista)
Product  1 ──── * size   ┐ Variant = (size × color), cualquier combinación
Product  1 ──── * color  ┘
SiteConfig 1  (contacto, WhatsApp, contenido institucional, legal)
Order(client) 1 ──── * OrderLine (productSlug + size + color + quantity)
```

## Category (`src/data/categories.json`, arreglo)

| Campo | Tipo | Req. | Reglas |
|---|---|---|---|
| `slug` | string | sí | único; uno de `comedor, dormitorio, cocina, bano, placard, huellitas`; `^[a-z0-9]+(-[a-z0-9]+)*$` |
| `name` | string | sí | texto visible (p. ej. «Baño») |
| `description` | string | sí | descripción de la categoría (voseo) |
| `image` | string | sí | ruta relativa dentro de `src/assets/images/` |
| `imageAlt` | string | sí | texto alternativo |
| `order` | integer | sí | orden en la grilla de Inicio |
| `theme` | `"default"` \| `"warm"` | no | `warm` solo para Huellitas (presentación propia con la misma paleta) |
| `seoTitle`, `seoDescription` | string | no | override de SEO; por defecto derivados |

Debe haber exactamente las 6 categorías del spec (FR-001). Una categoría sin productos es válida (edge case).

## Product (`src/data/products.json`, arreglo)

| Campo | Tipo | Req. | Reglas |
|---|---|---|---|
| `slug` | string | sí | único, estable (URL `/producto/<slug>/`) |
| `name` | string | sí | |
| `categories` | string[] | sí | ≥ 1; cada valor debe existir en `categories.json` (clarificación 3) |
| `description` | string | sí | |
| `material` | string | sí | (p. ej. «Lino lavado») |
| `sizes` | string[] | sí | ≥ 1, sin duplicados, sin el carácter `\|` (se usa en la clave de línea del pedido); lista de tamaños/medidas disponibles |
| `colors` | string[] | sí | ≥ 1, sin duplicados, sin el carácter `\|` |
| `images` | `{src, alt}[]` | sí | ≥ 1; `src` relativo a `src/assets/images/` y debe existir; `alt` obligatorio; la primera es la principal |
| `specs` | `{label, value}[]` | no | especificaciones adicionales (p. ej. «Hilos», «Cuidados») |
| `featured` | boolean | no | si aparece destacado en Inicio (opcional) |
| `model3d` | objeto | no | **reservado**, sin esquema aún; hoy ausente. Si existe, la ficha renderiza el contenedor del visor 3D |
| `draft` | boolean | no | `true` = solo visible en `dev` y en `build:drafts`; excluido del build de producción |
| `seoTitle`, `seoDescription` | string | no | override |

Notas:
- **Sin precio**: el esquema **no** admite campos de precio (FR-018); Zod usa `.strict()` para rechazarlos si alguien los agrega.
- **Variante** = `{size ∈ sizes, color ∈ colors}`. No se enumeran combinaciones en el JSON (clarificación 2).
- Campos opcionales ausentes (p. ej. una segunda foto, `specs`) se omiten sin romper páginas (US4-3).
- El aviso artesanal **no** es un campo del producto (FR-007).

## SiteConfig (`src/data/site.json`, objeto)

| Campo | Tipo | Req. | Reglas |
|---|---|---|---|
| `brand.name` | string | sí | «Lenzuoli» |
| `brand.tagline` | string | sí | «Luxury Bedding Collection» |
| `brand.institutionalText` | string | sí | texto institucional del spec (US5-2) |
| `brand.story` | string[] \| null | no | párrafos; `null` = oculto/invitación a WhatsApp |
| `brand.storyPreview` | string \| null | no | vista previa en Inicio |
| `whatsapp.number` | string \| null | sí\* | solo dígitos, con código de país (`^\d{8,15}$`). \*Obligatorio para publicar (validación `--strict`); `null` permitido en desarrollo |
| `whatsapp.greeting` | string | sí | primera línea del mensaje |
| `whatsapp.closing` | string | sí | última línea del mensaje |
| `contact.email` | string \| null | no | |
| `contact.instagram` | `{handle, url}` \| null | no | |
| `howToBuy` | `{title, text}[3]` | sí | exactamente 3 pasos |
| `whyLenzuoli` | `{title, text}[3]` | sí | artesanal, detalles exclusivos, calidad |
| `shipping.coverage` | string | sí | «CABA y zonas de Buenos Aires» |
| `shipping.costsNote` | string | sí | costo se coordina por WhatsApp |
| `shipping.zones` | `{name, note}[] \| null` | no | detalle pendiente → oculto |
| `faq` | `{q, a, source?}[]` | sí | puede tener entradas con `a: null` (→ invitación a WhatsApp; sin relleno); `source: "artisanNotice"` reutiliza `legal.artisanNotice` en lugar de repetir el texto |
| `payments` | string \| null | no | pendiente |
| `returnsPolicy` | string \| null | no | pendiente → invitación a WhatsApp |
| `legal.artisanNotice` | string | sí | **texto íntegro** del aviso artesanal; única fuente (FR-007) |
| `seo.defaultDescription`, `seo.ogImage` | string | sí | por defecto para páginas sin override |

Regla de contenido pendiente: `null`/ausente → el componente se oculta o muestra «Consultanos por WhatsApp» (si hay número). Nunca texto de relleno.

## Order / OrderLine (cliente, `localStorage`)

Clave: `lenzuoli:pedido:v1`. Valor JSON:

```json
{
  "version": 1,
  "lines": [
    { "key": "sabana-lino|Queen|Arena", "productSlug": "sabana-lino",
      "name": "Sábana de lino", "size": "Queen", "color": "Arena", "quantity": 2 }
  ],
  "updatedAt": "2026-11-30T13:00:00.000Z"
}
```

| Campo de línea | Regla |
|---|---|
| `key` | `productSlug|size|color` — identidad de línea |
| `quantity` | entero 1..99; valores inválidos → 1 |
| `name`, `size`, `color` | snapshot al agregar (para armar el mensaje aun si el catálogo cambió) |

**Transiciones**:
- `add(item)`: si existe `key` → `quantity += q` (tope 99); si no → nueva línea.
- `setQuantity(key, n)`: `n` inválido → 1; (quitar es una acción separada).
- `remove(key)`: elimina la línea.
- `clear()`: vacía el pedido (tras enviar, opcional con confirmación).
- Pedido vacío ⇒ envío deshabilitado y mensaje + acceso al Catálogo.
- Lectura de datos corruptos o de otra `version` ⇒ se descarta y se parte de vacío.
- Líneas cuyo producto/tamaño/color ya no existe en el catálogo embebido en `/pedido` ⇒ se marcan «ya no disponible» y se excluyen del mensaje.
- Si `localStorage` no está disponible ⇒ el estado vive en memoria durante la sesión.
