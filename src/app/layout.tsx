import type { Metadata, Viewport } from 'next';
import { Saira, Inter, JetBrains_Mono } from 'next/font/google';
import { NOME_BRAND_ESTESO, SIMBOLO_MARCHIO, TAGLINE, COLORI } from '@/lib/brand';
import { Intestazione } from '@/components/Intestazione';
import { PiePagina } from '@/components/PiePagina';
import './globals.css';

/* Tre famiglie, caricate come font variabili: un file per famiglia invece di
   uno per peso. `display: swap` evita il testo invisibile durante il caricamento. */

const saira = Saira({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-saira',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: `${NOME_BRAND_ESTESO}${SIMBOLO_MARCHIO} — ${TAGLINE}`,
    template: `%s — ${NOME_BRAND_ESTESO}${SIMBOLO_MARCHIO}`,
  },
  description:
    'Attrezzatura e abbigliamento da padel. Preordine con consegna dichiarata, spedizione sempre inclusa in Italia.',
};

export const viewport: Viewport = {
  /* Il colore della barra del browser su mobile: la pagina comincia prima
     del contenuto. Nero pieno, come tutto il resto. */
  themeColor: COLORI.nero,
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${saira.variable} ${inter.variable} ${jetbrains.variable}`}>
      <body className="flex min-h-dvh flex-col">
        {/* Salto al contenuto: primo elemento raggiungibile col tab, visibile
            solo quando ha il focus. Senza, chi naviga da tastiera riattraversa
            l'intestazione a ogni pagina. */}
        <a
          href="#contenuto"
          className="etichetta sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-lime focus:px-4 focus:py-3 focus:text-su-lime"
        >
          Salta al contenuto
        </a>

        <Intestazione />
        <main id="contenuto" className="flex-1">
          {children}
        </main>
        <PiePagina />
      </body>
    </html>
  );
}
