'use client';

import { useSyncExternalStore } from 'react';
import { sottoscrivi, istantanea, istantaneaServer, type RigaCarrello } from './carrello';

/**
 * Aggancio React al carrello.
 *
 * `useSyncExternalStore` invece di `useState` + `useEffect`: il carrello vive
 * fuori da React (localStorage, e cambia anche da un'altra scheda), e questo è
 * il modo previsto per leggerne lo stato senza incoerenze fra render.
 *
 * `istantanea()` restituisce lo stesso riferimento finché nulla cambia — se
 * ricreasse l'array a ogni chiamata, React entrerebbe in un ciclo infinito.
 *
 * Il nome è in inglese contro la convenzione del resto del progetto: React
 * riconosce un hook dal prefisso `use`, e su quello si appoggiano sia le regole
 * di lint sia il compilatore. Qui la convenzione di React vince su quella
 * nostra, perché non è una questione di gusto.
 */
export function useCarrello(): readonly RigaCarrello[] {
  return useSyncExternalStore(sottoscrivi, istantanea, istantaneaServer);
}
