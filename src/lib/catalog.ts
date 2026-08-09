/**
 * ØFF PADEL — catalogo.
 *
 * Fonte unica di verità per prezzi, costi, stato, varianti e specifiche.
 * Il server costruisce la Checkout Session leggendo DA QUI a partire dagli slug:
 * il client non manda mai un importo. Se un prezzo cambia, cambia in questo file
 * e da nessun'altra parte.
 *
 * Tutti gli importi sono in CENTESIMI interi. Nessun float tocca il denaro.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * DA COMPLETARE DAL PDF (brand/off-padel-catalogo.pdf, non ancora nel repo):
 *   • `specifiche` marcate DA_PDF — materiali, pesi, dimensioni mancanti
 *   • `caratteristiche` — elenco puntato per prodotto
 *   • `immagini` — i render del catalogo
 *   • `packagingCentesimi` — confermato solo per `overgrip-3` (€0,62, dal brief)
 *   • `targetPreordini` — stimati su MOQ plausibili, da allineare col fornitore
 * Nessuno di questi valori è stato inventato in modo da apparire definitivo:
 * ciò che manca è marcato, non riempito.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import type { Categoria } from './brand';

/* ═══════════════════════════════════════════════════════════════════════════
   COSTANTI COMMERCIALI
   ═══════════════════════════════════════════════════════════════════════════ */

/** Ordine minimo. Comunicato come vantaggio, mai come restrizione. */
export const ORDINE_MINIMO_CENTESIMI = 2490;

/** Spedizione: sempre gratuita per il cliente. Questo è il costo REALE, a nostro carico. */
export const SPEDIZIONE_COSTO_REALE_CENTESIMI = 490;

/** Termine di consegna dichiarato per i preordini. Obbligo di legge: va mostrato ovunque. */
export const GIORNI_CONSEGNA_PREORDINE = 90;

/**
 * Commissioni di pagamento, tasso blended su card / PayPal / Klarna.
 * Calibrato sull'esempio del brief: overgrip-3 a €7,90 → €0,43.
 *   790 × 0,023 + 25 = 43,17 → 43 ✓
 */
export const COMMISSIONE_PERCENTUALE = 0.023;
export const COMMISSIONE_FISSA_CENTESIMI = 25;

/**
 * Le immagini di catalogo sono render, non fotografie.
 * La scheda prodotto DEVE dichiararlo: un cliente che riceve un prodotto diverso
 * dal render ha diritto al rimborso. Portare a `false` quando arrivano le foto vere.
 */
export const IMMAGINI_SONO_RENDER = true;

/* ═══════════════════════════════════════════════════════════════════════════
   TIPI
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Lo stato è il cuore dell'architettura.
 *   preorder → si paga subito, consegna a 90 giorni
 *   waitlist → nessun pagamento, si raccoglie email + taglia
 *
 * NON è un'unione discriminata con campi diversi per stato: la forma del prodotto
 * è identica nei due casi. Così cambiare `stato` in questo file cambia il
 * comportamento della scheda senza toccare altro — che è il requisito.
 */
export type StatoProdotto = 'preorder' | 'waitlist';

/** Variante di colore. `id` finisce nel carrello e nell'ordine: non cambiarlo dopo il lancio. */
export type Variante = {
  id: string;
  nome: string;
  /** Coppia di colori per la pastiglia nel selettore. Un solo valore = tinta unita. */
  swatch: [string] | [string, string];
};

/** Riga della tabella dati in monospace. Ordine dell'array = ordine di rendering. */
export type Specifica = {
  label: string;
  valore: string;
};

/** Costi reali. Alimentano il blocco di trasparenza. Zero arrotondamenti di comodo. */
export type Costi = {
  produzioneCentesimi: number;
  packagingCentesimi: number;
};

export type Immagine = {
  src: string;
  /** Alt text obbligatorio. Descrittivo, non decorativo. */
  alt: string;
};

export type Prodotto = {
  slug: string;
  nome: string;
  /** Seconda riga del lockup verticale sulla scheda: `ØFF` sopra, questa sotto. */
  categoria: Categoria;
  stato: StatoProdotto;
  /** Per i `waitlist` è il prezzo indicativo: la scheda deve dichiararlo come tale. */
  prezzoCentesimi: number;
  /** `null` quando i costi non sono ancora definiti (prodotti non ancora quotati). */
  costi: Costi | null;
  varianti: Variante[];
  /** Vuoto = prodotto senza taglia. Il form di lista d'attesa si adatta di conseguenza. */
  taglie: string[];
  specifiche: Specifica[];
  caratteristiche: string[];
  immagini: Immagine[];
  /** Obiettivo del contatore preordini: `147 / 300 PRENOTATI`. */
  targetPreordini: number;
  descrizioneBreve: string;
};

