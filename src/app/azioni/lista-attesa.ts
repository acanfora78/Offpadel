'use server';

import { getDb, dbConfigurato, waitlist } from '@/lib/db';
import { prodottoPerSlug } from '@/lib/catalog';
import type { EsitoListaAttesa } from '@/lib/lista-attesa';

/**
 * Iscrizione alla lista d'attesa.
 *
 * Come per il pagamento, il client non è una fonte attendibile: manda uno slug
 * e una taglia, e qui si verifica che lo slug esista, che il prodotto sia
 * davvero in stato `waitlist` e che la taglia sia una di quelle previste dal
 * catalogo. Senza questi tre controlli chiunque può riempire la tabella con cui
 * decidiamo cosa riordinare, che è esattamente il dato che non vogliamo sporcare.
 */

/* Volutamente permissiva: il compito è scartare i refusi evidenti, non
   reimplementare la RFC 5322. La verifica vera è che l'email arrivi. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function iscriviListaAttesa(
  _precedente: EsitoListaAttesa,
  dati: FormData,
): Promise<EsitoListaAttesa> {
  const tentativo = _precedente.tentativo + 1;

  const email = String(dati.get('email') ?? '')
    .trim()
    .toLowerCase();
  const slug = String(dati.get('slug') ?? '');
  const tagliaGrezza = String(dati.get('taglia') ?? '').trim();

  /* Rimandati indietro a ogni errore: se il modulo si svuota, su un telefono
     chi ha appena scelto la taglia rifà tutto — e spesso non lo rifà. */
  const valori = { email, taglia: tagliaGrezza };

  if (!EMAIL.test(email)) {
    return {
      tentativo,
      stato: 'errore',
      messaggio: 'Inserisci un indirizzo email valido.',
      campo: 'email',
      valori,
    };
  }

  const prodotto = prodottoPerSlug(slug);
  if (!prodotto || prodotto.stato !== 'waitlist') {
    return {
      tentativo,
      stato: 'errore', messaggio: 'Prodotto non valido.', valori };
  }

  let taglia: string | null = null;
  if (prodotto.taglie.length > 0) {
    if (!tagliaGrezza) {
      return {
      tentativo,
      stato: 'errore', messaggio: 'Scegli una taglia.', campo: 'taglia', valori };
    }
    if (!prodotto.taglie.includes(tagliaGrezza)) {
      return {
      tentativo,
      stato: 'errore', messaggio: 'Taglia non valida.', campo: 'taglia', valori };
    }
    taglia = tagliaGrezza;
  }

  if (!dbConfigurato()) {
    console.error('[lista-attesa] DATABASE_URL non impostata: iscrizione non salvata');
    return {
      tentativo,
      stato: 'errore',
      messaggio: 'Il servizio non è al momento disponibile. Riprova più tardi.',
      valori,
    };
  }

  try {
    await getDb()
      .insert(waitlist)
      .values({ email, productSlug: prodotto.slug, taglia })
      /* Iscriversi due volte allo stesso prodotto non è un errore da mostrare:
         il vincolo unique(email, product_slug) rende l'operazione idempotente
         e l'utente vede la stessa conferma della prima volta. */
      .onConflictDoNothing();
  } catch (errore) {
    console.error('[lista-attesa] inserimento fallito:', errore);
    return {
      tentativo,
      stato: 'errore',
      messaggio: 'Non siamo riusciti a registrare la richiesta. Riprova.',
      valori,
    };
  }

  return {
    tentativo,
    stato: 'ok',
    messaggio: 'Ci siamo. Ti scriviamo appena torna disponibile.',
  };
}
