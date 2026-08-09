'use client';

import { useActionState, useState, useTransition } from 'react';
import { Campo } from './Campo';
import { Bottone } from './Bottone';
import { iscriviListaAttesa } from '@/app/azioni/lista-attesa';
import { ESITO_INIZIALE } from '@/lib/lista-attesa';
import type { Prodotto } from '@/lib/catalog';

/**
 * Modulo di iscrizione alla lista d'attesa.
 *
 * È l'unica cosa che cambia rispetto a una scheda in preordine: stesso posto,
 * stessa importanza, stesso peso visivo del bottone d'acquisto.
 *
 * Funziona anche senza JavaScript: è un `<form>` vero collegato a una azione
 * server. `useActionState` aggiunge lo stato di attesa e il messaggio in linea
 * quando lo script c'è, ma l'invio non dipende da lui.
 */

export function ModuloListaAttesa({ prodotto }: { prodotto: Prodotto }) {
  const [esito, azione, inviando] = useActionState(iscriviListaAttesa, ESITO_INIZIALE);
  const [inTransizione, avvia] = useTransition();
  const inCorso = inviando || inTransizione;

  /* Campi controllati, non `defaultValue`: quello vale solo al montaggio, e
     dopo l'azione il componente resta montato — la taglia scelta sparirebbe.
     Lo stato locale sopravvive al re-render con JavaScript attivo; senza
     JavaScript ogni invio è un montaggio nuovo e il valore iniziale arriva
     da quello che il server ci ha rimandato indietro. */
  const echo = esito.stato === 'errore' ? esito.valori : undefined;
  const [email, setEmail] = useState(echo?.email ?? '');
  const [taglia, setTaglia] = useState(echo?.taglia ?? '');

  if (esito.stato === 'ok') {
    return (
      <div className="border filetto bg-nero-2 p-4 sm:p-5" role="status">
        <p className="etichetta text-bianco">Richiesta registrata</p>
        <p className="mt-2 text-sm leading-relaxed text-grigio">{esito.messaggio}</p>
      </div>
    );
  }

  const erroreEmail = esito.stato === 'errore' && esito.campo === 'email' ? esito.messaggio : undefined;
  const erroreTaglia = esito.stato === 'errore' && esito.campo === 'taglia' ? esito.messaggio : undefined;
  const erroreGenerico = esito.stato === 'errore' && !esito.campo ? esito.messaggio : undefined;

  return (
    <form
      /* `action` resta per il caso senza JavaScript: il modulo funziona come
         invio classico. Con JavaScript intercetto e chiamo l'azione a mano,
         perché React azzera automaticamente un modulo inviato tramite `action`
         — e su un errore di validazione azzerarlo significa far riscrivere
         tutto a chi sta in piedi davanti al campo con una mano sola. */
      action={azione}
      onSubmit={(e) => {
        e.preventDefault();
        const dati = new FormData(e.currentTarget);
        avvia(() => azione(dati));
      }}
      className="border filetto bg-nero-2 p-4 sm:p-5"
    >
      <input type="hidden" name="slug" value={prodotto.slug} />

      <p className="etichetta text-bianco">Avvisami quando esce</p>
      <p className="mt-2 text-sm leading-relaxed text-grigio">
        Nessun pagamento adesso. Le richieste su questo prodotto decidono se
        entra nel secondo ordine di produzione.
      </p>

      <div className="mt-5 flex flex-col gap-4">
        <Campo
          etichetta="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="tu@esempio.it"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          errore={erroreEmail}
        />

        {prodotto.taglie.length > 0 && (
          <Campo
            etichetta="Taglia"
            name="taglia"
            required
            value={taglia}
            onChange={(e) => setTaglia(e.target.value)}
            errore={erroreTaglia}
            opzioni={[
              { valore: '', etichetta: 'Scegli…' },
              ...prodotto.taglie.map((t) => ({ valore: t, etichetta: t })),
            ]}
          />
        )}
      </div>

      {erroreGenerico && (
        <p role="alert" className="etichetta mt-4 text-bianco">
          {erroreGenerico}
        </p>
      )}

      <div className="mt-5">
        {/* Non a piena larghezza: su 360 px un bottone lime pieno occuperebbe
            il 4% della schermata e sfonderebbe il budget del 3% riservato al
            lime. A larghezza automatica resta l'azione primaria e sta nel
            budget, con l'area tattile minima comunque garantita. */}
        <Bottone type="submit" variante="primario" occupato={inCorso}>
          {inCorso ? 'Invio' : 'Avvisami'}
        </Bottone>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-grigio">
        Usiamo la tua email solo per avvisarti su questo prodotto. Puoi chiederne
        la cancellazione in qualsiasi momento.
      </p>
    </form>
  );
}
