import { cart } from './cart';
import { readSelection } from './variant-selector';

document.querySelectorAll<HTMLElement>('[data-add-to-order]').forEach((root) => {
  const button = root.querySelector<HTMLButtonElement>('[data-add-button]');
  const error = root.querySelector<HTMLElement>('[data-add-error]');
  const toast = root.querySelector<HTMLElement>('[data-add-toast]');
  const variants = document.querySelector<HTMLElement>('[data-variants]') ?? document;
  if (!button || !error || !toast) return;

  const showError = (message: string) => {
    error.textContent = message;
    error.hidden = false;
    toast.textContent = '';
  };

  button.addEventListener('click', () => {
    const { size, color } = readSelection(variants);
    const missing = [size ? null : 'el tamaño', color ? null : 'el color'].filter(Boolean);
    if (missing.length > 0 || !size || !color) {
      showError(`Elegí ${missing.join(' y ')} antes de agregar el producto al pedido.`);
      return;
    }

    error.hidden = true;
    error.textContent = '';
    cart.add({ productSlug: root.dataset.slug ?? '', name: root.dataset.name ?? '', size, color, quantity: 1 });

    toast.textContent = '';
    const message = document.createElement('span');
    message.textContent = `Agregaste ${root.dataset.name} (${size} · ${color}) a tu pedido.`;
    const link = document.createElement('a');
    link.href = root.dataset.orderUrl ?? '#';
    link.textContent = 'Ver pedido';
    toast.append(message, link);
  });
});
