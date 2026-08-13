import Link from 'next/link';
import Image from 'next/image';
import { formattaPrezzo, type Prodotto } from '@/lib/catalog';

/**
 * Scheda di prodotto nella griglia.
 *
 * Con tutto il catalogo a magazzino non c'è uno stato da segnalare: scrivere
 * «disponibile» su dieci schede su dieci è rumore, non informazione. L'etichetta
 * compare solo quando un prodotto passa in lista d'attesa, ed è quello il
 * momento in cui dice davvero qualcosa.
 */

type Props = {
  prodotto: Prodotto;
};

export function CartaProdotto({ prodotto }: Props) {
  const immagine = prodotto.immagini[0];
  const inAttesa = prodotto.stato === 'waitlist';

  return (
    <Link
      href={`/prodotto/${prodotto.slug}`}
      /* `h-full`: senza, una scheda con il nome su due righe è più alta delle
         vicine e nella cella più corta traspare lo sfondo della griglia. */
      className="group flex h-full flex-col bg-nero p-3 transition-colors duration-[var(--durata-istantanea)] hover:bg-nero-2 sm:p-4"
    >
      <div className="relative aspect-square w-full overflow-hidden">
        {immagine ? (
          <Image
            src={immagine.src}
            alt={immagine.alt}
            width={immagine.larghezza}
            height={immagine.altezza}
            /* Due colonne su mobile, tre da sm in su: dico al browser quanto
               sarà larga davvero, così non scarica un file da 1500 px per
               riempirne 150. */
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 240px"
            className="size-full object-contain"
          />
        ) : (
          <div aria-hidden className="size-full border filetto" />
        )}
      </div>

      <h3 className="mt-3 text-sm leading-snug text-bianco">{prodotto.nome}</h3>

      <p className="dato mt-1 text-sm text-bianco">
        {formattaPrezzo(prodotto.prezzoCentesimi)}
      </p>

      {/* Filetto in fondo, spinto in basso da `mt-auto`: dà alla griglia il
          ritmo orizzontale e allinea le schede fra loro anche quando i nomi
          occupano un numero diverso di righe. */}
      <div className="mt-auto pt-4">
        {inAttesa && <p className="etichetta text-grigio">Lista d’attesa</p>}
        <div aria-hidden className={`h-px w-full bg-linea ${inAttesa ? 'mt-1.5' : ''}`} />
      </div>
    </Link>
  );
}
