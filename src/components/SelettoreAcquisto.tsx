'use client';

import { useId, useState } from 'react';
import { Bottone } from './Bottone';
import { formattaPrezzo, type Prodotto } from '@/lib/catalog';

/**
 * Selettore varianti, quantità e azione d'acquisto.
 *
 * Le varianti sono `<input type="radio">` veri, visivamente nascosti e vestiti
 * con la label: si ottengono gratis la navigazione con le frecce, l'annuncio
 * come gruppo e il funzionamento senza JavaScript. Un gruppo di `<div>` con
 * `aria-checked` costa più codice e funziona peggio.
 *
 * Il bottone di preordine è disattivato finché non esiste il carrello: arriva
 * nella fase successiva insieme al pagamento. È preferibile un bottone
 * dichiaratamente inattivo a uno che sembra funzionare e non fa nulla.
 */

export function SelettoreAcquisto({ prodotto }: { prodotto: Prodotto }) {
  const idGruppo = useId();
  const [variante, setVariante] = useState<string | null>(
    prodotto.varianti[0]?.id ?? null,
  );
  const [quantita, setQuantita] = useState(1);

  const totale = prodotto.prezzoCentesimi * quantita;

  return (
    <div>
      {prodotto.varianti.length > 0 && (
        <fieldset className="border-0 p-0">
          <legend className="etichetta text-grigio">Colore</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {prodotto.varianti.map((v) => {
              const id = `${idGruppo}-${v.id}`;
              const scelta = variante === v.id;
              return (
                <span key={v.id}>
                  <input
                    type="radio"
                    id={id}
                    name={`variante-${prodotto.slug}`}
                    value={v.id}
                    checked={scelta}
                    onChange={() => setVariante(v.id)}
                    className="peer sr-only"
                  />
                  <label
                    htmlFor={id}
                    className={
                      'etichetta flex min-h-11 cursor-pointer items-center gap-2.5 border px-3 ' +
                      'transition-colors duration-[var(--durata-istantanea)] ' +
                      'peer-focus-visible:outline peer-focus-visible:outline-2 ' +
                      'peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lime ' +
                      (scelta
                        ? 'border-bianco text-bianco'
                        : 'border-linea text-grigio hover:border-bianco/40')
                    }
                  >
                    <span aria-hidden className="flex size-4 overflow-hidden border filetto">
                      {v.swatch.map((c, i) => (
                        <span key={i} className="flex-1" style={{ background: c }} />
                      ))}
                    </span>
                    {v.nome}
                  </label>
                </span>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="mt-6 flex items-end justify-between gap-4">
        <div>
          <p className="etichetta text-grigio" id={`${idGruppo}-qta`}>
            Quantità
          </p>
          <div className="mt-3 flex items-center border filetto">
            <Passo
              segno="−"
              etichetta="Riduci la quantità"
              disabilitato={quantita <= 1}
              onClick={() => setQuantita((q) => Math.max(1, q - 1))}
            />
            <output
              aria-live="polite"
              aria-labelledby={`${idGruppo}-qta`}
              className="dato w-12 text-center text-sm text-bianco"
            >
              {quantita}
            </output>
            <Passo
              segno="+"
              etichetta="Aumenta la quantità"
              disabilitato={quantita >= 10}
              onClick={() => setQuantita((q) => Math.min(10, q + 1))}
            />
          </div>
        </div>

        <p className="dato text-right text-lg text-bianco">{formattaPrezzo(totale)}</p>
      </div>

      {/* Variante secondaria, non primaria: un bottone lime spento sembra rotto,
          un bottone a contorno spento si legge come «non ancora attivo». */}
      <div className="mt-6">
        <Bottone variante="secondario" pieno disabled>
          Preordina
        </Bottone>
        <p className="mt-3 text-xs leading-relaxed text-grigio">
          Carrello e pagamento arrivano nella prossima fase di sviluppo.
        </p>
      </div>
    </div>
  );
}

function Passo({
  segno,
  etichetta,
  disabilitato,
  onClick,
}: {
  segno: string;
  etichetta: string;
  disabilitato: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={etichetta}
      disabled={disabilitato}
      onClick={onClick}
      className="dato size-11 text-bianco transition-colors duration-[var(--durata-istantanea)] hover:bg-nero-2 disabled:opacity-30 disabled:hover:bg-transparent"
    >
      {segno}
    </button>
  );
}
