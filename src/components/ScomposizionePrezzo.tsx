import {
  scomponiPrezzo,
  formattaPrezzo,
  SPEDIZIONE_COSTO_REALE_CENTESIMI,
  ORDINE_MINIMO_CENTESIMI,
  type Prodotto,
} from '@/lib/catalog';

/**
 * Trasparenza radicale sui costi.
 *
 * È il blocco che vale più di tutti gli altri: nessun concorrente scompone il
 * proprio prezzo, e questo comunica più fiducia di qualsiasi effetto grafico.
 * Per la stessa ragione va trattato con la sobrietà di un estratto conto —
 * monospace, nessun colore, nessuna enfasi. Decorarlo lo farebbe sembrare
 * marketing, ed è esattamente ciò che non è.
 *
 * Se i costi di un prodotto non sono quotati il blocco non compare: numeri
 * inventati qui distruggerebbero la cosa che il blocco serve a costruire.
 */

type Props = {
  prodotto: Prodotto;
  className?: string;
};

export function ScomposizionePrezzo({ prodotto, className = '' }: Props) {
  const s = scomponiPrezzo(prodotto);
  if (!s) return null;

  const ultima = s.voci.length - 1;

  return (
    <section
      aria-labelledby={`scomposizione-${prodotto.slug}`}
      className={`border filetto bg-nero-2 p-4 sm:p-5 ${className}`}
    >
      <h3 id={`scomposizione-${prodotto.slug}`} className="etichetta text-grigio">
        Come si compone il prezzo
      </h3>

      {/* Gli importi sono incolonnati a destra, le voci a sinistra: si legge
          come un estratto conto, ed è l'unico modo in cui «commissioni di
          pagamento» sta su una riga sola a 360 px invece di spezzarsi in tre. */}
      <div className="dato mt-4 text-xs sm:text-sm">
        <div className="flex items-baseline justify-between gap-3">
          <span className="etichetta text-grigio">Prezzo</span>
          <span className="tabular-nums text-bianco">
            {formattaPrezzo(s.prezzoCentesimi)}
          </span>
        </div>

        <ul className="mt-1 sm:pl-6">
          {s.voci.map((v, i) => (
            <li key={v.label} className="flex items-baseline gap-2 leading-7 sm:gap-3">
              <span aria-hidden className="shrink-0 select-none text-grigio">
                {i === ultima ? '└' : '├'}
              </span>
              <span className="min-w-0 flex-1 text-grigio">{v.label}</span>
              <span className="shrink-0 tabular-nums text-bianco">
                {formattaPrezzo(v.centesimi)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-4 border-t filetto pt-4 text-xs leading-relaxed text-grigio">
        Spedizione {formattaPrezzo(SPEDIZIONE_COSTO_REALE_CENTESIMI)} a nostro carico,
        ripartita sull’ordine (minimo {formattaPrezzo(ORDINE_MINIMO_CENTESIMI)}).
      </p>
    </section>
  );
}
