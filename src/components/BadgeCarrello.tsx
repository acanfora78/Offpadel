'use client';

import Link from 'next/link';
import { useCarrello } from '@/lib/useCarrello';
import { numeroPezzi } from '@/lib/carrello';

/**
 * Contatore del carrello in intestazione.
 *
 * Al primo render sul server il carrello è vuoto — vive in localStorage — e il
 * numero compare subito dopo l'idratazione. Per questo il conteggio sta in un
 * elemento a larghezza fissa: se comparisse allargando il link, l'intestazione
 * si sposterebbe di qualche pixel a ogni caricamento, ed è esattamente lo
 * spostamento di layout che vogliamo evitare.
 */

export function BadgeCarrello() {
  const righe = useCarrello();
  const pezzi = numeroPezzi(righe);

  return (
    <Link
      href="/carrello"
      className="etichetta tattile flex items-center gap-2 text-grigio transition-colors duration-[var(--durata-istantanea)] hover:text-bianco"
      aria-label={
        pezzi === 0
          ? 'Carrello vuoto'
          : `Carrello, ${pezzi} ${pezzi === 1 ? 'articolo' : 'articoli'}`
      }
    >
      <span aria-hidden>Carrello</span>
      <span
        aria-hidden
        className="dato inline-block min-w-[1.5rem] border filetto px-1 text-center text-[.6875rem] leading-5 text-bianco"
      >
        {pezzi}
      </span>
    </Link>
  );
}
