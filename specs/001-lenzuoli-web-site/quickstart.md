# Quickstart: validar el sitio de Lenzuoli

Guía de ejecución y validación de punta a punta. Los detalles de datos están en [data-model.md](./data-model.md) y los contratos en [contracts/](./contracts/).

## Requisitos

- Node.js 22 LTS o superior y npm.
- Fotos de producto ya redimensionadas (lado largo ≤ 2400 px) en `src/assets/images/`.

## Instalar y correr

```powershell
npm install
npm run dev        # http://localhost:4321/Lenzuoli-web/
```

En `dev` se muestran también los productos con `"draft": true`. Para verificar fichas sobre una build estática usá `npm run build:drafts` (nunca se usa en el deploy).

## Comandos de verificación

```powershell
npm run validate          # esquema de datos, slugs, referencias, imágenes
npm run validate:strict   # además exige whatsapp.number válido (lo corre el deploy)
npm test                  # Vitest: pedido y mensaje de WhatsApp
npm run check             # astro check (tipos)
npm run build             # genera dist/ (sin productos draft)
npm run build:drafts      # genera dist/ incluyendo productos draft, para verificar fichas
npm run verify            # verifica dist/: aviso artesanal, alt, SEO/OG, sitemap, sin precios, paleta
npm run preview           # sirve dist/ para probar a mano y con Lighthouse (usar tras build:drafts)
```

## Escenarios de validación

| # | Escenario | Pasos | Resultado esperado |
|---|---|---|---|
| 1 | Inicio móvil (US1, SC-001) | Abrir `/` a 360×640 | Se ven propuesta de valor y las 6 categorías en ≤ 2 desplazamientos; tocar una lleva a su página; sin scroll horizontal |
| 2 | Filtro (US2, FR-004) | `/catalogo/` → elegir «Dormitorio» | Solo productos de esa categoría; un producto multi-categoría aparece también al filtrar por la otra y una sola vez en «Todos» |
| 3 | Ficha (US2, SC-003) | Abrir cualquier ficha | Galería, descripción, specs, selector tamaño/color, botón y aviso artesanal íntegro |
| 4 | Pedido (US3, SC-002/004) | Con `whatsapp.number: "5491100000000"` (ficticio, sin commitear) agregar 2 productos con variantes, cambiar una cantidad, quitar uno, enviar; cronometrar el recorrido de Inicio a pedido listo | `wa.me` se abre con un mensaje igual al pedido final (ver contrato); mismo producto+variante suma cantidad; el recorrido toma < 2 min y ≤ 6 pasos |
| 5 | Persistencia (FR-012) | Recargar / cerrar y reabrir | El pedido se conserva; en navegación privada o con storage bloqueado, funciona en la sesión |
| 6 | Pedido vacío | `/pedido/` sin líneas | Mensaje + acceso a Catálogo; envío deshabilitado |
| 7 | Editar datos (US4, SC-005) | Agregar un producto en `products.json` + sus fotos | Aparece en catálogo, categoría y ficha sin tocar páginas; `validate` falla con mensaje claro si falta una imagen |
| 8 | Datos pendientes | `whatsapp.number: null` en dev | Sin enlaces de WhatsApp rotos ni textos de relleno; `validate:strict` falla |
| 9 | Teclado y movimiento (SC-008) | Recorrer con Tab; activar «reducir movimiento» | Foco visible, todo operable, sin animaciones |
| 10 | Calidad (SC-007) | `npm run preview` + Lighthouse móvil en `/`, `/catalogo/`, una categoría, una ficha, `/pedido/` | > 90 en rendimiento, accesibilidad, buenas prácticas y SEO |
| 11 | 3D diferido (FR-025) | Inspeccionar una ficha | No se carga ninguna librería 3D; no hay contenedor visible |

## Despliegue

### Probar el pedido en local (escenarios 4–6)

1. Poné `"number": "5491100000000"` (ficticio) en `src/data/site.json` → `whatsapp.number`. **No lo commitees**; volvé a `null` para el escenario 8.
2. Usá `npm run dev`, o `npm run build:drafts` + `npm run preview` para tener fichas (los productos de ejemplo son `draft`).
3. Agregá productos desde una ficha y abrí `/pedido/`.

## Despliegue

1. En GitHub: Settings → Pages → Source = «GitHub Actions».
2. Cargar el número real en `src/data/site.json` (`whatsapp.number`).
3. `git push` a `main` ⇒ el workflow `deploy.yml` valida (estricto), prueba, construye y publica en `https://felipe101111.github.io/Lenzuoli-web/`.
