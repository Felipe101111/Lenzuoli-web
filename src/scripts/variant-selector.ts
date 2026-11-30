export interface Selection {
  size: string | null;
  color: string | null;
}

/** Lee la selección actual (radios o valor fijo) dentro de un contenedor de variantes. */
export function readSelection(root: ParentNode): Selection {
  const pick = (name: string): string | null => {
    const radio = root.querySelector<HTMLInputElement>(`input[type="radio"][name="${name}"]:checked`);
    if (radio) return radio.value;
    const fixed = root.querySelector<HTMLInputElement>(`input[data-fixed][name="${name}"]`);
    return fixed ? fixed.value : null;
  };
  return { size: pick('size'), color: pick('color') };
}

document.querySelectorAll<HTMLElement>('[data-variants]').forEach((root) => {
  const summary = root.querySelector<HTMLElement>('[data-variant-summary]');

  const render = () => {
    if (!summary) return;
    const { size, color } = readSelection(root);
    const parts = [size ? `Tamaño: ${size}` : null, color ? `Color: ${color}` : null].filter(Boolean);
    summary.textContent = parts.join(' · ');
  };

  root.addEventListener('change', render);
  render();
});
