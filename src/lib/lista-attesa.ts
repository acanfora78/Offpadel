/**
 * Tipi e stato iniziale del modulo lista d'attesa.
 *
 * Stanno qui e non accanto all'azione perché un file marcato `'use server'`
 * può esportare SOLO funzioni asincrone: esportare da lì anche una costante fa
 * fallire il modulo a tempo di esecuzione, non in compilazione — la pagina si
 * costruisce e si vede, e poi l'invio del modulo esplode.
 */

/** Valori inviati, rimandati indietro per non svuotare il modulo su errore. */
export type ValoriInviati = { email: string; taglia: string };

/**
 * `tentativo` cresce a ogni invio e serve da chiave di rimontaggio dei campi.
 *
 * React 19 azzera il modulo dopo un'azione. Per un `<input>` controllato il
 * valore viene riscritto al re-render, ma un `<select>` controllato non si
 * risincronizza se la prop `value` non è cambiata: la scelta dell'utente
 * sparisce. Rimontando il campo, il valore dallo stato viene riapplicato.
 */
export type EsitoListaAttesa =
  | { stato: 'iniziale'; tentativo: number }
  | { stato: 'ok'; messaggio: string; tentativo: number }
  | {
      stato: 'errore';
      messaggio: string;
      campo?: 'email' | 'taglia';
      valori: ValoriInviati;
      tentativo: number;
    };

export const ESITO_INIZIALE: EsitoListaAttesa = { stato: 'iniziale', tentativo: 0 };
