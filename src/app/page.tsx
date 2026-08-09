import { Logo } from '@/components/Logo';
import { Bottone } from '@/components/Bottone';
import { Campo } from '@/components/Campo';
import { TabellaDati } from '@/components/TabellaDati';
import { ScomposizionePrezzo } from '@/components/ScomposizionePrezzo';
import { ContatorePreordini } from '@/components/ContatorePreordini';
import { COLORI, TAGLINE, SIMBOLO_MARCHIO, NOME_BRAND_ESTESO } from '@/lib/brand';
import { contrastoArrotondato, superaAA } from '@/lib/contrasto';
import {
  richiediProdotto,
  formattaDataConsegna,
  formattaPrezzo,
  ORDINE_MINIMO_CENTESIMI,
} from '@/lib/catalog';

/**
 * Fase 1 — il design system, tutto in una pagina.
 *
 * Questa pagina è temporanea: in fase 2 la home diventa il negozio e questa si
 * sposta o sparisce. Serve a guardare i sei componenti insieme, sullo stesso
 * fondo nero su cui vivranno, dal telefono — che è dove comprano.
 */

export const metadata = { title: 'Design system' };

const asciugamano = richiediProdotto('asciugamano');
const overgrip = richiediProdotto('overgrip-3');

export default function PaginaDesignSystem() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-16">
      <Intestazione />

      <Sezione titolo="Colore" nota="70% nero · 22% bianco · 5% grigio · 3% lime">
        <Palette />
      </Sezione>

      <Sezione titolo="Contrasto" nota="Verificato, non stimato">
        <Contrasti />
      </Sezione>

      <Sezione titolo="Tipografia" nota="Saira · Inter · JetBrains Mono">
        <Tipografia />
      </Sezione>

      <Sezione titolo="Logo" nota="I tre lockup">
        <Lockup />
      </Sezione>

      <Sezione titolo="Bottone" nota="Il primario è l'unico lime della schermata">
        <Bottoni />
      </Sezione>

      <Sezione titolo="Campo" nota="Etichetta sempre visibile">
        <Campi />
      </Sezione>

      <Sezione titolo="Tabella dati" nota="Specifiche reali dal catalogo">
        <TabellaDati specifiche={asciugamano.specifiche} />
      </Sezione>

      <Sezione titolo="Scomposizione del prezzo" nota="Il blocco che vale più di tutti">
        <ScomposizionePrezzo prodotto={overgrip} />
      </Sezione>

      <Sezione titolo="Contatore preordini" nota="Dato vero, non scarsità finta">
        <ContatorePreordini current={147} target={overgrip.targetPreordini} />
      </Sezione>

      <PiePagina />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   IMPALCATURA
   ═══════════════════════════════════════════════════════════════════════════ */

function Sezione({
  titolo,
  nota,
  children,
}: {
  titolo: string;
  nota?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t filetto py-10 sm:py-14">
      <header className="mb-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="etichetta text-bianco">{titolo}</h2>
        {nota && <p className="text-xs text-grigio">{nota}</p>}
      </header>
      {children}
    </section>
  );
}

function Intestazione() {
  return (
    <header className="pb-10 sm:pb-14">
      <Logo sotto="PADEL" className="text-4xl sm:text-5xl" />
      <p className="etichetta mt-6 text-grigio">{TAGLINE}</p>
      <p className="mt-4 max-w-prose text-sm leading-relaxed text-grigio">
        Fase 1 — fondamenta. Sei componenti, la palette campionata dal catalogo,
        la tipografia e lo schema dati. Tutto su nero pieno {COLORI.nero}, senza
        un solo spostamento di layout.
      </p>
    </header>
  );
}

