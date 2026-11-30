import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY, createCart } from '../../src/scripts/cart';

function memoryStorage(options: { throwOnAccess?: boolean } = {}) {
  const data = new Map<string, string>();
  const fail = () => {
    if (options.throwOnAccess) throw new Error('storage bloqueado');
  };
  return {
    data,
    getItem: (k: string) => (fail(), data.get(k) ?? null),
    setItem: (k: string, v: string) => (fail(), void data.set(k, v)),
    removeItem: (k: string) => void data.delete(k),
  };
}

const sabana = { productSlug: 'sabana', name: 'Sábana', size: 'Queen', color: 'Arena' };

describe('cart', () => {
  let storage: ReturnType<typeof memoryStorage>;

  beforeEach(() => {
    storage = memoryStorage();
    vi.stubGlobal('localStorage', storage);
    vi.stubGlobal('window', new EventTarget());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('suma cantidad con la misma key y respeta el tope de 99', () => {
    const cart = createCart();
    cart.add({ ...sabana, quantity: 2 });
    cart.add({ ...sabana, quantity: 3 });
    expect(cart.getOrder().lines).toHaveLength(1);
    expect(cart.getOrder().lines[0]).toMatchObject({ key: 'sabana|Queen|Arena', quantity: 5 });
    cart.add({ ...sabana, quantity: 99 });
    expect(cart.getOrder().lines[0].quantity).toBe(99);
  });

  it('una variante distinta es una línea separada', () => {
    const cart = createCart();
    cart.add(sabana);
    cart.add({ ...sabana, color: 'Gris' });
    expect(cart.getOrder().lines).toHaveLength(2);
    expect(cart.count()).toBe(2);
  });

  it('cantidades inválidas pasan a 1', () => {
    const cart = createCart();
    cart.add(sabana);
    for (const bad of [0, -3, '', NaN, 'abc', undefined]) {
      cart.setQuantity('sabana|Queen|Arena', 7);
      cart.setQuantity('sabana|Queen|Arena', bad);
      expect(cart.getOrder().lines[0].quantity).toBe(1);
    }
    cart.add({ ...sabana, color: 'Gris', quantity: 0 });
    expect(cart.getOrder().lines[1].quantity).toBe(1);
  });

  it('remove y clear', () => {
    const cart = createCart();
    cart.add(sabana);
    cart.add({ ...sabana, size: 'King' });
    cart.remove('sabana|Queen|Arena');
    expect(cart.getOrder().lines.map((l) => l.size)).toEqual(['King']);
    cart.clear();
    expect(cart.getOrder().lines).toEqual([]);
    expect(cart.count()).toBe(0);
  });

  it('persiste en localStorage y se recupera en otra instancia', () => {
    createCart().add({ ...sabana, quantity: 4 });
    expect(JSON.parse(storage.data.get(STORAGE_KEY)!).version).toBe(1);
    expect(createCart().getOrder().lines[0].quantity).toBe(4);
  });

  it('datos corruptos o de otra versión se descartan', () => {
    storage.data.set(STORAGE_KEY, '{no es json');
    expect(createCart().getOrder().lines).toEqual([]);
    storage.data.set(STORAGE_KEY, JSON.stringify({ version: 2, lines: [{ ...sabana, key: 'x', quantity: 1 }] }));
    expect(createCart().getOrder().lines).toEqual([]);
    storage.data.set(STORAGE_KEY, JSON.stringify({ version: 1, lines: [{ foo: 1 }, { ...sabana, key: 'k', quantity: 3 }] }));
    expect(createCart().getOrder().lines).toHaveLength(1);
  });

  it('si localStorage lanza error, funciona en memoria', () => {
    vi.stubGlobal('localStorage', memoryStorage({ throwOnAccess: true }));
    const cart = createCart();
    expect(() => cart.add(sabana)).not.toThrow();
    expect(cart.getOrder().lines).toHaveLength(1);
    expect(cart.count()).toBe(1);
  });

  it('notifica a los suscriptores y emite pedido:cambio tras cada mutación', () => {
    const cart = createCart();
    const fn = vi.fn();
    const events: number[] = [];
    window.addEventListener('pedido:cambio', (e) => events.push((e as CustomEvent<{ count: number }>).detail.count));
    const unsubscribe = cart.subscribe(fn);
    cart.add({ ...sabana, quantity: 2 });
    cart.setQuantity('sabana|Queen|Arena', 3);
    cart.remove('sabana|Queen|Arena');
    expect(fn).toHaveBeenCalledTimes(3);
    expect(events).toEqual([2, 3, 0]);
    unsubscribe();
    cart.clear();
    expect(fn).toHaveBeenCalledTimes(3);
  });
});
