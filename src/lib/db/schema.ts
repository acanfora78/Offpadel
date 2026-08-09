/**
 * ØFF PADEL — schema del database.
 *
 * Quattro tabelle. Non di più: ogni tabella in più è tempo sottratto ai 60 ordini.
 *
 * Due invarianti da non violare mai, perché sono il punto in cui questi
 * progetti muoiono:
 *
 *   1. `preorder_counters.current` si aggiorna SOLO dal webhook Stripe.
 *      Mai dal client, mai dalla pagina di successo.
 *   2. `webhook_events` esiste per l'idempotenza. Stripe ritenta lo stesso
 *      evento fino a 3 giorni: senza questa tabella gli ordini si contano due volte.
 */

import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  jsonb,
  timestamp,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core';

/* ═══════════════════════════════════════════════════════════════════════════
   TIPI DEI CAMPI JSONB
   ═══════════════════════════════════════════════════════════════════════════ */

/** Indirizzo di spedizione, come lo restituisce Stripe Checkout. Fase 1: solo IT. */
export type Indirizzo = {
  linea1: string;
  linea2: string | null;
  citta: string;
  provincia: string | null;
  cap: string;
  paese: string;
};

/**
 * Riga d'ordine congelata al momento del pagamento.
 *
 * Il prezzo unitario viene copiato qui dal catalogo: se domani il prezzo in
 * `catalog.ts` cambia, gli ordini già pagati devono continuare a mostrare
 * quello che il cliente ha effettivamente pagato.
 */
export type RigaOrdine = {
  slug: string;
  variante: string | null;
  qty: number;
  prezzoUnitarioCentesimi: number;
};

/* ═══════════════════════════════════════════════════════════════════════════
   TABELLE
   ═══════════════════════════════════════════════════════════════════════════ */

export const statoOrdine = pgEnum('stato_ordine', [
  'pending',
  'paid',
  'in_production',
  'shipped',
  'refunded',
  'cancelled',
]);

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),

    /* Unique: è la chiave che rende l'inserimento idempotente anche se il
       controllo su webhook_events fallisse. Due difese, non una. */
    stripeSessionId: text('stripe_session_id').notNull().unique(),
    stripePaymentIntent: text('stripe_payment_intent'),

    email: text('email').notNull(),
    nome: text('nome').notNull(),
    telefono: text('telefono'),

    /* Facoltativa, in vista delle vendite B2B ai club. */
    partitaIva: text('partita_iva'),

    indirizzo: jsonb('indirizzo').$type<Indirizzo>().notNull(),
    items: jsonb('items').$type<RigaOrdine[]>().notNull(),

    totaleCentesimi: integer('totale_centesimi').notNull(),

    stato: statoOrdine('stato').notNull().default('pending'),

    /* Obbligo di legge: il termine di consegna dichiarato al cliente.
       Si congela qui perché è quello promesso in quel momento, non quello
       che risulterebbe ricalcolando oggi. */
    dataConsegnaDichiarata: timestamp('data_consegna_dichiarata', {
      withTimezone: true,
    }).notNull(),

    trackingCode: text('tracking_code'),

    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    /* L'admin filtra per stato e ordina per data: un indice, non una scansione. */
    index('orders_stato_creato').on(t.stato, t.createdAt),
  ],
);

export const waitlist = pgTable(
  'waitlist',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email').notNull(),
    productSlug: text('product_slug').notNull(),
    /* Null per i prodotti senza taglia (la borsa). */
    taglia: text('taglia'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    /* Iscriversi due volte allo stesso prodotto non è un errore da mostrare:
       è un upsert silenzioso. Il vincolo lo rende possibile. */
    uniqueIndex('waitlist_email_prodotto').on(t.email, t.productSlug),
  ],
);

export const preorderCounters = pgTable('preorder_counters', {
  productSlug: text('product_slug').primaryKey(),
  target: integer('target').notNull(),
  /* SOLO il webhook scrive qui. Incrementa su checkout.session.completed,
     decrementa su charge.refunded. */
  current: integer('current').notNull().default(0),
});

export const webhookEvents = pgTable('webhook_events', {
  /* La chiave primaria È il meccanismo di idempotenza: l'insert fallisce
     al secondo tentativo, e quello è il segnale per non riprocessare. */
  stripeEventId: text('stripe_event_id').primaryKey(),
  type: text('type').notNull(),
  processedAt: timestamp('processed_at', { withTimezone: true }).notNull().defaultNow(),
});

/* ═══════════════════════════════════════════════════════════════════════════
   TIPI INFERITI
   ═══════════════════════════════════════════════════════════════════════════ */

export type Ordine = typeof orders.$inferSelect;
export type NuovoOrdine = typeof orders.$inferInsert;
export type IscrizioneListaAttesa = typeof waitlist.$inferSelect;
export type ContatorePreordine = typeof preorderCounters.$inferSelect;
export type StatoOrdine = (typeof statoOrdine.enumValues)[number];