function PiePagina() {
  return (
    <footer className="border-t filetto pt-10 sm:pt-14">
      <Logo sotto="PADEL" className="text-2xl" />
      <p className="etichetta mt-5 text-grigio">{TAGLINE}</p>
      <p className="dato mt-6 text-xs leading-relaxed text-grigio">
        Consegna dichiarata per i preordini di oggi: {formattaDataConsegna()}
        <br />
        Spedizione sempre inclusa. Ordine minimo {formattaPrezzo(ORDINE_MINIMO_CENTESIMI)}.
      </p>
      <p className="mt-6 text-xs text-grigio">
        {NOME_BRAND_ESTESO}
        {SIMBOLO_MARCHIO}
      </p>
    </footer>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   CONTENUTI DELLE SEZIONI
   ═══════════════════════════════════════════════════════════════════════════ */

function Palette() {
  const voci = [
    { nome: 'nero', hex: COLORI.nero, uso: 'sfondo dominante' },
    { nome: 'nero-2', hex: COLORI.nero2, uso: 'superfici sollevate' },
    { nome: 'bianco', hex: COLORI.bianco, uso: 'testo' },
    { nome: 'grigio', hex: COLORI.grigio, uso: 'testo secondario' },
    { nome: 'lime', hex: COLORI.lime, uso: 'azione, una per schermata' },
  ];

  return (
    <ul className="grid grid-cols-1 gap-px bg-linea sm:grid-cols-2">
      {voci.map((v) => (
        <li key={v.nome} className="flex items-center gap-4 bg-nero p-3">
          <span
            aria-hidden
            className="size-10 shrink-0 border filetto"
            style={{ background: v.hex }}
          />
          <span className="min-w-0">
            <span className="etichetta block text-bianco">{v.nome}</span>
            <span className="dato block text-xs text-grigio">{v.hex}</span>
            <span className="mt-0.5 block text-xs text-grigio">{v.uso}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Contrasti() {
  /* Calcolati, non trascritti: se un token cambia, questi numeri cambiano da soli. */
  const coppie = [
    { testo: 'bianco su nero', a: COLORI.bianco, b: COLORI.nero },
    { testo: 'grigio su nero', a: COLORI.grigio, b: COLORI.nero },
    { testo: 'grigio su nero-2', a: COLORI.grigio, b: COLORI.nero2 },
    { testo: 'lime su nero', a: COLORI.lime, b: COLORI.nero },
    { testo: '#111111 su lime', a: COLORI.suLime, b: COLORI.lime },
  ];

  return (
    <dl className="border-t filetto">
      {coppie.map((c) => {
        const r = contrastoArrotondato(c.a, c.b);
        const ok = superaAA(c.a, c.b);
        return (
          <div
            key={c.testo}
            className="flex items-baseline justify-between gap-4 border-b filetto py-2.5"
          >
            <dt className="etichetta text-grigio">{c.testo}</dt>
            <dd className="dato flex items-baseline gap-3 text-sm">
              <span className="text-bianco">{r.toFixed(2)}:1</span>
              <span className="etichetta text-grigio">{ok ? 'AA' : 'sotto AA'}</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function Tipografia() {
  return (
    <div className="space-y-8">
      <div>
        <p className="etichetta mb-2 text-grigio">Display — Saira</p>
        <p className="font-display text-3xl font-bold italic leading-none sm:text-4xl">
          Massimo controllo
        </p>
      </div>

      <div>
        <p className="etichetta mb-2 text-grigio">Interfaccia — Inter</p>
        <p className="max-w-prose text-sm leading-relaxed">
          Trecentoventi grammi al metro quadro. Si sente al primo utilizzo.
        </p>
      </div>

      <div>
        <p className="etichetta mb-2 text-grigio">Dati — JetBrains Mono</p>
        <p className="dato text-sm">
          60 × 100 cm · 320 g/m² · {formattaPrezzo(2190)} · 147 / 300
        </p>
      </div>

      <div>
        <p className="etichetta mb-2 text-grigio">Etichetta — tracking .16em</p>
        <p className="etichetta text-bianco">Spedizione sempre inclusa</p>
      </div>
    </div>
  );
}

function Lockup() {
  return (
    <div className="grid gap-px bg-linea sm:grid-cols-3">
      {[
        { el: <Logo className="text-3xl" />, nota: 'header, favicon' },
        { el: <Logo sotto="PADEL" className="text-3xl" />, nota: 'footer, hero' },
        { el: <Logo sotto="GRIP" className="text-3xl" />, nota: 'schede prodotto' },
      ].map((v, i) => (
        <div key={i} className="flex flex-col items-center gap-5 bg-nero px-4 py-8">
          {v.el}
          <span className="etichetta text-grigio">{v.nota}</span>
        </div>
      ))}
    </div>
  );
}

function Bottoni() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <Bottone variante="primario">Preordina</Bottone>
        <Bottone variante="secondario">Continua</Bottone>
        <Bottone variante="fantasma">Annulla</Bottone>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Bottone variante="secondario" occupato>
          In corso
        </Bottone>
        <Bottone variante="secondario" disabled>
          Non disponibile
        </Bottone>
      </div>

      <div>
        <p className="etichetta mb-3 text-grigio">A piena larghezza — il default su mobile</p>
        <Bottone variante="secondario" pieno>
          Avvisami quando esce
        </Bottone>
      </div>
    </div>
  );
}

function Campi() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <Campo
        etichetta="Email"
        type="email"
        placeholder="tu@esempio.it"
        required
        aiuto="Serve solo per avvisarti quando il prodotto è pronto."
      />
      <Campo
        etichetta="Taglia"
        opzioni={[
          { valore: '', etichetta: 'Scegli…' },
          { valore: 'S', etichetta: 'S' },
          { valore: 'M', etichetta: 'M' },
          { valore: 'L', etichetta: 'L' },
        ]}
      />
      <Campo
        etichetta="Email"
        type="email"
        defaultValue="non-valida"
        errore="Inserisci un indirizzo email valido."
        className="sm:col-span-2"
      />
    </div>
  );
}
