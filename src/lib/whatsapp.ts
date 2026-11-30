export interface WhatsAppLine {
  name: string;
  size: string;
  color: string;
  quantity: number;
}

export interface WhatsAppInput {
  number: string;
  greeting: string;
  closing: string;
  lines: WhatsAppLine[];
}

export const MAX_ENCODED_LENGTH = 6000;

/** Quita `+`, espacios y guiones; devuelve `null` si no quedan entre 8 y 15 dígitos. */
export function normalizeNumber(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/[\s+\-]/g, '');
  return /^\d{8,15}$/.test(digits) ? digits : null;
}

export function buildContactUrl(number: string | null | undefined, text?: string): string | null {
  const normalized = normalizeNumber(number);
  if (!normalized) return null;
  return `https://wa.me/${normalized}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export function buildWhatsAppUrl(input: WhatsAppInput): { url: string; message: string; tooLong: boolean } {
  const number = normalizeNumber(input.number);
  if (!number) throw new Error('Número de WhatsApp inválido');
  if (input.lines.length === 0) throw new Error('El pedido no tiene líneas');

  const body = input.lines
    .map((l, i) => `${i + 1}. ${l.name} — Tamaño: ${l.size} — Color: ${l.color} — Cantidad: ${l.quantity}`)
    .join('\n');
  const message = `${input.greeting}\n\n${body}\n\n${input.closing}`;
  const encoded = encodeURIComponent(message);

  return {
    url: `https://wa.me/${number}?text=${encoded}`,
    message,
    tooLong: encoded.length > MAX_ENCODED_LENGTH,
  };
}
