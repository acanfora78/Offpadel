import {
  CATALOGO,
  prodottoPerSlug,
  varianteValida,
  tagliaValida,
  ORDINE_MINIMO_CENTESIMI,
  type Prodotto,
} from './catalog';

/**
 * Carrello, persistente in localStorage.
 *
 * ⚠ Il carrello NON contiene prezzi. Mai.
 *
 * Salva soltanto slug, variante, taglia e quantità. Ogni importo mostrato viene
 * ricalcolato leggendo `catalog.ts`, e la Checkout Session verrà costruita allo
 * stesso modo lato server. È la stessa regola che rende impossibile modificare
 * l'importo addebitato manomettendo il client, applicata già al primo anello:
 * se un prezzo non è mai stato scritto qui, non c'è niente da falsificare.
 *
 * Conseguenza voluta: se un prezzo cambia in catalogo mentre un carrello è
 * fermo nel browser di qualcuno, alla riapertura vedrà il prezzo nuovo. È il
 * comportamento corretto — il prezzo si congela al pagamento, non prima.
 */

export type RigaCarrello = {
  slug: string;
  variante: string | null;
  taglia: string | null;
  qty: number;
};

/* La versione nella chiave evita che un carrello salvato con una forma vecchia
   venga letto come valido dopo un cambio di struttura. */
const CHIAVE = 'off-padel:carrello:v1';
const QTA_MAX = 10;

/** Riferimento stabile: `useSyncExternalStore` cicla all'infinito senza. */
const VUOTO: readonly RigaCarrello[] = Object.freeze([]);

/* ═══════════════════════════════════════════════════════════════════════════
   IDENTITÀ DI RIGA
   ═══════════════════════════════════════════════════════════════════════════ */

/** Due righe sono la stessa se coincidono prodotto, variante e taglia. */
export function chiaveRiga(r: Pick<RigaCarrello, 'slug' | 'variante' | 'taglia'>): string {
  return `${r.slug}|${r.variante ?? ''}|${r.taglia ?? ''}`;
}

/* ═══════════════════════════════════════════════════════════════════════════
   LETTURA E VALIDAZIONE
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Una riga sopravvive solo se il catalogo la conferma ancora.
 *
 * Un carrello può restare fermo per settimane: nel frattempo un prodotto può
 * sparire, cambiare varianti o passare in lista d'attesa. Righe non più valide
 * vengono scartate in silenzio, perché l'alternativa è un carrello che manda in
 * errore il checkout senza spiegare perché.
 */
function rigaValida(r: unknown): r is RigaCarrello {
  if (typeof r !== 'object' || r === null) return false;
  const c = r as Record<string, unknown>;

  if (typeof c.slug !== 'string') return false;
  if (c.variante !== null && typeof c.variante !== 'string') return false;
  if (c.taglia !== null && typeof c.taglia !== 'string') return false;
  if (typeof c.qty !== 'number' || !Number.isInteger(c.qty) || c.qty < 1) return false;

  const p = prodottoPerSlug(c.slug);
  if (!p || p.stato !== 'disponibile') return false;
  if (!varianteValida(p, c.variante as string | null)) return false;
  if (!tagliaValida(p, c.taglia as string | null)) return false;

  return true;
}

