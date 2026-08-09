/**
 * ØFF PADEL — costanti di marca.
 *
 * Fonte unica di verità per tutto ciò che è identità verbale e legale del brand.
 * Nessun componente scrive a mano la tagline, il nome o il simbolo di marchio.
 */

/** Wordmark. La Ø è la lettera, non un glifo decorativo: va scritta così ovunque. */
export const NOME_BRAND = 'ØFF';
export const NOME_BRAND_ESTESO = 'ØFF PADEL';

/**
 * Il marchio NON è registrato.
 * Il PDF riporta ®: è un errore da non propagare. Solo ™, ovunque, sempre.
 * Non è una scelta estetica, è una dichiarazione legale.
 */
export const SIMBOLO_MARCHIO = '™';

/**
 * Tagline. VARIABILE, non costante: verrà sostituita.
 * Unico punto di modifica in tutto il progetto.
 */
export const TAGLINE = 'PLAY DIFFERENT.';

/**
 * Palette, campionata dal PDF a 300 dpi.
 *
 * Il lime del catalogo ha tinta 66,6° costante su tutte e nove le pagine,
 * rapporto R/G ≈ 0,905 e saturazione piena. Il valore indicato nel brief
 * (#C8F02E, tinta 72,4°) è misurabilmente più verde e meno saturo di quello
 * reale: qui vince la misura sul PDF, che è la fonte.
 *
 * Il brand chiama questo colore «Lime Fluo» (scheda della borsa, pagina 8).
 * Da qui nascono le custom properties CSS: nessun colore scritto a mano nei componenti.
 */
export const COLORI = {
  nero: '#0A0A0A',
  nero2: '#141414',
  lime: '#D6EC00',
  bianco: '#FFFFFF',
  grigio: '#8A8A8A',
  linea: 'rgba(255,255,255,.12)',
  /** Testo su fondo lime. Mai bianco: il lime è chiaro, servirebbe 1,1:1. */
  suLime: '#111111',
} as const;

/** Categorie usate nel lockup verticale `ØFF` / `<CATEGORIA>` sulle schede prodotto. */
export const CATEGORIE = [
  'GRIP',
  'WRISTBANDS',
  'WATER BOTTLE',
  'TOWEL',
  'CAP',
  'SOCKS',
  'TEE',
  'SHORTS',
  'PADEL BAG',
] as const;

export type Categoria = (typeof CATEGORIE)[number];

/** Dati societari — footer, email, pagine legali. DA COMPLETARE prima del lancio. */
export const AZIENDA = {
  ragioneSociale: 'DA_CONFERMARE',
  partitaIva: 'DA_CONFERMARE',
  sede: 'DA_CONFERMARE',
  email: 'DA_CONFERMARE',
  /** Piattaforma ODR europea — link obbligatorio nel footer. */
  odr: 'https://ec.europa.eu/consumers/odr',
} as const;

/**
 * Regime forfettario: nessuna IVA sulle vendite.
 * Dicitura obbligatoria in condizioni di vendita ed email di conferma.
 * Da NON accompagnare mai con le parole "IVA inclusa" o "IVA esclusa".
 */
export const DICITURA_FORFETTARIO =
  'Operazione effettuata ai sensi dell’art. 1, commi 54-89, Legge 190/2014 — regime forfettario. Non soggetta a IVA.';

/** Giorni di recesso garantiti per legge. */
export const GIORNI_RECESSO = 14;
