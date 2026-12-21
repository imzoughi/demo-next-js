// Aides communes aux tests du site construit (pages.spec.ts et shots.spec.ts).
// Les URLs sont relatives au baseURL du projet « site » de playwright.config.ts (qui suit le basePath de next.config.ts) :
// donc sans « / » au début.
import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';

export const PAGES: { id: string; path: string }[] = [
  { id: 'accueil', path: 'accueil/' },
  { id: 'liste-produits', path: 'liste-produits/' },
  { id: 'fiche-produit', path: 'fiche-produit/' },
  { id: 'panier', path: 'panier/' },
  { id: 'paiement', path: 'paiement/' },
  { id: 'compte', path: 'compte/' },
  { id: 'compte-commandes', path: 'compte/commandes/' },
  { id: 'compte-commande', path: 'compte/commandes/10530/' },
  { id: 'compte-informations', path: 'compte/informations/' },
  { id: 'compte-magasin', path: 'compte/magasin/' },
];

export const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

export function breakpoints(): number[] {
  try {
    const c = JSON.parse(readFileSync('decade.config.json', 'utf8')) as { breakpoints?: number[] };
    return (c.breakpoints ?? [375, 768, 1280, 1440]).slice().sort((a, b) => a - b);
  } catch {
    return [375, 768, 1280, 1440];
  }
}

// Session du compte simulée (sessionStorage), lue par AccountProvider.
const SESSION = JSON.stringify({
  profile: { firstName: 'Camille', lastName: 'Durand', email: 'camille@example.fr', phone: '0601020304' },
  favoriteStoreId: null,
});
export async function seConnecter(page: Page) {
  await page.addInitScript((s) => {
    try {
      sessionStorage.setItem('boutique-demo:compte:v1', s);
    } catch {
      /* ignoré */
    }
  }, SESSION);
}

export const estCompte = (path: string) => path.startsWith('compte/') && path !== 'compte/';

// Attend que la page soit calme (réseau, polices) pour des mesures et captures stables.
export async function attendre(page: Page) {
  await page.waitForLoadState('load');
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

export async function theme(page: Page, t: 'light' | 'dark') {
  await page.evaluate((v) => {
    document.documentElement.dataset.theme = v;
    return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  }, t);
}

export const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