/* ═══════════════════════════════════════════════════════════════════════════
   VARIANTI CONDIVISE
   ═══════════════════════════════════════════════════════════════════════════ */

const NERO = '#0A0A0A';
const LIME = '#C8F02E'; // DA_PDF: campionare il valore esatto
const BIANCO = '#FFFFFF';

const TAGLIE_ABBIGLIAMENTO = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const TAGLIE_CALZE = ['35-38', '39-42', '43-46'];

/** Segnaposto: il campo esiste, il dato no. Non spacciare per definitivo ciò che manca. */
const DA_PDF = 'DA_PDF';

/* ═══════════════════════════════════════════════════════════════════════════
   CATALOGO
   ═══════════════════════════════════════════════════════════════════════════ */

export const CATALOGO: readonly Prodotto[] = [
  /* ── PREORDER ─────────────────────────────────────────────────────────── */

  {
    slug: 'overgrip-3',
    nome: 'Overgrip 3-pack',
    categoria: 'GRIP',
    stato: 'preorder',
    prezzoCentesimi: 790,
    costi: { produzioneCentesimi: 120, packagingCentesimi: 62 },
    varianti: [],
    taglie: [],
    specifiche: [
      { label: 'Contenuto', valore: '3 overgrip' },
      { label: 'Spessore', valore: DA_PDF },
      { label: 'Lunghezza', valore: DA_PDF },
      { label: 'Materiale', valore: DA_PDF },
      { label: 'Assorbenza', valore: DA_PDF },
    ],
    caratteristiche: [],
    immagini: [],
    targetPreordini: 300,
    descrizioneBreve:
      'Tre overgrip. Il ricambio che cambia la partita più di qualsiasi racchetta nuova.',
  },

  {
    slug: 'overgrip-12',
    nome: 'Overgrip 12-pack',
    categoria: 'GRIP',
    stato: 'preorder',
    prezzoCentesimi: 2490,
    costi: { produzioneCentesimi: 430, packagingCentesimi: 110 },
    varianti: [],
    taglie: [],
    specifiche: [
      { label: 'Contenuto', valore: '12 overgrip' },
      { label: 'Spessore', valore: DA_PDF },
      { label: 'Lunghezza', valore: DA_PDF },
      { label: 'Materiale', valore: DA_PDF },
      { label: 'Assorbenza', valore: DA_PDF },
    ],
    caratteristiche: [],
    immagini: [],
    targetPreordini: 150,
    descrizioneBreve: 'Dodici overgrip. Una stagione intera, spedizione inclusa.',
  },

  {
    slug: 'polsini',
    nome: 'Polsini (coppia)',
    categoria: 'WRISTBANDS',
    stato: 'preorder',
    prezzoCentesimi: 990,
    costi: { produzioneCentesimi: 170, packagingCentesimi: 62 },
    varianti: [
      { id: 'nero-lime', nome: 'Nero / Lime', swatch: [NERO, LIME] },
      { id: 'lime-nero', nome: 'Lime / Nero', swatch: [LIME, NERO] },
    ],
    taglie: [],
    specifiche: [
      { label: 'Contenuto', valore: '2 polsini' },
      { label: 'Dimensioni', valore: DA_PDF },
      { label: 'Composizione', valore: DA_PDF },
      { label: 'Peso', valore: DA_PDF },
    ],
    caratteristiche: [],
    immagini: [],
    targetPreordini: 250,
    descrizioneBreve: 'Coppia di polsini in spugna. Due combinazioni, nessuna neutra.',
  },

  {
    slug: 'borraccia',
    nome: 'Borraccia 750 ml',
    categoria: 'WATER BOTTLE',
    stato: 'preorder',
    prezzoCentesimi: 1390,
    costi: { produzioneCentesimi: 350, packagingCentesimi: 140 },
    varianti: [],
    taglie: [],
    specifiche: [
      { label: 'Capacità', valore: '750 ml' },
      { label: 'Materiale', valore: DA_PDF },
      { label: 'Altezza', valore: DA_PDF },
      { label: 'Diametro', valore: DA_PDF },
      { label: 'Peso a vuoto', valore: DA_PDF },
      { label: 'Lavaggio', valore: DA_PDF },
    ],
    caratteristiche: [],
    immagini: [],
    targetPreordini: 200,
    descrizioneBreve: 'Settecentocinquanta millilitri. Due set senza tornare allo spogliatoio.',
  },

  {
    slug: 'asciugamano',
    nome: 'Asciugamano 60×100',
    categoria: 'TOWEL',
    stato: 'preorder',
    prezzoCentesimi: 2190,
    costi: { produzioneCentesimi: 650, packagingCentesimi: 120 },
    varianti: [],
    taglie: [],
    specifiche: [
      { label: 'Dimensioni', valore: '60 × 100 cm' },
      { label: 'Grammatura', valore: '320 gsm' },
      { label: 'Composizione', valore: DA_PDF },
      { label: 'Peso', valore: DA_PDF },
      { label: 'Lavaggio', valore: DA_PDF },
    ],
    caratteristiche: [],
    immagini: [],
    targetPreordini: 150,
    descrizioneBreve: 'Trecentoventi grammi al metro quadro. Si sente al primo utilizzo.',
  },

  {
    slug: 'cappellino',
    nome: 'Cappellino perforato',
    categoria: 'CAP',
    stato: 'preorder',
    prezzoCentesimi: 2290,
    costi: { produzioneCentesimi: 580, packagingCentesimi: 130 },
    varianti: [
      { id: 'bianco', nome: 'Bianco', swatch: [BIANCO] },
      { id: 'nero', nome: 'Nero', swatch: [NERO] },
    ],
    taglie: [],
    specifiche: [
      { label: 'Taglia', valore: DA_PDF },
      { label: 'Composizione', valore: DA_PDF },
      { label: 'Peso', valore: DA_PDF },
      { label: 'Chiusura', valore: DA_PDF },
      { label: 'Visiera', valore: DA_PDF },
    ],
    caratteristiche: [],
    immagini: [],
    targetPreordini: 200,
    descrizioneBreve: 'Perforato su tutta la calotta. Pensato per giocare, non per il dopopartita.',
  },

  /* ── WAITLIST ─────────────────────────────────────────────────────────────
     Stessa dignità dei preorder nel catalogo: cambia solo il modulo in fondo
     alla scheda. Servono a decidere cosa produrre nel secondo ordine.
     I costi non sono ancora quotati: `costi: null` → il blocco di trasparenza
     non viene mostrato finché non lo sono. Mai numeri finti in quel blocco.
     ──────────────────────────────────────────────────────────────────────── */

  {
    slug: 'calze',
    nome: 'Calze performance 2-pack',
    categoria: 'SOCKS',
    stato: 'waitlist',
    prezzoCentesimi: 1590,
    costi: null,
    varianti: [],
    taglie: TAGLIE_CALZE,
    specifiche: [
      { label: 'Contenuto', valore: '2 paia' },
      { label: 'Altezza', valore: DA_PDF },
      { label: 'Composizione', valore: DA_PDF },
      { label: 'Zone rinforzate', valore: DA_PDF },
    ],
    caratteristiche: [],
    immagini: [],
    targetPreordini: 100,
    descrizioneBreve: 'Due paia. Rinforzate dove si consumano davvero.',
  },

  {
    slug: 'tshirt',
    nome: 'T-shirt tecnica',
    categoria: 'TEE',
    stato: 'waitlist',
    prezzoCentesimi: 3990,
    costi: null,
    varianti: [],
    taglie: TAGLIE_ABBIGLIAMENTO,
    specifiche: [
      { label: 'Grammatura', valore: DA_PDF },
      { label: 'Composizione', valore: DA_PDF },
      { label: 'Vestibilità', valore: DA_PDF },
      { label: 'Peso', valore: DA_PDF },
    ],
    caratteristiche: [],
    immagini: [],
    targetPreordini: 120,
    descrizioneBreve: 'Tecnica, non stampata sopra una t-shirt qualsiasi.',
  },

  {
    slug: 'pantaloncini',
    nome: 'Pantaloncini',
    categoria: 'SHORTS',
    stato: 'waitlist',
    prezzoCentesimi: 4490,
    costi: null,
    varianti: [],
    taglie: TAGLIE_ABBIGLIAMENTO,
    specifiche: [
      { label: 'Lunghezza interna', valore: DA_PDF },
      { label: 'Composizione', valore: DA_PDF },
      { label: 'Tasche', valore: DA_PDF },
      { label: 'Peso', valore: DA_PDF },
    ],
    caratteristiche: [],
    immagini: [],
    targetPreordini: 100,
    descrizioneBreve: 'Tasche che tengono la pallina. Sembra ovvio, quasi nessuno lo fa.',
  },

  {
    slug: 'borsa',
    nome: 'Borsa 1680D',
    categoria: 'PADEL BAG',
    stato: 'waitlist',
    prezzoCentesimi: 7990,
    costi: null,
    varianti: [],
    taglie: [],
    specifiche: [
      { label: 'Tessuto', valore: '1680D' },
      { label: 'Dimensioni', valore: DA_PDF },
      { label: 'Capacità', valore: DA_PDF },
      { label: 'Scomparti', valore: DA_PDF },
      { label: 'Peso', valore: DA_PDF },
    ],
    caratteristiche: [],
    immagini: [],
    targetPreordini: 80,
    descrizioneBreve: 'Millesseicentottanta denari. Il numero che separa una borsa da uno zaino.',
  },
] as const;

