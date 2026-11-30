export const STORAGE_KEY = 'lenzuoli:pedido:v1';
export const CHANGE_EVENT = 'pedido:cambio';
export const MAX_QUANTITY = 99;

export interface OrderLine {
  key: string;
  productSlug: string;
  name: string;
  size: string;
  color: string;
  quantity: number;
}

export interface Order {
  version: 1;
  lines: OrderLine[];
  updatedAt: string;
}

export interface NewItem {
  productSlug: string;
  name: string;
  size: string;
  color: string;
  quantity?: number;
}

export const lineKey = (productSlug: string, size: string, color: string) => `${productSlug}|${size}|${color}`;

/** Entero 1..99; cualquier valor inválido (0, negativo, vacío, NaN) pasa a 1. */
export function normalizeQuantity(value: unknown): number {
  const n = typeof value === 'string' && value.trim() === '' ? NaN : Number(value);
  if (!Number.isFinite(n)) return 1;
  return Math.min(MAX_QUANTITY, Math.max(1, Math.floor(n)));
}

function isLine(value: unknown): value is OrderLine {
  if (!value || typeof value !== 'object') return false;
  const l = value as Record<string, unknown>;
  return (
    typeof l.key === 'string' &&
    typeof l.productSlug === 'string' &&
    typeof l.name === 'string' &&
    typeof l.size === 'string' &&
    typeof l.color === 'string' &&
    typeof l.quantity === 'number'
  );
}

function parseOrder(raw: string | null): OrderLine[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as Partial<Order> | null;
    if (!data || data.version !== 1 || !Array.isArray(data.lines)) return [];
    return data.lines.filter(isLine).map((l) => ({ ...l, quantity: normalizeQuantity(l.quantity) }));
  } catch {
    return [];
  }
}

function getStorage(): Storage | null {
  try {
    return (globalThis as { localStorage?: Storage }).localStorage ?? null;
  } catch {
    return null;
  }
}

function getWindow(): Window | null {
  return typeof window !== 'undefined' ? window : null;
}

export function createCart() {
  let lines: OrderLine[] = [];
  let updatedAt = new Date().toISOString();
  let loaded = false;
  const listeners = new Set<() => void>();

  function load() {
    try {
      lines = parseOrder(getStorage()?.getItem(STORAGE_KEY) ?? null);
    } catch {
      lines = [];
    }
  }

  function ensureLoaded() {
    if (loaded) return;
    loaded = true;
    load();
    getWindow()?.addEventListener('storage', (event) => {
      const e = event as StorageEvent;
      if (e.key !== null && e.key !== STORAGE_KEY) return;
      load();
      notify();
    });
  }

  function persist() {
    updatedAt = new Date().toISOString();
    try {
      getStorage()?.setItem(STORAGE_KEY, JSON.stringify({ version: 1, lines, updatedAt }));
    } catch {
      // Sin almacenamiento disponible: el pedido sigue vivo en memoria durante la sesión.
    }
  }

  function notify() {
    for (const fn of [...listeners]) fn();
    getWindow()?.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { count: count() } }));
  }

  function mutate(change: () => void) {
    ensureLoaded();
    change();
    persist();
    notify();
  }

  function getOrder(): Order {
    ensureLoaded();
    return { version: 1, lines: lines.map((l) => ({ ...l })), updatedAt };
  }

  function count(): number {
    ensureLoaded();
    return lines.reduce((sum, l) => sum + l.quantity, 0);
  }

  return {
    getOrder,
    count,
    add(item: NewItem) {
      mutate(() => {
        const key = lineKey(item.productSlug, item.size, item.color);
        const quantity = normalizeQuantity(item.quantity ?? 1);
        const existing = lines.find((l) => l.key === key);
        if (existing) existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + quantity);
        else lines.push({ key, productSlug: item.productSlug, name: item.name, size: item.size, color: item.color, quantity });
      });
    },
    setQuantity(key: string, quantity: unknown) {
      mutate(() => {
        const line = lines.find((l) => l.key === key);
        if (line) line.quantity = normalizeQuantity(quantity);
      });
    },
    remove(key: string) {
      mutate(() => {
        lines = lines.filter((l) => l.key !== key);
      });
    },
    clear() {
      mutate(() => {
        lines = [];
      });
    },
    subscribe(fn: () => void) {
      ensureLoaded();
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
  };
}

export const cart = createCart();
