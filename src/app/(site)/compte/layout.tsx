// Gabarit commun de l'espace client : navigation (AccountMenu) + connexion si besoin.
// La session simulée (AccountProvider) vit dans le layout du site, pour que l'en-tête la lise aussi.
// Une seule <main> pour toutes les rubriques ; chaque page fournit son <h1>.
import type { ReactNode } from 'react';
import { AccountShell } from './_components/AccountShell';

export default function CompteLayout({ children }: { children: ReactNode }) {
  return (
    <main id="contenu">
      <AccountShell>{children}</AccountShell>
    </main>
  );
}
