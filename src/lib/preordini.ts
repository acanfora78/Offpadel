import { inArray } from 'drizzle-orm';
import { getDb, dbConfigurato, preorderCounters } from './db';
import { CATALOGO, type Prodotto } from './catalog';

/**
 * Lettura dei contatori di preordine.
 *
 * `current` lo scrive SOLO il webhook Stripe. Qui si legge e basta: nessun
 * percorso di questo file può incrementare nulla, ed è voluto.
 *
 * Degradazione: finché non esiste un database — o se una query fallisce — i
 * contatori tornano a zero invece di far cadere la pagina. Un catalogo che si
 * vede con `0 / 300 prenotati` vende; un catalogo che va in errore no. È l'unico
 * punto del progetto dove ingoiare un errore è la scelta giusta, perché il dato
 * è informativo e non entra in nessun calcolo di prezzo.
 */

export type Contatore = {
  current: number;
  target: number;
};

/** Contatori per slug. Gli slug assenti dalla tabella tornano a `current: 0`. */
export async function leggiContatori(
  prodotti: readonly Prodotto[] = CATALOGO,
): Promise<Record<string, Contatore>> {
  const base: Record<string, Contatore> = {};
  for (const p of prodotti) {
    base[p.slug] = { current: 0, target: p.targetPreordini };
  }

  if (!dbConfigurato() || prodotti.length === 0) return base;

  try {
    const righe = await getDb()
      .select()
      .from(preorderCounters)
      .where(
        inArray(
          preorderCounters.productSlug,
          prodotti.map((p) => p.slug),
        ),
      );

    for (const r of righe) {
      if (base[r.productSlug]) {
        /* Il target autorevole resta quello del catalogo: è lì che si decide
           quanto produrre. La riga in tabella serve solo a portare `current`. */
        base[r.productSlug].current = r.current;
      }
    }
  } catch (errore) {
    console.error('[preordini] lettura contatori fallita, mostro zero:', errore);
  }

  return base;
}

export async function leggiContatore(prodotto: Prodotto): Promise<Contatore> {
  const tutti = await leggiContatori([prodotto]);
  return tutti[prodotto.slug];
}
