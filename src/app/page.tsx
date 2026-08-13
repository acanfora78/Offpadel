import { Logo } from '@/components/Logo';
import { Bottone } from '@/components/Bottone';
import { CartaProdotto } from '@/components/CartaProdotto';
import { TAGLINE } from '@/lib/brand';
import {
  CATALOGO,
  prodottiPerStato,
  terminiConsegna,
  formattaPrezzo,
  ORDINE_MINIMO_CENTESIMI,
  IMMAGINI_SONO_RENDER,
} from '@/lib/catalog';

/**
 * Home.
 *
 * Un solo compito: portare al catalogo. L'obiettivo dichiarato è 60 ordini in
 * 20 giorni, e ogni schermata che il visitatore attraversa senza vedere un
 * prodotto è una schermata che allontana da quel numero. Niente carosello,
 * niente popup, niente rotella sconto.
 */

export default function Home() {
  const disponibili = prodottiPerStato('disponibile');
  const attesa = prodottiPerStato('waitlist');

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
        <Logo sotto="PADEL" className="text-5xl sm:text-7xl" />

        <p className="etichetta mt-8 text-grigio">{TAGLINE}</p>

        <h1 className="font-display mt-8 max-w-2xl text-3xl font-bold italic leading-[1.05] sm:text-5xl">
          Attrezzatura da padel, pronta a partire.
        </h1>

        <p className="mt-6 max-w-prose text-sm leading-relaxed text-grigio sm:text-base">
          Tutto quello che vedi è a magazzino e parte entro{' '}
          <span className="dato text-bianco">{terminiConsegna()}</span>. Diciamo
          quanto costa produrre ogni pezzo, su ogni scheda.
        </p>

        <dl className="dato mt-10 grid max-w-lg grid-cols-1 gap-px border filetto bg-linea sm:grid-cols-2">
          <div className="bg-nero p-4">
            <dt className="etichetta text-grigio">Consegna</dt>
            <dd className="mt-1 text-sm text-bianco">{terminiConsegna()}</dd>
          </div>
          <div className="bg-nero p-4">
            <dt className="etichetta text-grigio">Spedizione</dt>
            <dd className="mt-1 text-sm text-bianco">
              Inclusa · minimo {formattaPrezzo(ORDINE_MINIMO_CENTESIMI)}
            </dd>
          </div>
        </dl>

        <div className="mt-10">
          <Bottone href="#catalogo" variante="primario">
            Vedi il catalogo
          </Bottone>
        </div>
      </section>

      {/* ── Catalogo ─────────────────────────────────────────────────────── */}
      <section id="catalogo" className="border-t filetto">
        <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
          <h2 className="etichetta text-bianco">Catalogo</h2>
          <p className="mt-2 max-w-prose text-sm text-grigio">
            {CATALOGO.length} prodotti. Spedizione inclusa in tutta Italia.
          </p>
        </div>

        <Griglia>
          {disponibili.map((p) => (
            <li key={p.slug}>
              <CartaProdotto prodotto={p} />
            </li>
          ))}
        </Griglia>
      </section>

      {/* Compare da sola quando un prodotto passa in lista d'attesa: oggi è
          vuota, e una sezione vuota non deve occupare spazio. */}
      {attesa.length > 0 && (
        <section className="border-t filetto">
          <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
            <h2 className="etichetta text-bianco">Lista d’attesa</h2>
            <p className="mt-2 max-w-prose text-sm text-grigio">
              Non ancora disponibili. Lascia la tua email e ti avvisiamo appena
              tornano.
            </p>
          </div>

          <Griglia>
            {attesa.map((p) => (
              <li key={p.slug}>
                <CartaProdotto prodotto={p} />
              </li>
            ))}
          </Griglia>
        </section>
      )}

      {/* Dichiarazione sui render. Un cliente che riceve un prodotto diverso
          dall'immagine ha diritto al rimborso: dirlo prima costa meno. */}
      {IMMAGINI_SONO_RENDER && (
        <section className="border-t filetto">
          <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
            <p className="max-w-prose text-xs leading-relaxed text-grigio">
              Le immagini di questo catalogo sono render di produzione, non
              fotografie. Le sostituiremo con foto dei prodotti reali appena
              disponibili.
            </p>
          </div>
        </section>
      )}
    </>
  );
}

/** Griglia a filetti: le linee sono lo sfondo, le celle ci stanno sopra. */
function Griglia({ children }: { children: React.ReactNode }) {
  return (
    <div className="border-t filetto">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <ul className="grid grid-cols-2 gap-px bg-linea sm:grid-cols-3 lg:grid-cols-4">
          {children}
        </ul>
      </div>
    </div>
  );
}
