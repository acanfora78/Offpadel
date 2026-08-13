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
 * Specifiche e caratteristiche sono trascritte da brand/off-padel-catalogo.pdf
 * (9 pagine, lookbook di render). Le schede di asciugamano, borraccia e borsa
 * riportano tabelle tecniche complete; le altre pagine sono solo render, quindi
 * i dati mancanti restano marcati DA_FORNITORE anziché essere inventati.
 */

import type { Categoria } from './brand';

/* ═══════════════════════════════════════════════════════════════════════════
   COSTANTI COMMERCIALI
   ═══════════════════════════════════════════════════════════════════════════ */

/** Ordine minimo. Comunicato come vantaggio, mai come restrizione. */
export const ORDINE_MINIMO_CENTESIMI = 2490;

/** Spedizione: sempre gratuita per il cliente. Questo è il costo REALE, a nostro carico. */
export const SPEDIZIONE_COSTO_REALE_CENTESIMI = 490;

/**
 * Termine di consegna dichiarato. Obbligo di legge: va mostrato in scheda,
 * carrello, checkout ed email di conferma.
 *
 * Merce a magazzino, quindi giorni lavorativi dalla conferma dell'ordine.
 * Valori da confermare col corriere: sono la promessa su cui il cliente ha
 * diritto di contare, non una stima di marketing.
 */
export const GIORNI_CONSEGNA_MIN = 2;
export const GIORNI_CONSEGNA_MAX = 5;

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
 *   disponibile → a magazzino, si acquista e si spedisce subito
 *   waitlist    → nessun pagamento, si raccoglie email + taglia
 *
 * NON è un'unione discriminata con campi diversi per stato: la forma del prodotto
 * è identica nei due casi. Così cambiare `stato` in questo file cambia il
 * comportamento della scheda senza toccare altro — che è il requisito.
 *
 * `waitlist` resta supportato pur non essendo usato da nessun prodotto al
 * momento: serve per i prodotti futuri e per quelli esauriti, e il codice è
 * già scritto e provato. Basta cambiare una riga qui per riattivarlo.
 */
export type StatoProdotto = 'disponibile' | 'waitlist';

/** Variante di colore. `id` finisce nel carrello e nell'ordine: non cambiarlo dopo il lancio. */
export type Variante = {
  id: string;
  nome: string;
  /** Colori per la pastiglia nel selettore. Un solo valore = tinta unita. */
  swatch: [string] | [string, string];
};

/** Riga della tabella dati in monospace. Ordine dell'array = ordine di rendering. */
export type Specifica = {
  label: string;
  valore: string;
};

/** Caratteristica: titolo breve + dettaglio, come nelle schede del PDF. */
export type Caratteristica = {
  titolo: string;
  dettaglio: string;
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
  /* Dimensioni intrinseche del file. Servono a riservare lo spazio prima che
     l'immagine arrivi: senza, la pagina salta al caricamento — ed è proprio
     lo spostamento di layout che il brief vieta. */
  larghezza: number;
  altezza: number;
};

export type Prodotto = {
  slug: string;
  nome: string;
  /** Seconda riga del lockup verticale sulla scheda: `ØFF` sopra, questa sotto. */
  categoria: Categoria;
  stato: StatoProdotto;
  /** Prezzo finale, netto. Regime forfettario: nessuna IVA, nessuna dicitura IVA. */
  prezzoCentesimi: number;
  /** `null` quando i costi non sono ancora definiti (prodotti non ancora quotati). */
  costi: Costi | null;
  varianti: Variante[];
  /** Vuoto = prodotto senza taglia. Il form di lista d'attesa si adatta di conseguenza. */
  taglie: string[];
  specifiche: Specifica[];
  caratteristiche: Caratteristica[];
  immagini: Immagine[];
  descrizioneBreve: string;
  /** Claim del PDF, dove esiste. Sottotitolo della scheda. */
  claim?: string;
};

/* ═══════════════════════════════════════════════════════════════════════════
   COSTANTI DI CATALOGO
   ═══════════════════════════════════════════════════════════════════════════ */

const NERO = '#0A0A0A';
const LIME = '#D6EC00';
const BIANCO = '#FFFFFF';

const TAGLIE_ABBIGLIAMENTO = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const TAGLIE_CALZE = ['35-38', '39-42', '43-46'];

/**
 * Il PDF è un lookbook: mostra i prodotti, non li quota.
 * Questi campi esistono e vanno riempiti col fornitore prima del lancio.
 * Un dato mancante resta visibilmente mancante: dichiarare una composizione
 * sbagliata in scheda è responsabilità da Codice del Consumo, non una svista.
 */
