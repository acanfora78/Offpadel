import { Logo } from './Logo';
import {
  AZIENDA,
  TAGLINE,
  SIMBOLO_MARCHIO,
  NOME_BRAND_ESTESO,
  DICITURA_FORFETTARIO,
} from '@/lib/brand';

/**
 * Piè di pagina.
 *
 * Contiene gli obblighi informativi: ragione sociale, partita IVA, sede, email
 * e il link alla piattaforma ODR europea. I campi non ancora confermati restano
 * visibilmente vuoti invece di sparire — un footer che sembra completo mentre
 * non lo è è il modo più facile per andare online senza accorgersene.
 *
 * Le pagine legali arrivano in fase 5: qui non ci sono link a pagine che non
 * esistono, perché un 404 nel footer legale è peggio di un link assente.
 */

const DA_CONFERMARE = 'DA_CONFERMARE';

function Dato({ label, valore }: { label: string; valore: string }) {
  const mancante = valore === DA_CONFERMARE;
  return (
    <div className="flex items-baseline justify-between gap-4 border-b filetto py-2">
      <dt className="etichetta text-grigio">{label}</dt>
      <dd className={`dato text-right text-xs ${mancante ? 'italic text-grigio' : 'text-bianco'}`}>
        {mancante ? 'da completare' : valore}
      </dd>
    </div>
  );
}

export function PiePagina() {
  return (
    <footer className="border-t filetto">
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        <Logo sotto="PADEL" className="text-3xl" />
        <p className="etichetta mt-5 text-grigio">{TAGLINE}</p>

        <dl className="mt-10 max-w-md border-t filetto">
          <Dato label="Ragione sociale" valore={AZIENDA.ragioneSociale} />
          <Dato label="Partita IVA" valore={AZIENDA.partitaIva} />
          <Dato label="Sede" valore={AZIENDA.sede} />
          <Dato label="Email" valore={AZIENDA.email} />
        </dl>

        {/* Regime forfettario: nessuna IVA sulle vendite, e la dicitura è
            obbligatoria. Da nessuna parte del sito compare la parola IVA
            accostata a «inclusa» o «esclusa», perché sarebbe falso. */}
        <p className="mt-8 max-w-prose text-xs leading-relaxed text-grigio">
          {DICITURA_FORFETTARIO}
        </p>

        <p className="mt-6 text-xs leading-relaxed text-grigio">
          Risoluzione delle controversie online:{' '}
          <a
            href={AZIENDA.odr}
            className="tattile underline underline-offset-4 transition-colors duration-[var(--durata-istantanea)] hover:text-bianco"
            rel="noopener noreferrer"
            target="_blank"
          >
            piattaforma ODR europea
          </a>
        </p>

        <p className="mt-10 text-xs text-grigio">
          {NOME_BRAND_ESTESO}
          {SIMBOLO_MARCHIO}
        </p>
      </div>
    </footer>
  );
}
