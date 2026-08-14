import Link from 'next/link';
import { Logo } from './Logo';
import { BadgeCarrello } from './BadgeCarrello';
import { formattaPrezzo, ORDINE_MINIMO_CENTESIMI } from '@/lib/catalog';

/**
 * Intestazione del sito.
 *
 * La riga sulla spedizione è la leva commerciale più forte che abbiamo e va
 * detta come vantaggio, mai come restrizione. Compare qui, sulla scheda
 * prodotto e nel carrello — i tre punti richiesti dal brief.
 *
 * Scorre via insieme alla pagina, però: su uno schermo da 360×800 un
 * intestazione fissa di 100 px si mangia il 12% della vista, e quello spazio
 * serve ai prodotti. Resta fissa solo la riga del logo.
 */

export function Intestazione() {
  return (
    <>
      <p className="border-b filetto px-5 py-2 text-center">
        <span className="etichetta text-grigio">
          Spedizione sempre inclusa · Ordine minimo{' '}
          <span className="dato text-bianco">
            {formattaPrezzo(ORDINE_MINIMO_CENTESIMI)}
          </span>
        </span>
      </p>

      {/* Il contenitore fisso è a tutta larghezza, così il filetto inferiore
          attraversa lo schermo invece di fermarsi al bordo della colonna. */}
      <div className="sticky top-0 z-10 border-b filetto bg-nero">
        <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" className="tattile" aria-label="ØFF PADEL, vai alla home">
            <Logo className="text-2xl" />
          </Link>

          <nav className="flex items-center gap-5">
            <Link
              href="/#catalogo"
              className="etichetta tattile text-grigio transition-colors duration-[var(--durata-istantanea)] hover:text-bianco"
            >
              Catalogo
            </Link>
            <BadgeCarrello />
          </nav>
        </header>
      </div>
    </>
  );
}
