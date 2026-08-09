import type { Categoria } from '@/lib/brand';
import { D, VIEW_BOX, RAPPORTO, TRASFORMA } from './wordmark';

/**
 * Wordmark ØFF nei tre lockup del brand.
 *
 *   <Logo />                  → ØFF                     header, favicon
 *   <Logo sotto="PADEL" />    → ØFF sopra PADEL          footer, hero
 *   <Logo sotto="GRIP" />     → ØFF sopra la categoria   schede prodotto
 *
 * Il marchio è un percorso vettoriale, non testo in un font: nessun font di
 * sistema ha lo slash a cuneo che sborda oltre la lettera né i tagli diagonali
 * sulle F. Conseguenza utile: il logo non aspetta il caricamento di un webfont
 * e non cambia forma se il font non arriva.
 *
 * Si dimensiona con `font-size` — `<Logo className="text-4xl" />` — perché
 * l'altezza del marchio è 1em. Un solo controllo, come per il testo.
 */

type Props = {
  /** `'PADEL'` per il lockup di marca, una categoria per le schede prodotto. */
  sotto?: 'PADEL' | Categoria;
  className?: string;
};

export function Logo({ sotto, className = '' }: Props) {
  return (
    <span
      role="img"
      aria-label={sotto ? `ØFF ${sotto}` : 'ØFF'}
      className={`inline-flex flex-col leading-none ${className}`}
    >
      <svg
        aria-hidden
        viewBox={VIEW_BOX}
        fill="currentColor"
        className="block"
        style={{ height: '1em', width: `${RAPPORTO}em` }}
      >
        <g transform={TRASFORMA}>
          <path d={D} />
        </g>
      </svg>

      {/* Seconda riga: categoria centrata fra due filetti che arrivano al bordo
          del wordmark, come nel catalogo. */}
      {sotto && (
        <span aria-hidden className="mt-[.16em] flex items-center gap-[.5em]">
          <span className="h-px flex-1 bg-current" />
          <span
            className="font-display font-medium whitespace-nowrap"
            style={{ fontSize: '.2em', letterSpacing: '.4em', textIndent: '.4em' }}
          >
            {sotto}
          </span>
          <span className="h-px flex-1 bg-current" />
        </span>
      )}
    </span>
  );
}
