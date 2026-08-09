/**
 * Contatore preordini: `147 / 300 PRENOTATI` con barra sottile.
 *
 * Il dato è vero — viene da `preorder_counters`, che solo il webhook Stripe
 * aggiorna — e per questo è forte. È l'opposto dei contatori di finta scarsità:
 * quelli si riconoscono e bruciano fiducia, questo la costruisce.
 *
 * La barra è BIANCA, non lime. Il lime è riservato all'azione d'acquisto, e su
 * una scheda prodotto il bottone è già lime: colorare anche la barra farebbe
 * due elementi lime in una schermata, che è uno di troppo.
 */

type Props = {
  current: number;
  target: number;
  className?: string;
};

export function ContatorePreordini({ current, target, className = '' }: Props) {
  const sicuro = Math.max(0, Math.min(current, target));
  const percentuale = target > 0 ? (sicuro / target) * 100 : 0;

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-4">
        <p className="dato text-sm">
          <span className="text-bianco">{sicuro}</span>
          <span className="mx-1.5 text-grigio">/</span>
          <span className="text-grigio">{target}</span>
        </p>
        <p className="etichetta text-grigio">Prenotati</p>
      </div>

      {/* `role="img"` con etichetta: la barra è la stessa informazione dei
          numeri sopra, quindi va annunciata una volta sola e per intero,
          non letta come una serie di elementi separati. */}
      <div
        role="img"
        aria-label={`${sicuro} preordini su un obiettivo di ${target}`}
        className="mt-2 h-px w-full bg-linea"
      >
        <div
          className="h-px bg-bianco transition-[width] duration-[var(--durata-rivelazione)] ease-[var(--curva)]"
          style={{ width: `${percentuale}%` }}
        />
      </div>
    </div>
  );
}
