import { cart } from './cart';

function updateCounters() {
  const count = cart.count();
  document.querySelectorAll<HTMLElement>('[data-pedido-count]').forEach((el) => {
    el.textContent = `(${count})`;
    el.setAttribute('aria-label', count === 1 ? '1 producto en el pedido' : `${count} productos en el pedido`);
  });
}

updateCounters();
cart.subscribe(updateCounters);
