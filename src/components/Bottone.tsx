import Link from 'next/link';

/**
 * Il bottone del sistema. Tre varianti, nessuna in più.
 *
 * `primario` è l'unico elemento lime ammesso in una schermata: è l'azione che
 * porta all'ordine. Se in una vista compaiono due bottoni primari, uno dei due
 * è secondario e non ce ne siamo ancora accorti.
 *
 * Altezza minima 44 px in ogni variante: si tocca da fermi, con una mano,
 * in piedi davanti al campo.
 */

type Variante = 'primario' | 'secondario' | 'fantasma';

type Comune = {
  variante?: Variante;
  /** Occupa tutta la larghezza. È il default su mobile per le azioni d'acquisto. */
  pieno?: boolean;
  occupato?: boolean;
  children: React.ReactNode;
  className?: string;
};

type Props = Comune &
  (
    | ({ href: string } & Omit<React.ComponentProps<typeof Link>, 'href' | 'className'>)
    | ({ href?: undefined } & Omit<
        React.ButtonHTMLAttributes<HTMLButtonElement>,
        'className'
      >)
  );

const BASE =
  'etichetta inline-flex min-h-11 items-center justify-center gap-2 px-5 ' +
  'select-none whitespace-nowrap ' +
  'transition-[background-color,border-color,color,opacity] ' +
  'duration-[var(--durata-istantanea)] ' +
  'disabled:pointer-events-none disabled:opacity-40 ' +
  'aria-disabled:pointer-events-none aria-disabled:opacity-40';

const VARIANTI: Record<Variante, string> = {
  /* #111111 su lime = 14,26:1. Testo bianco qui darebbe 1,3:1: mai. */
  primario: 'bg-lime text-su-lime hover:bg-bianco active:bg-bianco',
  secondario:
    'border border-linea text-bianco hover:border-bianco/40 active:bg-nero-2',
  fantasma: 'text-grigio hover:text-bianco px-2',
};

export function Bottone({
  variante = 'secondario',
  pieno = false,
  occupato = false,
  children,
  className = '',
  ...resto
}: Props) {
  const classi = [BASE, VARIANTI[variante], pieno ? 'w-full' : '', className]
    .filter(Boolean)
    .join(' ');

  const contenuto = (
    <>
      {occupato && <Punti />}
      {children}
    </>
  );

  if (resto.href !== undefined) {
    const { href, ...linkProps } = resto as { href: string };
    return (
      <Link
        href={href}
        className={classi}
        aria-disabled={occupato || undefined}
        {...linkProps}
      >
        {contenuto}
      </Link>
    );
  }

  const buttonProps = resto as React.ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      type={buttonProps.type ?? 'button'}
      className={classi}
      disabled={occupato || buttonProps.disabled}
      {...buttonProps}
    >
      {contenuto}
    </button>
  );
}

/**
 * Indicatore di attesa. Tre punti che pulsano, non uno spinner che gira:
 * lo spinner è l'elemento più riconoscibile dei siti fatti in fretta.
 * Con `prefers-reduced-motion` l'animazione si azzera e restano tre punti fermi,
 * che comunicano comunque «sto lavorando».
 */
function Punti() {
  return (
    <span aria-hidden className="flex gap-[3px]">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-[3px] animate-pulse rounded-full bg-current"
          style={{ animationDelay: `${i * 140}ms` }}
        />
      ))}
    </span>
  );
}
