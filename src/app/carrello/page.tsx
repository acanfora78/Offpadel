import { Carrello } from '@/components/Carrello';

/**
 * Pagina carrello.
 *
 * Involucro statico: il contenuto vive nel browser (localStorage) e viene reso
 * dal componente client. La pagina in sé non ha nulla da caricare, quindi non
 * ha nulla che possa far aspettare.
 */

export const metadata = { title: 'Carrello' };

export default function PaginaCarrello() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="font-display text-3xl font-bold italic leading-tight sm:text-4xl">
        Carrello
      </h1>

      <div className="mt-10">
        <Carrello />
      </div>
    </div>
  );
}