function leggiDaStorage(): readonly RigaCarrello[] {
  if (typeof window === 'undefined') return VUOTO;
  try {
    const grezzo = window.localStorage.getItem(CHIAVE);
    if (!grezzo) return VUOTO;
    const dati: unknown = JSON.parse(grezzo);
    if (!Array.isArray(dati)) return VUOTO;

    const buone = dati
      .filter(rigaValida)
      .map((r) => ({ ...r, qty: Math.min(r.qty, QTA_MAX) }));

    return buone.length > 0 ? Object.freeze(buone) : VUOTO;
  } catch {
    /* JSON rotto o localStorage negato (navigazione privata su alcuni browser):
       un carrello vuoto è meglio di una pagina che non si apre. */
    return VUOTO;
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   STORE
   ═══════════════════════════════════════════════════════════════════════════ */

let cache: readonly RigaCarrello[] | null = null;
const ascoltatori = new Set<() => void>();
let ascoltoStorage = false;

function notifica() {
  for (const a of ascoltatori) a();
}

/** `useSyncExternalStore` si aggancia qui. Sincronizza anche fra schede aperte. */
export function sottoscrivi(ascoltatore: () => void): () => void {
  ascoltatori.add(ascoltatore);

  if (!ascoltoStorage && typeof window !== 'undefined') {
    ascoltoStorage = true;
    window.addEventListener('storage', (e) => {
      if (e.key === CHIAVE) {
        cache = null;
        notifica();
      }
    });
  }

  return () => {
    ascoltatori.delete(ascoltatore);
  };
}

export function istantanea(): readonly RigaCarrello[] {
  if (cache === null) cache = leggiDaStorage();
  return cache;
}

/** Sul server il carrello è sempre vuoto: vive nel browser. */
export function istantaneaServer(): readonly RigaCarrello[] {
  return VUOTO;
}

function scrivi(righe: readonly RigaCarrello[]) {
  cache = righe.length > 0 ? Object.freeze([...righe]) : VUOTO;
  try {
    if (righe.length > 0) {
      window.localStorage.setItem(CHIAVE, JSON.stringify(cache));
    } else {
      window.localStorage.removeItem(CHIAVE);
    }
  } catch {
    /* Storage pieno o negato: il carrello resta in memoria per questa sessione
       invece di far fallire l'aggiunta. */
  }
  notifica();
}

/* ═══════════════════════════════════════════════════════════════════════════
   AZIONI
   ═══════════════════════════════════════════════════════════════════════════ */

export function aggiungi(riga: RigaCarrello): void {
  const k = chiaveRiga(riga);
  const righe = [...istantanea()];
  const i = righe.findIndex((r) => chiaveRiga(r) === k);

  if (i >= 0) {
    righe[i] = { ...righe[i], qty: Math.min(QTA_MAX, righe[i].qty + riga.qty) };
  } else {
    righe.push({ ...riga, qty: Math.min(QTA_MAX, riga.qty) });
  }
  scrivi(righe);
}

export function cambiaQuantita(chiave: string, qty: number): void {
  if (qty < 1) return rimuovi(chiave);
  scrivi(
    istantanea().map((r) =>
      chiaveRiga(r) === chiave ? { ...r, qty: Math.min(QTA_MAX, qty) } : r,
    ),
  );
}

export function rimuovi(chiave: string): void {
  scrivi(istantanea().filter((r) => chiaveRiga(r) !== chiave));
}

export function svuota(): void {
  scrivi([]);
}

/* ═══════════════════════════════════════════════════════════════════════════
   DERIVATI
   ═══════════════════════════════════════════════════════════════════════════ */

export type RigaRisolta = {
  chiave: string;
  riga: RigaCarrello;
  prodotto: Prodotto;
  /* Ricalcolato dal catalogo a ogni lettura, non memorizzato. */
  prezzoUnitarioCentesimi: number;
  totaleRigaCentesimi: number;
};

/** Unisce le righe salvate col catalogo. L'unico posto dove nascono gli importi. */
export function risolvi(righe: readonly RigaCarrello[]): RigaRisolta[] {
  const risolte: RigaRisolta[] = [];
  for (const riga of righe) {
    const prodotto = prodottoPerSlug(riga.slug);
    if (!prodotto) continue;
    risolte.push({
      chiave: chiaveRiga(riga),
      riga,
      prodotto,
      prezzoUnitarioCentesimi: prodotto.prezzoCentesimi,
      totaleRigaCentesimi: prodotto.prezzoCentesimi * riga.qty,
    });
  }
  return risolte;
}

export function totaleCentesimi(risolte: readonly RigaRisolta[]): number {
  return risolte.reduce((s, r) => s + r.totaleRigaCentesimi, 0);
}

export function numeroPezzi(righe: readonly RigaCarrello[]): number {
  return righe.reduce((s, r) => s + r.qty, 0);
}

/**
 * Quanto manca all'ordine minimo, e cosa suggerire per arrivarci.
 *
 * L'overgrip 3-pack costa meno del minimo: è voluto, spinge all'abbinamento.
 * Il carrello deve però rendere evidente cosa aggiungere, mai limitarsi a
 * bloccare — un blocco senza via d'uscita è un ordine perso.
 */
export function suggerimenti(
  mancanteCentesimi: number,
  righe: readonly RigaCarrello[],
  quanti = 3,
): Prodotto[] {
  if (mancanteCentesimi <= 0) return [];
  const giaDentro = new Set(righe.map((r) => r.slug));

  return CATALOGO.filter((p) => p.stato === 'disponibile' && !giaDentro.has(p.slug))
    /* Prima quelli che da soli chiudono il divario, dal più economico: chi deve
       aggiungere €17 non vuole vedersi proporre la borsa da €79,90. */
    .sort((a, b) => {
      const aBasta = a.prezzoCentesimi >= mancanteCentesimi;
      const bBasta = b.prezzoCentesimi >= mancanteCentesimi;
      if (aBasta !== bBasta) return aBasta ? -1 : 1;
      return a.prezzoCentesimi - b.prezzoCentesimi;
    })
    .slice(0, quanti);
}

export function mancaAlMinimo(totale: number): number {
  return Math.max(0, ORDINE_MINIMO_CENTESIMI - totale);
}
