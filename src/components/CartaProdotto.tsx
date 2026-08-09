import Link from 'next/link';
import Image from 'next/image';
import { formattaPrezzo, type Prodotto } from '@/lib/catalog';
import type { Contatore } from '@/lib/preordini';

/**
 * Scheda di prodotto nella griglia.
 *
 * I due stati hanno la STESSA dignità: stessa dimensione, stessa immagine,
 * stesso trattamento. Cambia solo l'ultima riga — contatore per i preordini,
 * etichetta per la lista d'attesa. I prodotti in attesa non sono un ripiego,
 * servono a decidere cosa produrre col secondo ordine, e se sembrassero uno
 * scarto nessuno lascerebbe la propria email.
 */

type Props = {
  prodotto: Prodotto;
  contatore: Contatore;
};

export function CartaProdotto({ prodotto, contatore }: Props) {
  const immagine = prodotto.immagini[0];
  const preordine = prodotto.stato === 'preorder';
  const percentuale =
    contatore.target > 0
      ? Math.min(100, (contatore.current / contatore.target) * 100)
      : 0;

  return (
    <Link
      href={`/prodotto/${prodotto.slug}`}
      /* `h-full`: senza, una scheda con il nome su due righe è più alta delle
         vicine e nella cella più corta traspare lo sfondo della griglia.
         Riempiendo la cella, i contatori si allineano anche fra loro. */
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
        {!preordine && <span className="ml-1.5 text-xs text-grigio">indicativo</span>}
      </p>

      {/* L'unica riga che distingue i due stati. */}
      <div className="mt-auto pt-4">
        {preordine ? (
          <>
            <p className="dato text-xs">
              <span className="text-bianco">{contatore.current}</span>
              <span className="mx-1 text-grigio">/</span>
              <span className="text-grigio">{contatore.target}</span>
            </p>
            <div aria-hidden className="mt-1.5 h-px w-full bg-linea">
              <div className="h-px bg-bianco" style={{ width: `${percentuale}%` }} />
            </div>
          </>
        ) : (
          <>
            <p className="etichetta text-grigio">Lista d’attesa</p>
            <div aria-hidden className="mt-1.5 h-px w-full bg-linea" />
          </>
        )}
      </div>
    </Link>
  );
}