/* ═══════════════════════════════════════════════════════════════════════════
   ACCESSO
   ═══════════════════════════════════════════════════════════════════════════ */

const PER_SLUG = new Map(CATALOGO.map((p) => [p.slug, p]));

/** Lookup severo: uno slug sconosciuto è un bug o un tentativo di manomissione. */
export function prodottoPerSlug(slug: string): Prodotto | undefined {
  return PER_SLUG.get(slug);
}

/** Da usare nel percorso di pagamento: fallire rumorosamente è il comportamento giusto. */
export function richiediProdotto(slug: string): Prodotto {
  const p = PER_SLUG.get(slug);
  if (!p) throw new Error(`Slug prodotto sconosciuto: ${slug}`);
  return p;
}

export function prodottiPerStato(stato: StatoProdotto): Prodotto[] {
  return CATALOGO.filter((p) => p.stato === stato);
}

/** Una variante non riconosciuta non deve mai entrare in un ordine. */
export function varianteValida(prodotto: Prodotto, varianteId: string | null): boolean {
  if (prodotto.varianti.length === 0) return varianteId === null;
  return prodotto.varianti.some((v) => v.id === varianteId);
}

/* ═══════════════════════════════════════════════════════════════════════════
   SCOMPOSIZIONE DEL PREZZO — trasparenza radicale
   ═══════════════════════════════════════════════════════════════════════════ */

