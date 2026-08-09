import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

/**
 * Connessione a Neon via HTTP.
 *
 * Il driver HTTP, non quello WebSocket: le funzioni serverless su Vercel sono
 * effimere e un pool di connessioni non sopravvive alla richiesta. Una query,
 * una chiamata HTTP, nessuno stato da gestire.
 *
 * Nota: con neon-http ogni statement è la propria transazione. Il webhook non
 * può quindi contare su una transazione unica fra inserimento ordine e
 * incremento contatore — l'idempotenza deve reggere da sola, ed è per questo
 * che `webhook_events` ha la chiave primaria sull'id evento di Stripe.
 */

const url = process.env.DATABASE_URL;

if (!url) {
  /* Fallire all'avvio, non alla prima query. Un ordine perso perché la
     connessione non era configurata è un ordine che non torna. */
  throw new Error(
    'DATABASE_URL non è impostata. Copia .env.example in .env.local e valorizzala.',
  );
}

export const db = drizzle(url, { schema });

export * from './schema';
