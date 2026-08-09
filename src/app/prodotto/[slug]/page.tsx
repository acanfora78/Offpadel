import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { TabellaDati } from '@/components/TabellaDati';
import { ScomposizionePrezzo } from '@/components/ScomposizionePrezzo';
import { ContatorePreordini } from '@/components/ContatorePreordini';
import { SelettoreAcquisto } from '@/components/SelettoreAcquisto';
import { ModuloListaAttesa } from '@/components/ModuloListaAttesa';
import { leggiContatore } from '@/lib/preordini';
import {
  CATALOGO,
  prodottoPerSlug,
  formattaPrezzo,
  formattaDataConsegna,
  ORDINE_MINIMO_CENTESIMI,
  GIORNI_CONSEGNA_PREORDINE,
  IMMAGINI_SONO_RENDER,
} from '@/lib/catalog';

/**
 * Scheda prodotto.
 *
 * Tutto ciò che cambia fra i due stati passa da `prodotto.stato`: il blocco
 * d'acquisto diventa il modulo di lista d'attesa, il prezzo diventa indicativo,
 * il contatore sparisce. Nient'altro. Spostare uno slug da `preorder` a
 * `waitlist` in `catalog.ts` cambia questa pagina senza toccare una riga qui.
 *
 * È anche l'unico punto del sito con un movimento orchestrato: la rivelazione
 * in ingresso. Nessun altro blocco si anima, e niente si anima allo scroll.
 */

export function generateStaticParams() {
  return CATALOGO.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const prodotto = prodottoPerSlug(slug);
  if (!prodotto) return {};
  return {
    title: prodotto.nome,
    description: prodotto.descrizioneBreve,
  };
}

export default async function PaginaProdotto({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const prodotto = prodottoPerSlug(slug);
  if (!prodotto) notFound();

  const preordine = prodotto.stato === 'preorder';
  const contatore = await leggiContatore(prodotto);
  const immagine = prodotto.immagini[0];

  return (
    <article className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
      <Link
        href="/#catalogo"
        className="etichetta tattile text-grigio transition-colors duration-[var(--durata-istantanea)] hover:text-bianco"
      >
        ← Catalogo
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
        {/* ── Immagine ─────────────────────────────────────────────────── */}
        <div className="rivelazione">
          <div className="relative aspect-square w-full overflow-hidden border filetto bg-nero-2">
            {immagine && (
              <Image
                src={immagine.src}
                alt={immagine.alt}
                width={immagine.larghezza}
                height={immagine.altezza}
                sizes="(max-width: 1024px) 100vw, 480px"
                priority
                className="size-full object-contain"
              />
            )}
          </div>

          {IMMAGINI_SONO_RENDER && (
            <p className="mt-3 text-xs leading-relaxed text-grigio">
              Immagine di render, non fotografia del prodotto finito.
            </p>
          )}
        </div>

        {/* ── Informazioni e azione ────────────────────────────────────── */}
        <div className="rivelazione" style={{ animationDelay: '90ms' }}>
          <Logo sotto={prodotto.categoria} className="text-2xl" />

          <h1 className="font-display mt-6 text-3xl font-bold italic leading-tight sm:text-4xl">
            {prodotto.nome}
          </h1>

          {prodotto.claim && (
            <p className="etichetta mt-3 text-grigio">{prodotto.claim}</p>
          )}

          <p className="dato mt-6 text-2xl text-bianco">
            {formattaPrezzo(prodotto.prezzoCentesimi)}
            {!preordine && (
              <span className="etichetta ml-3 align-middle text-grigio">
                prezzo indicativo
              </span>
            )}
          </p>

          <p className="mt-5 max-w-prose text-sm leading-relaxed text-grigio">
            {prodotto.descrizioneBreve}
          </p>

          {/* Obbligo di legge: il termine di consegna va dichiarato in scheda.
              Compare anche nel carrello, nel checkout e nell'email di conferma. */}
          {preordine && (
            <dl className="dato mt-8 grid grid-cols-1 gap-px border filetto bg-linea sm:grid-cols-2">
              <div className="bg-nero p-3">
                <dt className="etichetta text-grigio">Consegna entro</dt>
                <dd className="mt-1 text-sm text-bianco">{formattaDataConsegna()}</dd>
              </div>
              <div className="bg-nero p-3">
                <dt className="etichetta text-grigio">Spedizione</dt>
                <dd className="mt-1 text-sm text-bianco">
                  Inclusa · min {formattaPrezzo(ORDINE_MINIMO_CENTESIMI)}
                </dd>
              </div>
            </dl>
          )}

          {preordine && (
            <ContatorePreordini
              current={contatore.current}
              target={contatore.target}
              className="mt-8"
            />
          )}

          <div className="mt-8">
            {preordine ? (
              <SelettoreAcquisto prodotto={prodotto} />
            ) : (
              <ModuloListaAttesa prodotto={prodotto} />
            )}
          </div>
        </div>
      </div>

      {/* ── Dati ─────────────────────────────────────────────────────────── */}
      <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-14">
        <section aria-labelledby="specifiche">
          <h2 id="specifiche" className="etichetta text-bianco">
            Specifiche
          </h2>
          <TabellaDati specifiche={prodotto.specifiche} className="mt-4" />
        </section>

        <div className="flex flex-col gap-12">
          {prodotto.caratteristiche.length > 0 && (
            <section aria-labelledby="caratteristiche">
              <h2 id="caratteristiche" className="etichetta text-bianco">
                Caratteristiche
              </h2>
              <ul className="mt-4 border-t filetto">
                {prodotto.caratteristiche.map((c) => (
                  <li key={c.titolo} className="border-b filetto py-3">
                    <p className="text-sm text-bianco">{c.titolo}</p>
                    <p className="mt-1 text-sm leading-relaxed text-grigio">{c.dettaglio}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Il blocco che vale più di tutti. Non compare sui prodotti non
              ancora quotati: meglio assente che con numeri inventati. */}
          <ScomposizionePrezzo prodotto={prodotto} />
        </div>
      </div>

      {preordine && (
        <p className="mt-12 max-w-prose text-xs leading-relaxed text-grigio">
          Preordine: il pagamento avviene subito e la produzione parte dopo la
          raccolta degli ordini. La consegna è dichiarata entro{' '}
          {GIORNI_CONSEGNA_PREORDINE} giorni dall’ordine. Hai 14 giorni di diritto
          di recesso dalla consegna.
        </p>
      )}
    </article>
  );
}
