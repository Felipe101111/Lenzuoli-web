import { cart, type OrderLine } from './cart';
import { buildWhatsAppUrl } from '../lib/whatsapp';

interface CatalogEntry {
  name: string;
  sizes: string[];
  colors: string[];
}

const panel = document.querySelector<HTMLElement>('[data-order-panel]');
const indexEl = document.getElementById('catalogo-indice');
const template = document.querySelector<HTMLTemplateElement>('template[data-line-template]');

if (panel && indexEl && template) {
  const catalog = JSON.parse(indexEl.textContent ?? '{}') as Record<string, CatalogEntry>;
  const empty = panel.querySelector<HTMLElement>('[data-order-empty]')!;
  const content = panel.querySelector<HTMLElement>('[data-order-content]')!;
  const list = panel.querySelector<HTMLElement>('[data-order-list]')!;
  const warning = panel.querySelector<HTMLElement>('[data-order-warning]')!;
  const send = panel.querySelector<HTMLAnchorElement>('[data-order-send]');

  const isAvailable = (line: OrderLine) => {
    const entry = catalog[line.productSlug];
    return Boolean(entry && entry.sizes.includes(line.size) && entry.colors.includes(line.color));
  };

  const setSendEnabled = (url: string | null) => {
    if (!send) return;
    if (url) {
      send.href = url;
      send.removeAttribute('aria-disabled');
    } else {
      send.href = '#';
      send.setAttribute('aria-disabled', 'true');
    }
  };

  function render() {
    const lines = cart.getOrder().lines;
    panel!.hidden = false;
    empty.hidden = lines.length > 0;
    content.hidden = lines.length === 0;
    list.replaceChildren();

    const available = lines.filter(isAvailable);
    const unavailable = lines.length - available.length;

    for (const line of lines) {
      const node = template!.content.firstElementChild!.cloneNode(true) as HTMLElement;
      const ok = isAvailable(line);
      node.dataset.key = line.key;
      node.dataset.unavailable = String(!ok);
      node.querySelector('.line__name')!.textContent = line.name;
      node.querySelector('.line__variant')!.textContent = `Tamaño: ${line.size} · Color: ${line.color}`;
      node.querySelector<HTMLElement>('.line__unavailable')!.hidden = ok;
      const input = node.querySelector<HTMLInputElement>('[data-qty-input]')!;
      input.value = String(line.quantity);
      input.setAttribute('aria-label', `Cantidad de ${line.name}`);

      const change = (value: unknown) => cart.setQuantity(line.key, value);
      input.addEventListener('change', () => change(input.value));
      node.querySelector('[data-qty-minus]')!.addEventListener('click', () => change(line.quantity - 1));
      node.querySelector('[data-qty-plus]')!.addEventListener('click', () => change(line.quantity + 1));
      node.querySelector('[data-remove]')!.addEventListener('click', () => {
        if (window.confirm(`¿Querés quitar "${line.name}" de tu pedido?`)) cart.remove(line.key);
      });
      list.append(node);
    }

    const messages: string[] = [];
    if (unavailable > 0) {
      messages.push(
        unavailable === 1
          ? 'Hay un producto que ya no está disponible: no se incluirá en el mensaje.'
          : `Hay ${unavailable} productos que ya no están disponibles: no se incluirán en el mensaje.`
      );
    }

    let sendUrl: string | null = null;
    const number = panel!.dataset.number ?? '';
    if (available.length > 0 && number) {
      const result = buildWhatsAppUrl({
        number,
        greeting: panel!.dataset.greeting ?? '',
        closing: panel!.dataset.closing ?? '',
        lines: available.map(({ name, size, color, quantity }) => ({ name, size, color, quantity })),
      });
      sendUrl = result.url;
      if (result.tooLong) {
        messages.push('Tu pedido es muy largo para un solo mensaje. Te recomendamos enviarlo en dos partes.');
      }
    }
    setSendEnabled(sendUrl);
    warning.textContent = messages.join(' ');
    warning.hidden = messages.length === 0;
  }

  send?.addEventListener('click', (event) => {
    if (send.getAttribute('aria-disabled') === 'true') event.preventDefault();
  });

  cart.subscribe(render);
  render();
}
