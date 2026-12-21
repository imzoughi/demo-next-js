// Captures @shots : 10 pages × largeurs de decade.config.json × thèmes clair et sombre (data-theme),
// dans qa/captures-passe13/ (nom : <page>-<light|dark>-<largeur>.png ; compte-out-* = compte déconnecté).
// Vérifie aussi l'absence de débordement horizontal. Site construit servi sur le port 4100 (playwright.config.ts).
//
//   npm run build && npm run shots
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { PAGES, attendre, breakpoints, debordement, estCompte, seConnecter, theme } from './site';

const DOSSIER = process.env.SHOTS_DIR ?? 'qa/captures-passe13';
mkdirSync(DOSSIER, { recursive: true });

test.describe.configure({ mode: 'parallel' });

const cas = [
  ...PAGES.map((p) => ({ nom: p.id, path: p.path, connecte: p.path.startsWith('compte/') })),
  { nom: 'compte-out', path: 'compte/', connecte: false },
];

for (const c of cas) {
  for (const largeur of breakpoints()) {
    for (const t of ['light', 'dark'] as const) {
      test(`@shots ${c.nom} ${t} ${largeur}`, async ({ page }) => {
        await page.setViewportSize({ width: largeur, height: 900 });
        if (c.connecte || estCompte(c.path)) await seConnecter(page);
        await page.goto(c.path);
        await attendre(page);
        await theme(page, t);
        await page.waitForTimeout(300);
        await page.screenshot({ path: `${DOSSIER}/${c.nom}-${t}-${largeur}.png`, fullPage: true });
        const px = await debordement(page);
        expect(px, `débordement horizontal de ${px} px (${c.nom}, ${t}, ${largeur} px)`).toBeLessThanOrEqual(1);
      });
    }
  }
}
