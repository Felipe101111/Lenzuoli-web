import type { ImageMetadata } from 'astro';

const modules = import.meta.glob<{ default: ImageMetadata }>('/src/assets/images/**/*.{jpg,jpeg,png,webp}', {
  eager: true,
});

/** Resuelve una ruta relativa a `src/assets/images/` y falla el build si no existe. */
export function resolveImage(relPath: string): ImageMetadata {
  const mod = modules[`/src/assets/images/${relPath}`];
  if (!mod) {
    throw new Error(`Imagen no encontrada: "src/assets/images/${relPath}". Revisá la ruta en los archivos de src/data/.`);
  }
  return mod.default;
}
