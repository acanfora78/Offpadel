'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { Bottone } from './Bottone';
import { aggiungi } from '@/lib/carrello';
import { formattaPrezzo, type Prodotto } from '@/lib/catalog';

/**
 * Selettore varianti, taglia, quantità e azione d'acquisto.
 *
 * Colore e taglia sono `<input type="radio">` veri, visivamente nascosti e
 * vestiti con la label: si ottengono gratis la navigazione con le frecce,
 * l'annuncio come gruppo e il funzionamento senza JavaScript. Un gruppo di
 * `<div>` con `aria-checked` costa più codice e funziona peggio.
 *
 * Pastiglie e non un menù a tendina: le taglie sono etichette corte e su un
 * telefono si toccano in un gesto invece che in tre.
 *
 * Dopo l'aggiunta la conferma resta in linea, sotto il bottone: niente
 * scorrimento automatico e niente pannello che scivola da destra. Chi vuole
 * continuare a guardare non viene interrotto, chi vuole pagare ha il link.
 */

export function SelettoreAcquisto({ prodotto }: { prodotto: Prodotto }) {
  const idGruppo = useId();
  const [variante, setVariante] = useState<string | null>(
    prodotto.varianti[0]?.id ?? null,
  );
  /* Nessuna taglia preselezionata: sceglierla per conto dell'utente è il modo
     più diretto per farsi rendere il capo. */
  const [taglia, setTaglia] = useState<string | null>(null);
  const [quantita, setQuantita] = useState(1);
  const [aggiunto, setAggiunto] = useState(false);

  const serveTaglia = prodotto.taglie.length > 0;
  const pronto = !serveTaglia || taglia !== null;
  const totale = prodotto.prezzoCentesimi * quantita;

  function aggiungiAlCarrello() {
    if (!pronto) return;
    aggiungi({ slug: prodotto.slug, variante, taglia, qty: quantita });
    setAggiunto(true);
  }

  return (
    <div>
      {prodotto.varianti.length > 0 && (
        <Gruppo legenda="Colore">
          {prodotto.varianti.map((v) => (
            <Pastiglia
              key={v.id}
              nome={`variante-${prodotto.slug}`}
              id={`${idGruppo}-c-${v.id}`}
              valore={v.id}
              scelta={variante === v.id}
              onScelta={() => setVariante(v.id)}
            >
              <span aria-hidden className="flex size-4 overflow-hidden border filetto">
                {v.swatch.map((c, i) => (
                  <span key={i} className="flex-1" style={{ background: c }} />
                ))}
              </span>
              {v.nome}
            </Pastiglia>
          ))}
        </Gruppo>
      )}

      {serveTaglia && (
        <Gruppo legenda="Taglia" className={prodotto.varianti.length > 0 ? 'mt-6' : ''}>
          {prodotto.taglie.map((t) => (
            <Pastiglia
              key={t}
              nome={`taglia-${prodotto.slug}`}
              id={`${idGruppo}-t-${t}`}
              valore={t}
              scelta={taglia === t}
              onScelta={() => setTaglia(t)}
            >
              <span className="dato">{t}</span>
            </Pastiglia>
          ))}
        </Gruppo>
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

      <div className="mt-6">
        <Bottone variante="primario" pieno={false} disabled={!pronto} onClick={aggiungiAlCarrello}>
          Aggiungi al carrello
        </Bottone>

        {serveTaglia && !pronto && (
          <p className="mt-3 text-xs leading-relaxed text-grigio">
            Scegli una taglia per continuare.
          </p>
        )}

        {/* `aria-live`: chi non vede lo schermo deve sapere che l'aggiunta è
            avvenuta, non solo chi guarda il riquadro comparire. */}
        <div aria-live="polite" className="mt-4">
          {aggiunto && (
            <div className="border filetto bg-nero-2 p-3">
              <p className="etichetta text-bianco">Aggiunto al carrello</p>
              <Link
                href="/carrello"
                className="etichetta tattile mt-2 inline-block text-grigio underline underline-offset-4 transition-colors duration-[var(--durata-istantanea)] hover:text-bianco"
              >
                Vai al carrello →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Gruppo({
  legenda,
  className = '',
  children,
}: {
  legenda: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className={`border-0 p-0 ${className}`}>
      <legend className="etichetta text-grigio">{legenda}</legend>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Pastiglia({
  nome,
  id,
  valore,
  scelta,
  onScelta,
  children,
}: {
  nome: string;
  id: string;
  valore: string;
  scelta: boolean;
  onScelta: () => void;
  children: React.ReactNode;
}) {
  return (
    <span>
      <input
        type="radio"
        id={id}
        name={nome}
        value={valore}
        checked={scelta}
        onChange={onScelta}
        className="peer sr-only"
      />
      <label
        htmlFor={id}
        className={
          'etichetta flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2.5 border px-3 ' +
          'transition-colors duration-[var(--durata-istantanea)] ' +
          'peer-focus-visible:outline peer-focus-visible:outline-2 ' +
          'peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lime ' +
          (scelta
            ? 'border-bianco text-bianco'
            : 'border-linea text-grigio hover:border-bianco/40')
        }
      >
        {children}
      </label>
    </span>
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
