/**
 * Contrasto WCAG.
 *
 * Esiste perché la regola del brief è «verifica AA sezione per sezione, non a
 * campione». Verificare a occhio non è verificare: questo calcola il rapporto
 * reale, così ogni accostamento del design system è un numero e non un'opinione.
 *
 * Serve alla pagina del design system in fase 1 e alla verifica finale in fase 5.
 */

/** Soglie WCAG 2.1 per il testo. */
export const AA_TESTO = 4.5;
export const AA_TESTO_GRANDE = 3;
export const AAA_TESTO = 7;

function canale(v: number): number {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function daHex(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const pieno =
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h;
  return [
    parseInt(pieno.slice(0, 2), 16),
    parseInt(pieno.slice(2, 4), 16),
    parseInt(pieno.slice(4, 6), 16),
  ];
}

/** Luminanza relativa secondo WCAG 2.1. */
export function luminanza(hex: string): number {
  const [r, g, b] = daHex(hex);
  return 0.2126 * canale(r) + 0.7152 * canale(g) + 0.0722 * canale(b);
}

/** Rapporto di contrasto fra due colori opachi. Da 1:1 a 21:1. */
export function contrasto(a: string, b: string): number {
  const la = luminanza(a);
  const lb = luminanza(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Arrotondato per difetto a due decimali: non voglio un 4,497 che diventa 4,5. */
export function contrastoArrotondato(a: string, b: string): number {
  return Math.floor(contrasto(a, b) * 100) / 100;
}

export function superaAA(a: string, b: string, grande = false): boolean {
  return contrasto(a, b) >= (grande ? AA_TESTO_GRANDE : AA_TESTO);
}
