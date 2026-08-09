'use client';

import { useId } from 'react';

/**
 * Campo di modulo: etichetta, controllo, errore.
 *
 * Serve alla lista d'attesa e all'admin, che sono gli unici due moduli del
 * sito — il checkout è ospitato da Stripe e non lo scriviamo noi.
 *
 * L'etichetta è sempre visibile: il placeholder come etichetta sparisce appena
 * scrivi e lascia l'utente senza contesto, oltre a non essere annunciato.
 * L'errore è legato al controllo via `aria-describedby`, non solo scritto sotto.
 */

type Opzione = { valore: string; etichetta: string };

type Props = {
  etichetta: string;
  /** Presente = il campo è un select. Assente = input. */
  opzioni?: Opzione[];
  errore?: string;
  /** Testo di supporto, letto insieme all'etichetta. */
  aiuto?: string;
  className?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'className'> &
  Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'className'>;

const CONTROLLO =
  'min-h-11 w-full bg-nero-2 px-3 py-2 text-bianco ' +
  'border border-linea ' +
  'placeholder:text-grigio ' +
  'transition-colors duration-[var(--durata-istantanea)] ' +
  'hover:border-bianco/25 ' +
  'disabled:opacity-40';

export function Campo({
  etichetta,
  opzioni,
  errore,
  aiuto,
  className = '',
  ...resto
}: Props) {
  const id = useId();
  const idAiuto = `${id}-aiuto`;
  const idErrore = `${id}-errore`;

  const descrittoDa =
    [aiuto ? idAiuto : null, errore ? idErrore : null].filter(Boolean).join(' ') || undefined;

  const bordo = errore ? 'border-bianco' : '';

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="etichetta text-grigio">
        {etichetta}
        {resto.required && (
          <>
            {' '}
            <span aria-hidden className="text-bianco">
              *
            </span>
            <span className="sr-only">(obbligatorio)</span>
          </>
        )}
      </label>

      {opzioni ? (
        <select
          id={id}
          className={`${CONTROLLO} ${bordo}`}
          aria-describedby={descrittoDa}
          aria-invalid={errore ? true : undefined}
          {...(resto as React.SelectHTMLAttributes<HTMLSelectElement>)}
        >
          {opzioni.map((o) => (
            <option key={o.valore} value={o.valore} className="bg-nero-2">
              {o.etichetta}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          className={`${CONTROLLO} ${bordo}`}
          aria-describedby={descrittoDa}
          aria-invalid={errore ? true : undefined}
          {...(resto as React.InputHTMLAttributes<HTMLInputElement>)}
        />
      )}

      {aiuto && (
        <p id={idAiuto} className="text-xs leading-relaxed text-grigio">
          {aiuto}
        </p>
      )}

      {/* `role="alert"` perché l'errore compare dopo l'invio: va annunciato,
          non solo mostrato. */}
      {errore && (
        <p id={idErrore} role="alert" className="etichetta text-bianco">
          {errore}
        </p>
      )}
    </div>
  );
}