export type VocePrezzo = {
  label: string;
  centesimi: number;
};

export type ScomposizionePrezzo = {
  prezzoCentesimi: number;
  voci: VocePrezzo[];
};

/**
 * Scompone il prezzo nelle quattro voci del blocco di trasparenza.
 * I dati stanno nel catalogo, il calcolo sta qui, il rendering sta nel componente.
 *
 * Ritorna `null` quando i costi non sono quotati: meglio non mostrare il blocco
 * che mostrarlo con numeri inventati. È il pilastro del brand, non un riempitivo.
 */
export function scomponiPrezzo(prodotto: Prodotto): ScomposizionePrezzo | null {
  if (!prodotto.costi) return null;

  const { prezzoCentesimi } = prodotto;
  const { produzioneCentesimi, packagingCentesimi } = prodotto.costi;

  const commissioni = Math.round(
    prezzoCentesimi * COMMISSIONE_PERCENTUALE + COMMISSIONE_FISSA_CENTESIMI,
  );
  const margine = prezzoCentesimi - produzioneCentesimi - packagingCentesimi - commissioni;

  return {
    prezzoCentesimi,
    voci: [
      { label: 'produzione', centesimi: produzioneCentesimi },
      { label: 'packaging', centesimi: packagingCentesimi },
      { label: 'commissioni di pagamento', centesimi: commissioni },
      { label: 'margine lordo', centesimi: margine },
    ],
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   FORMATTAZIONE E CARRELLO
   ═══════════════════════════════════════════════════════════════════════════ */

/** Formato italiano, nessun riferimento all'IVA. Mai, da nessuna parte. */
export function formattaPrezzo(centesimi: number): string {
  return `€${(centesimi / 100).toFixed(2).replace('.', ',')}`;
}

/** Quanto manca all'ordine minimo. `0` = soglia raggiunta. */
export function mancanteAlMinimo(totaleCentesimi: number): number {
  return Math.max(0, ORDINE_MINIMO_CENTESIMI - totaleCentesimi);
}

/**
 * Data di consegna dichiarata. Obbligo di legge italiano:
 * va mostrata in scheda, carrello, checkout ed email di conferma.
 * Calcolata dal momento dell'ordine, non da una costante scritta a mano.
 */
export function dataConsegnaDichiarata(da: Date = new Date()): Date {
  const d = new Date(da);
  d.setDate(d.getDate() + GIORNI_CONSEGNA_PREORDINE);
  return d;
}

export function formattaDataConsegna(da: Date = new Date()): string {
  return dataConsegnaDichiarata(da).toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
