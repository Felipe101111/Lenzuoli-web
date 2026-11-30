import { describe, expect, it } from 'vitest';
import { buildContactUrl, buildWhatsAppUrl, normalizeNumber } from '../../src/lib/whatsapp';

const NUMBER = '5491100000000';
const greeting = '¡Hola Lenzuoli! Quiero hacer este pedido:';
const closing = '¿Me ayudan con el precio y el envío?';
const line = { name: 'Sábana de lino', size: 'Queen', color: 'Arena', quantity: 2 };

describe('buildWhatsAppUrl', () => {
  it('arma el mensaje y la URL exactos para una línea', () => {
    const { url, message, tooLong } = buildWhatsAppUrl({ number: NUMBER, greeting, closing, lines: [line] });
    const expected =
      '¡Hola Lenzuoli! Quiero hacer este pedido:\n\n1. Sábana de lino — Tamaño: Queen — Color: Arena — Cantidad: 2\n\n¿Me ayudan con el precio y el envío?';
    expect(message).toBe(expected);
    expect(url).toBe(`https://wa.me/${NUMBER}?text=${encodeURIComponent(expected)}`);
    expect(tooLong).toBe(false);
  });

  it('codifica y decodifica sin pérdida tildes, ñ, &, # y emojis', () => {
    const special = { name: 'Funda ñandú & "Cálida" #1 🐾', size: 'Único', color: 'Gris/Azul', quantity: 1 };
    const { url, message } = buildWhatsAppUrl({ number: NUMBER, greeting, closing, lines: [special] });
    const text = new URL(url).searchParams.get('text');
    expect(text).toBe(message);
    expect(text).toContain('Funda ñandú & "Cálida" #1 🐾');
  });

  it('con 30 líneas conserva el mensaje completo y calcula tooLong', () => {
    const lines = Array.from({ length: 30 }, (_, i) => ({ ...line, name: `Producto número ${i + 1}` }));
    const { message, url, tooLong } = buildWhatsAppUrl({ number: NUMBER, greeting, closing, lines });
    expect(message.split('\n').filter((l) => /^\d+\. /.test(l))).toHaveLength(30);
    expect(tooLong).toBe(encodeURIComponent(message).length > 6000);
    expect(url.startsWith(`https://wa.me/${NUMBER}?text=`)).toBe(true);

    const many = Array.from({ length: 80 }, (_, i) => ({ ...line, name: `Producto artesanal número ${i + 1}` }));
    expect(buildWhatsAppUrl({ number: NUMBER, greeting, closing, lines: many }).tooLong).toBe(true);
  });

  it('normaliza el número con +, espacios o guiones', () => {
    const { url } = buildWhatsAppUrl({ number: '+54 9 11-0000-0000', greeting, closing, lines: [line] });
    expect(url.startsWith(`https://wa.me/${NUMBER}?text=`)).toBe(true);
    expect(normalizeNumber('+54 9 11 0000-0000')).toBe(NUMBER);
  });

  it('lanza error con número inválido o sin líneas', () => {
    expect(() => buildWhatsAppUrl({ number: '123', greeting, closing, lines: [line] })).toThrow();
    expect(() => buildWhatsAppUrl({ number: 'abc', greeting, closing, lines: [line] })).toThrow();
    expect(() => buildWhatsAppUrl({ number: NUMBER, greeting, closing, lines: [] })).toThrow();
  });

  it('no incluye precios en el mensaje', () => {
    const { message } = buildWhatsAppUrl({ number: NUMBER, greeting, closing, lines: [line] });
    expect(message).not.toMatch(/\$\s?\d/);
  });
});

describe('buildContactUrl', () => {
  it('devuelve null sin número válido y arma el enlace con o sin texto', () => {
    expect(buildContactUrl(null)).toBeNull();
    expect(buildContactUrl('12')).toBeNull();
    expect(buildContactUrl(NUMBER)).toBe(`https://wa.me/${NUMBER}`);
    expect(buildContactUrl(NUMBER, 'Hola & chau')).toBe(`https://wa.me/${NUMBER}?text=Hola%20%26%20chau`);
  });
});
