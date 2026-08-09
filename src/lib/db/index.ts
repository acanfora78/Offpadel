import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

/**
 * Connessione a Neon via HTTP.
 *
 * Il driver HTTP, non quello WebSocket: le funzioni serverless su Vercel sono
 * effimere e un pool di connessioni non sopravvive alla richiesta. Una query,
 * una chiamata HTTP, nessuno stato da gestire.
 *
 * Nota per il webhook: con neon-http ogni statement è la propria transazione.
 * Inserimento dell'ordine e incremento del contatore non possono quindi stare
 * nella stessa transazione — ed è esattamente per questo che l'idempotenza vive
 * nella chiave primaria di `webhook_events` e non in un `BEGIN … COMMIT`.
 *
 * La connessione è PIGRA di proposito. Se fosse creata al momento dell'import,
 * l'assenza di `DATABASE_URL` farebbe fallire il rendering di qualunque pagina,
 * comprese quelle che il database non lo toccano nemmeno — catalogo e schede
 * prodotto sono statiche. Così invece fallisce solo chi prova davvero a leggere.
 */

type Db = ReturnType<typeof drizzle<typeof schema>>;

let istanza: Db | null = null;

/** `true` quando c'è una connessione configurata. Da usare per degradare, non per indovinare. */
export function dbConfigurato(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

/**
 * Restituisce la connessione, creandola alla prima chiamata.
 * Lancia se `DATABASE_URL` manca: nel percorso di pagamento fallire rumorosamente
 * è il comportamento giusto, un ordine perso in silenzio non torna.
 */
export function getDb(): Db {
  if (istanza) return istanza;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      'DATABASE_URL non è impostata. Copia .env.example in .env.local e valorizzala.',
    );
  }

  istanza = drizzle(url, { schema });
  return istanza;
}

export * from './schema';
