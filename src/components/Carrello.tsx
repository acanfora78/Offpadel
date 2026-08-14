'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Bottone } from './Bottone';
import { useCarrello } from '@/lib/useCarrello';
import {
  risolvi,
  totaleCentesimi,
  cambiaQuantita,
  rimuovi,
  mancaAlMinimo,
  suggerimenti,
  numeroPezzi,
} from '@/lib/carrello';
import {
  formattaPrezzo,
  terminiConsegna,
  ORDINE_MINIMO_CENTESIMI,
} from '@/lib/catalog';

/**
 * Carrello.
 *
 * Due cose che il brief chiede esplicitamente e che qui sono la struttura,
 * non un dettaglio:
 *
 * 1. L'ordine minimo si comunica come vantaggio e con una via d'uscita. Sotto
 *    soglia non si mostra un blocco: si dice quanto manca e si propone cosa
 *    aggiungere. L'overgrip 3-pack costa meno del minimo apposta, e un
 *    carrello che si limitasse a rifiutare sarebbe un ordine perso.
 * 2. Il termine di consegna compare anche qui, come in scheda, nel checkout e
 *    nell'email. È obbligo di legge in tutti e quattro i punti.
 *
 * Nessun importo arriva da localStorage: `risolvi()` li ricalcola dal catalogo.
 */