const DA_FORNITORE = 'DA_FORNITORE';

/* ═══════════════════════════════════════════════════════════════════════════
   CATALOGO
   ═══════════════════════════════════════════════════════════════════════════ */

export const CATALOGO: readonly Prodotto[] = [
  {
    slug: 'overgrip-3',
    nome: 'Overgrip 3-pack',
    categoria: 'GRIP',
    stato: 'disponibile',
    prezzoCentesimi: 790,
    costi: { produzioneCentesimi: 120, packagingCentesimi: 62 },
    varianti: [],
    taglie: [],
    claim: 'Massimo controllo. Sensibilità superiore.',
    specifiche: [
      { label: 'Contenuto', valore: '3 overgrip' },
      { label: 'Colore', valore: 'Nero con logo Lime Fluo' },
      { label: 'Spessore', valore: DA_FORNITORE },
      { label: 'Lunghezza', valore: DA_FORNITORE },
      { label: 'Materiale', valore: DA_FORNITORE },
    ],
    caratteristiche: [
      { titolo: 'Presa tacky', dettaglio: 'Aderenza immediata, anche a mano asciutta.' },
      { titolo: 'Assorbimento del sudore', dettaglio: 'Resta stabile per tutta la partita.' },
      { titolo: 'Controllo superiore', dettaglio: 'Meno rotazione della racchetta in mano.' },
      { titolo: 'Materiale durevole', dettaglio: 'Non si sfalda dopo due sessioni.' },
    ],
    immagini: [
      { src: '/prodotti/overgrip.png', alt: 'Tre overgrip ØFF neri con logo lime, accanto alla confezione da tre', larghezza: 1174, altezza: 825 },
    ],
    descrizioneBreve:
      'Tre overgrip. Il ricambio che cambia la partita più di qualsiasi racchetta nuova.',
  },

  {
    slug: 'overgrip-12',
    nome: 'Overgrip 12-pack',
    categoria: 'GRIP',
    stato: 'disponibile',
    prezzoCentesimi: 2490,
    costi: { produzioneCentesimi: 430, packagingCentesimi: 110 },
    varianti: [],
    taglie: [],
    claim: 'Massimo controllo. Sensibilità superiore.',
    specifiche: [
      { label: 'Contenuto', valore: '12 overgrip' },
      { label: 'Colore', valore: 'Nero con logo Lime Fluo' },
      { label: 'Spessore', valore: DA_FORNITORE },
      { label: 'Lunghezza', valore: DA_FORNITORE },
      { label: 'Materiale', valore: DA_FORNITORE },
    ],
    caratteristiche: [
      { titolo: 'Presa tacky', dettaglio: 'Aderenza immediata, anche a mano asciutta.' },
      { titolo: 'Assorbimento del sudore', dettaglio: 'Resta stabile per tutta la partita.' },
      { titolo: 'Controllo superiore', dettaglio: 'Meno rotazione della racchetta in mano.' },
      { titolo: 'Materiale durevole', dettaglio: 'Non si sfalda dopo due sessioni.' },
    ],
    immagini: [
      { src: '/prodotti/overgrip.png', alt: 'Overgrip ØFF neri con logo lime accanto alla confezione', larghezza: 1174, altezza: 825 },
    ],
    descrizioneBreve: 'Dodici overgrip. Una stagione intera, spedizione inclusa.',
  },

  {
    slug: 'polsini',
    nome: 'Polsini (coppia)',
    categoria: 'WRISTBANDS',
    stato: 'disponibile',
    prezzoCentesimi: 990,
    costi: { produzioneCentesimi: 170, packagingCentesimi: 62 },
    varianti: [
      { id: 'nero-lime', nome: 'Nero / Lime', swatch: [NERO, LIME] },
      { id: 'lime-nero', nome: 'Lime / Nero', swatch: [LIME, NERO] },
    ],
    taglie: [],
    specifiche: [
      { label: 'Contenuto', valore: '2 polsini' },
      { label: 'Taglia', valore: 'Unica' },
      { label: 'Ricamo', valore: 'ØFF su uno, Play Different. sull’altro' },
      { label: 'Composizione', valore: DA_FORNITORE },
      { label: 'Dimensioni', valore: DA_FORNITORE },
    ],
    caratteristiche: [
      { titolo: 'Assorbenti', dettaglio: 'Spugna che tiene il sudore lontano dalla presa.' },
      { titolo: 'Traspiranti', dettaglio: 'Non restano bagnati fino a fine partita.' },
      { titolo: 'Elasticità premium', dettaglio: 'Stringono senza segnare il polso.' },
      { titolo: 'Logo ricamato', dettaglio: 'Ricamo, non stampa: non si stacca al lavaggio.' },
    ],
    immagini: [
      { src: '/prodotti/polsini.png', alt: 'Coppia di polsini ØFF in spugna nera, uno con logo ricamato bianco e uno con la scritta Play Different. in lime', larghezza: 1108, altezza: 889 },
    ],
    descrizioneBreve: 'Coppia di polsini in spugna. Due combinazioni, nessuna neutra.',
  },

  {
    slug: 'borraccia',
    nome: 'Borraccia 750 ml',
    categoria: 'WATER BOTTLE',
    stato: 'disponibile',
    prezzoCentesimi: 1390,
    costi: { produzioneCentesimi: 350, packagingCentesimi: 140 },
    varianti: [],
    taglie: [],
    specifiche: [
      { label: 'Capacità', valore: '750 ml' },
      { label: 'Materiale', valore: 'Polipropilene BPA free' },
      { label: 'Temperatura', valore: '−10 °C / +80 °C' },
      { label: 'Lavaggio', valore: 'Lavastoviglie, ripiano superiore' },
      { label: 'Peso', valore: '100 g' },
    ],
    caratteristiche: [
      { titolo: 'Beccuccio push-pull', dettaglio: 'Flusso rapido e senza sprechi.' },
      { titolo: 'Presa ergonomica', dettaglio: 'Massimo comfort in ogni situazione.' },
      { titolo: 'Misurazione incisa', dettaglio: 'Scala graduata per tenere sotto controllo l’idratazione.' },
      { titolo: 'Base antiscivolo', dettaglio: 'Maggiore stabilità su ogni superficie.' },
    ],
    immagini: [
      { src: '/prodotti/borraccia.png', alt: 'Borraccia ØFF nera da 750 ml con logo grigio e beccuccio push-pull lime', larghezza: 760, altezza: 1357 },
    ],
    descrizioneBreve: 'Settecentocinquanta millilitri. Due set senza tornare allo spogliatoio.',
  },

  {
    slug: 'asciugamano',
    nome: 'Asciugamano 60×100',
    categoria: 'TOWEL',
    stato: 'disponibile',
    prezzoCentesimi: 2190,
    costi: { produzioneCentesimi: 650, packagingCentesimi: 120 },
    varianti: [],
    taglie: [],
    claim: 'Compatto. Assorbente. Essenziale.',
    specifiche: [
      { label: 'Dimensioni', valore: '60 × 100 cm' },
      { label: 'Grammatura', valore: '320 g/m²' },
      { label: 'Composizione', valore: '80% poliestere, 20% poliammide' },
      { label: 'Lavaggio', valore: 'Lavatrice 30 °C' },
      { label: 'Colore', valore: 'Nero con bordo Lime Fluo' },
    ],
    caratteristiche: [
      { titolo: 'Assorbente', dettaglio: 'Asciugatura rapida.' },
      { titolo: 'Leggero', dettaglio: 'Facile da trasportare.' },
      { titolo: 'Morbido', dettaglio: 'Comfort premium.' },
      { titolo: 'Resistente', dettaglio: 'Durevole nel tempo.' },
    ],
    immagini: [
      { src: '/prodotti/asciugamano.png', alt: 'Asciugamano ØFF nero piegato, con logo ricamato bianco e filetto lime sul bordo', larghezza: 950, altezza: 987 },
    ],
    descrizioneBreve: 'Trecentoventi grammi al metro quadro. Si sente al primo utilizzo.',
  },

  {
    slug: 'cappellino',
    nome: 'Cappellino perforato',
    categoria: 'CAP',
    stato: 'disponibile',
    prezzoCentesimi: 2290,
    costi: { produzioneCentesimi: 580, packagingCentesimi: 130 },
    varianti: [
      { id: 'bianco', nome: 'Bianco', swatch: [BIANCO] },
      { id: 'nero', nome: 'Nero', swatch: [NERO] },
    ],
    taglie: [],
    specifiche: [
      { label: 'Taglia', valore: 'Unica, regolabile' },
      { label: 'Chiusura', valore: 'Cinturino regolabile con fibbia' },
      { label: 'Ventilazione', valore: 'Calotta perforata sui pannelli laterali' },
      { label: 'Visiera', valore: 'Curva, bordo a contrasto' },
      { label: 'Composizione', valore: DA_FORNITORE },
      { label: 'Peso', valore: DA_FORNITORE },
    ],
    caratteristiche: [
      { titolo: 'Perforazione laser', dettaglio: 'Fori sui pannelli laterali: aria dove serve.' },
      { titolo: 'Regolazione precisa', dettaglio: 'Fibbia metallica, non velcro.' },
      { titolo: 'Bordo a contrasto', dettaglio: 'Profilo cucito sulla visiera.' },
    ],
    immagini: [
      { src: '/prodotti/cappellino.png', alt: 'Cappellino ØFF bianco con logo nero sul fronte, pannello laterale perforato e visiera bordata di nero', larghezza: 1355, altezza: 959 },
    ],
    descrizioneBreve: 'Perforato sui laterali. Pensato per giocare, non per il dopopartita.',
  },

  /* ── Abbigliamento ────────────────────────────────────────────────────────
     Erano in lista d'attesa e ora sono a magazzino come tutto il resto.
     `costi: null`: non sono ancora quotati, quindi su queste quattro schede il
     blocco di trasparenza non compare. Non è una svista ed è reversibile in un
     minuto — servono i costi di produzione e packaging reali. Mai numeri finti
     in quel blocco: è il pilastro su cui il brand chiede fiducia.
     ──────────────────────────────────────────────────────────────────────── */

  {
    slug: 'calze',
    nome: 'Calze performance 2-pack',
    categoria: 'SOCKS',
    stato: 'disponibile',
    prezzoCentesimi: 1590,
    costi: null,
    varianti: [],
    taglie: TAGLIE_CALZE,
    specifiche: [
      { label: 'Contenuto', valore: '2 paia' },
      { label: 'Altezza', valore: 'Crew' },
      { label: 'Colore', valore: 'Bianco con logo nero' },
      { label: 'Composizione', valore: DA_FORNITORE },
      { label: 'Grammatura', valore: DA_FORNITORE },
    ],
    caratteristiche: [
      { titolo: 'Zone imbottite', dettaglio: 'Spugna su tallone, pianta e collo del piede.' },
      { titolo: 'Fascia plantare', dettaglio: 'Sostegno elastico a metà piede.' },
      { titolo: 'Polsino a costine', dettaglio: 'Tiene su senza stringere.' },
    ],
    immagini: [
      { src: '/prodotti/calze.png', alt: 'Due paia di calze ØFF bianche a mezza gamba con logo nero sul polsino e zone imbottite in evidenza', larghezza: 1520, altezza: 872 },
    ],
    descrizioneBreve: 'Due paia. Imbottite dove si consumano davvero.',
  },

  {
    slug: 'tshirt',
    nome: 'T-shirt tecnica',
    categoria: 'TEE',
    stato: 'disponibile',
    prezzoCentesimi: 3990,
    costi: null,
    varianti: [],
    taglie: TAGLIE_ABBIGLIAMENTO,
    specifiche: [
      { label: 'Colore', valore: 'Nero con profili Lime Fluo' },
      { label: 'Stampa', valore: 'ØFF PADEL sul petto, ØFF sulle maniche' },
      { label: 'Composizione', valore: DA_FORNITORE },
      { label: 'Grammatura', valore: DA_FORNITORE },
      { label: 'Vestibilità', valore: DA_FORNITORE },
    ],
    caratteristiche: [
      { titolo: 'Profili lime', dettaglio: 'Cuciture laterali a contrasto su tutta la lunghezza.' },
      { titolo: 'Grafica laterale', dettaglio: 'Motivo stampato sui fianchi, fronte e retro.' },
      { titolo: 'Collo interno firmato', dettaglio: 'Nastro ØFF ripetuto all’interno del collo.' },
    ],
    immagini: [
      { src: '/prodotti/tshirt.png', alt: 'T-shirt tecnica ØFF nera vista fronte e retro, con logo bianco sul petto, profili lime e grafica laterale', larghezza: 1554, altezza: 1158 },
    ],
    descrizioneBreve: 'Tecnica, non stampata sopra una t-shirt qualsiasi.',
  },

  {
    slug: 'pantaloncini',
    nome: 'Pantaloncini',
    categoria: 'SHORTS',
    stato: 'disponibile',
    prezzoCentesimi: 4490,
    costi: null,
    varianti: [],
    taglie: TAGLIE_ABBIGLIAMENTO,
    specifiche: [
      { label: 'Colore', valore: 'Nero con dettagli Lime Fluo' },
      { label: 'Tasche', valore: '2 laterali con zip, 1 posteriore con zip' },
      { label: 'Vita', valore: 'Elastica con coulisse' },
      { label: 'Ventilazione', valore: 'Perforazione laser sui laterali' },
      { label: 'Composizione', valore: DA_FORNITORE },
      { label: 'Lunghezza interna', valore: DA_FORNITORE },
    ],
    caratteristiche: [
      { titolo: 'Tre tasche con zip', dettaglio: 'Due laterali e una posteriore: la pallina resta dov’è.' },
      { titolo: 'Coulisse lime', dettaglio: 'Regolazione a vista, in tinta col resto della linea.' },
      { titolo: 'Perforazione laser', dettaglio: 'Fori sui laterali bassi per far passare l’aria.' },
    ],
    immagini: [
      { src: '/prodotti/pantaloncini.png', alt: 'Pantaloncini ØFF neri visti fronte e retro, con zip e coulisse lime e logo bianco sulla gamba', larghezza: 1554, altezza: 1052 },
    ],
    descrizioneBreve: 'Tasche con zip che tengono la pallina. Sembra ovvio, quasi nessuno lo fa.',
  },

  {
    slug: 'borsa',
    nome: 'Borsa 1680D',
    categoria: 'PADEL BAG',
    stato: 'disponibile',
    prezzoCentesimi: 7990,
    costi: null,
    varianti: [],
    taglie: [],
    specifiche: [
      { label: 'Dimensioni', valore: '60 × 30 × 30 cm' },
      { label: 'Volume', valore: '54 l' },
      { label: 'Materiale', valore: 'Poliestere 1680D resistente all’acqua' },
      { label: 'Colore', valore: 'Nero con dettagli Lime Fluo' },
      { label: 'Peso', valore: '1,10 kg' },
    ],
    caratteristiche: [
      { titolo: 'Scomparto racchette', dettaglio: 'Protezione totale per le tue racchette.' },
      { titolo: 'Scomparto scarpe', dettaglio: 'Areato e separato per le scarpe.' },
      { titolo: 'Tasca bottiglia', dettaglio: 'Laterale, accesso rapido e sicuro.' },
      { titolo: 'Tasche interne', dettaglio: 'Per accessori e oggetti personali.' },
      { titolo: 'Tracolla regolabile', dettaglio: 'Imbottita e removibile.' },
      { titolo: 'Manici rinforzati', dettaglio: 'Comfort e resistenza in ogni situazione.' },
    ],
    immagini: [
      { src: '/prodotti/borsa.png', alt: 'Borsa da padel ØFF nera con zip lime, tracolla imbottita e manici rinforzati', larghezza: 1112, altezza: 842 },
    ],
    descrizioneBreve:
      'Progettata per chi vive il padel con passione. Scomparto racchette, scomparto scarpe, tasca bottiglia.',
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

/**
 * Stessa severità per la taglia.
 *
 * Serve dal momento in cui l'abbigliamento è acquistabile: un ordine di una
 * t-shirt senza taglia, o con una taglia inventata dal client, è un ordine che
 * non si può spedire.
 */
export function tagliaValida(prodotto: Prodotto, taglia: string | null): boolean {
  if (prodotto.taglie.length === 0) return taglia === null;
  return taglia !== null && prodotto.taglie.includes(taglia);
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

/** Termine di consegna come testo. `2–5 giorni lavorativi`. */
export function terminiConsegna(): string {
  return `${GIORNI_CONSEGNA_MIN}–${GIORNI_CONSEGNA_MAX} giorni lavorativi`;
}

/**
 * Data entro cui la consegna è promessa, contando solo i giorni lavorativi.
 *
 * Serve all'ordine: la promessa va congelata al momento dell'acquisto, perché
 * è quella su cui il cliente ha diritto di contare — non quella che
 * risulterebbe ricalcolando fra un mese.
 */
export function dataConsegnaDichiarata(da: Date = new Date()): Date {
  const d = new Date(da);
  let restanti = GIORNI_CONSEGNA_MAX;
  while (restanti > 0) {
    d.setDate(d.getDate() + 1);
    const giorno = d.getDay();
    if (giorno !== 0 && giorno !== 6) restanti -= 1;
  }
  return d;
}

export function formattaDataConsegna(da: Date = new Date()): string {
  return dataConsegnaDichiarata(da).toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
