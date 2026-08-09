import type { Specifica } from '@/lib/catalog';

/**
 * Specifiche tecniche come tabella di dati.
 *
 * È il componente che fa la differenza di categoria: un prodotto che si
 * presenta con le sue misure sembra uno strumento, un prodotto che si presenta
 * con aggettivi sembra merce. Il PDF le ha già tutte — qui si limitano a stare
 * in colonna, in monospace, senza enfasi.
 *
 * Coppie nome/valore, quindi `<dl>`: la struttura è quella, e uno screen reader
 * la annuncia come tale invece di leggere due colonne scollegate.
 */

type Props = {
  specifiche: readonly Specifica[];
  className?: string;
};

/** Valore che il fornitore non ha ancora dato. Meglio dichiararlo che inventarlo. */
const MANCANTE = 'DA_FORNITORE';

export function TabellaDati({ specifiche, className = '' }: Props) {
  if (specifiche.length === 0) return null;

  return (
    <dl className={`border-t filetto ${className}`}>
      {specifiche.map((s) => {
        const assente = s.valore === MANCANTE;
        return (
          <div
            key={s.label}
            /* A 360 px etichetta e valore restano su una riga sola: la colonna
               del valore si stringe e il testo va a capo dentro di sé, invece
               di spingere la pagina in orizzontale. */
            className="flex items-baseline justify-between gap-4 border-b filetto py-2.5"
          >
            <dt className="etichetta shrink-0 text-grigio">{s.label}</dt>
            <dd
              className={`dato text-right text-sm ${assente ? 'text-grigio italic' : 'text-bianco'}`}
            >
              {assente ? 'in definizione' : s.valore}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