export function Carrello() {
  const righe = useCarrello();
  const risolte = risolvi(righe);
  const totale = totaleCentesimi(risolte);
  const manca = mancaAlMinimo(totale);
  const daAggiungere = suggerimenti(manca, righe);
  const pezzi = numeroPezzi(righe);

  if (risolte.length === 0) return <Vuoto />;

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_20rem] lg:gap-14">
      {/* ── Righe ────────────────────────────────────────────────────────── */}
      <section aria-labelledby="righe">
        <h2 id="righe" className="etichetta text-grigio">
          {pezzi} {pezzi === 1 ? 'articolo' : 'articoli'}
        </h2>

        <ul className="mt-4 border-t filetto">
          {risolte.map(({ chiave, riga, prodotto, totaleRigaCentesimi }) => {
            const immagine = prodotto.immagini[0];
            const variante = prodotto.varianti.find((v) => v.id === riga.variante);

            return (
              <li key={chiave} className="flex gap-4 border-b filetto py-4">
                <Link
                  href={`/prodotto/${prodotto.slug}`}
                  className="shrink-0"
                  tabIndex={-1}
                  aria-hidden
                >
                  {immagine && (
                    <Image
                      src={immagine.src}
                      alt=""
                      width={immagine.larghezza}
                      height={immagine.altezza}
                      sizes="80px"
                      className="size-20 object-contain"
                    />
                  )}
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <Link
                    href={`/prodotto/${prodotto.slug}`}
                    className="text-sm leading-snug text-bianco transition-colors duration-[var(--durata-istantanea)] hover:text-grigio"
                  >
                    {prodotto.nome}
                  </Link>

                  {(variante || riga.taglia) && (
                    <p className="etichetta mt-1 text-grigio">
                      {[variante?.nome, riga.taglia].filter(Boolean).join(' · ')}
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                    <div className="flex items-center border filetto">
                      <Passo
                        segno="−"
                        etichetta={`Riduci la quantità di ${prodotto.nome}`}
                        onClick={() => cambiaQuantita(chiave, riga.qty - 1)}
                      />
                      <span className="dato w-8 text-center text-sm text-bianco">
                        {riga.qty}
                      </span>
                      <Passo
                        segno="+"
                        etichetta={`Aumenta la quantità di ${prodotto.nome}`}
                        disabilitato={riga.qty >= 10}
                        onClick={() => cambiaQuantita(chiave, riga.qty + 1)}
                      />
                    </div>

                    <p className="dato text-sm text-bianco">
                      {formattaPrezzo(totaleRigaCentesimi)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => rimuovi(chiave)}
                  aria-label={`Rimuovi ${prodotto.nome} dal carrello`}
                  className="dato size-11 shrink-0 self-start text-grigio transition-colors duration-[var(--durata-istantanea)] hover:text-bianco"
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ── Riepilogo ────────────────────────────────────────────────────── */}
      <section aria-labelledby="riepilogo" className="lg:sticky lg:top-24 lg:self-start">
        <h2 id="riepilogo" className="etichetta text-grigio">
          Riepilogo
        </h2>

        <dl className="dato mt-4 border-t filetto text-sm">
          <Riga voce="Articoli" valore={formattaPrezzo(totale)} />
          <Riga voce="Spedizione" valore="Inclusa" />
          <div className="flex items-baseline justify-between gap-4 border-b filetto py-3">
            <dt className="etichetta text-bianco">Totale</dt>
            <dd className="text-base text-bianco">{formattaPrezzo(totale)}</dd>
          </div>
        </dl>

        <p className="dato mt-4 text-xs leading-relaxed text-grigio">
          Consegna {terminiConsegna()} dalla conferma dell’ordine.
        </p>

        {manca > 0 ? (
          <SottoMinimo manca={manca} suggeriti={daAggiungere} />
        ) : (
          <div className="mt-6">
            <Bottone variante="primario" pieno disabled>
              Vai al pagamento
            </Bottone>
            <p className="mt-3 text-xs leading-relaxed text-grigio">
              Il pagamento arriva col prossimo passo di sviluppo.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   SOTTO L'ORDINE MINIMO
   ═══════════════════════════════════════════════════════════════════════════ */

function SottoMinimo({
  manca,
  suggeriti,
}: {
  manca: number;
  suggeriti: ReturnType<typeof suggerimenti>;
}) {
  const percentuale = Math.min(
    100,
    ((ORDINE_MINIMO_CENTESIMI - manca) / ORDINE_MINIMO_CENTESIMI) * 100,
  );

  return (
    <div className="mt-6 border filetto bg-nero-2 p-4">
      {/* Detto come vantaggio: quanto manca alla spedizione inclusa, non
          quanto manca perché il pulsante si sblocchi. */}
      <p className="text-sm leading-relaxed text-bianco">
        Aggiungi <span className="dato">{formattaPrezzo(manca)}</span> e la
        spedizione è inclusa.
      </p>

      <div
        role="img"
        aria-label={`Mancano ${formattaPrezzo(manca)} all’ordine minimo di ${formattaPrezzo(ORDINE_MINIMO_CENTESIMI)}`}
        className="mt-3 h-px w-full bg-linea"
      >
        <div className="h-px bg-bianco" style={{ width: `${percentuale}%` }} />
      </div>

      {suggeriti.length > 0 && (
        <>
          <p className="etichetta mt-5 text-grigio">Ci arrivi con</p>
          <ul className="mt-3 border-t filetto">
            {suggeriti.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/prodotto/${p.slug}`}
                  className="flex items-baseline justify-between gap-3 border-b filetto py-2.5 text-sm transition-colors duration-[var(--durata-istantanea)] hover:bg-nero"
                >
                  <span className="min-w-0 text-bianco">{p.nome}</span>
                  <span className="dato shrink-0 text-grigio">
                    {formattaPrezzo(p.prezzoCentesimi)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="mt-4 text-xs leading-relaxed text-grigio">
        Ordine minimo {formattaPrezzo(ORDINE_MINIMO_CENTESIMI)}, spedizione
        sempre a nostro carico.
      </p>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   PEZZI
   ═══════════════════════════════════════════════════════════════════════════ */

function Vuoto() {
  return (
    <div className="max-w-prose">
      <p className="text-sm leading-relaxed text-grigio">
        Il carrello è vuoto. Spedizione sempre inclusa, ordine minimo{' '}
        <span className="dato text-bianco">
          {formattaPrezzo(ORDINE_MINIMO_CENTESIMI)}
        </span>
        .
      </p>
      <div className="mt-6">
        <Bottone href="/#catalogo" variante="primario">
          Vedi il catalogo
        </Bottone>
      </div>
    </div>
  );
}

function Riga({ voce, valore }: { voce: string; valore: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b filetto py-3">
      <dt className="etichetta text-grigio">{voce}</dt>
      <dd className="text-bianco">{valore}</dd>
    </div>
  );
}

function Passo({
  segno,
  etichetta,
  disabilitato = false,
  onClick,
}: {
  segno: string;
  etichetta: string;
  disabilitato?: boolean;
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
