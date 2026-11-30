# Contrato: mensaje de WhatsApp y almacenamiento del pedido

## Función pura

```ts
// src/lib/whatsapp.ts
buildWhatsAppUrl(input: {
  number: string;            // solo dígitos con código de país, ^\d{8,15}$
  greeting: string;          // site.json → whatsapp.greeting
  closing: string;           // site.json → whatsapp.closing
  lines: { name: string; size: string; color: string; quantity: number }[];
}): { url: string; message: string; tooLong: boolean }
```

- Lanza error si `number` es inválido o `lines` está vacío (la UI nunca llama con pedido vacío).
- `url = "https://wa.me/" + number + "?text=" + encodeURIComponent(message)`.
- `tooLong = true` si `encodeURIComponent(message).length > 6000` → la UI muestra aviso para dividir el pedido.

## Formato del mensaje (exacto)

```text
{greeting}

1. {name} — Tamaño: {size} — Color: {color} — Cantidad: {quantity}
2. ...

{closing}
```

Reglas:
- Saltos de línea `\n`; numeración desde 1 en el orden del pedido.
- Una línea por producto+variante (misma variante ya fue sumada en una sola línea).
- **Sin precios, sin datos personales** (FR-013, FR-018).
- Valores por defecto: greeting «¡Hola Lenzuoli! Quiero hacer este pedido:», closing «¿Me ayudan con el precio y el envío?».
- Si el producto tiene un único tamaño/color, igualmente se informa (el mensaje es siempre completo).

## Almacenamiento (`localStorage`)

- Clave `lenzuoli:pedido:v1`; esquema en [data-model.md](../data-model.md#order--orderline-cliente-localstorage).
- Evento DOM `pedido:cambio` (`CustomEvent<{count:number}>`) en `window` tras cada mutación; `storage` mantiene sincronizadas las pestañas.
- API del módulo `src/scripts/cart.ts`: `getOrder()`, `add(item)`, `setQuantity(key, n)`, `remove(key)`, `clear()`, `count()`, `subscribe(fn)`.
- Cualquier error de `localStorage` (bloqueado, cuota, JSON inválido) se absorbe: se usa memoria.

## Casos de prueba que fijan el contrato

1. 1 línea → mensaje y URL exactos (comparación literal).
2. Caracteres especiales (tildes, ñ, `&`, `#`, emojis) se codifican y decodifican sin pérdida.
3. 30 líneas → mensaje completo, `tooLong` coherente.
4. Número con `+`, espacios o guiones se normaliza; número inválido lanza.
5. Cantidades inválidas nunca llegan al mensaje (se normalizan en el store).
