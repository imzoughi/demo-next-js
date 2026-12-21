// Parcours de pages du site construit (out/, servi sur le port 4100 par playwright.config.ts).
// Couvre : axe sur les 10 pages, menu mobile, mini-panier (ouverture, piège de focus, Échap, retour du focus),
// filtres et tri de la liste, connexion simulée et pages du compte, formulaires (paiement, informations), clavier.
// Chaque parcours est rejoué avec « réduire les animations » (reducedMotion: 'reduce') : rien ne doit être bloqué.
//
//   npm run build && npm run test:ui
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { PAGES, WCAG, attendre, debordement, estCompte, seConnecter } from './site';

const MOBILE = { width: 375, height: 800 };
const BUREAU = { width: 1280, height: 900 };

test.describe.configure({ mode: 'parallel' });

// Aucune erreur JavaScript ni erreur de console (hors prélecture RSC __next.*.txt, 404 connus du serveur statique).
function surveiller(page: Page) {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(`pageerror : ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/404/.test(m.text())) erreurs.push(`console : ${m.text().slice(0, 160)}`);
  });
  return erreurs;
}

const focusActif = (page: Page) =>
  page.evaluate(() => {
    const a = document.activeElement;
    return a ? `${a.tagName}:${a.getAttribute('aria-label') ?? a.getAttribute('name') ?? (a.textContent ?? '').slice(0, 40)}` : '';
  });

for (const mode of ['no-preference', 'reduce'] as const) {
  const suffixe = mode === 'reduce' ? ' [mouvement réduit]' : '';

  test.describe(`Parcours${suffixe}`, () => {
    test.use({ reducedMotion: mode, viewport: BUREAU });

    // 1. Axe + structure sur chaque page, en bureau et en mobile.
    for (const p of PAGES) {
      for (const vp of [MOBILE, BUREAU]) {
        test(`${p.id} ${vp.width} px : axe, structure, aucune erreur JS${suffixe}`, async ({ page }) => {
          const erreurs = surveiller(page);
          await page.setViewportSize(vp);
          if (estCompte(p.path)) await seConnecter(page);
          await page.goto(p.path);
          await attendre(page);
          await expect(page.locator('h1')).toHaveCount(1);
          expect(await debordement(page), 'débordement horizontal').toBeLessThanOrEqual(1);
          const axe = await new AxeBuilder({ page }).withTags(WCAG).analyze();
          const graves = axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
          expect(graves.map((v) => `${v.impact}:${v.id} (${v.nodes.length})`)).toEqual([]);
          expect(erreurs).toEqual([]);
        });
      }
    }

    test(`compte déconnecté : axe${suffixe}`, async ({ page }) => {
      await page.goto('compte/');
      await attendre(page);
      await expect(page.locator('input[name=email]')).toBeVisible();
      const axe = await new AxeBuilder({ page }).withTags(WCAG).analyze();
      expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
    });

    // 2. Menu mobile.
    test(`menu mobile : ouverture, clavier, Échap, retour du focus${suffixe}`, async ({ page }) => {
      await page.setViewportSize(MOBILE);
      await page.goto('accueil/');
      await attendre(page);
      const ouvrir = page.getByRole('button', { name: 'Ouvrir le menu' });
      await ouvrir.focus();
      await page.keyboard.press('Enter');
      const dlg = page.getByRole('dialog');
      await expect(dlg).toBeVisible();
      // Depuis la phase C, l'entrée compte est un bouton qui ouvre la couche « Mon compte ».
      const entreeCompte = dlg.getByRole('button', { name: /Mon compte/ });
      await expect(entreeCompte).toBeVisible();
      await expect(entreeCompte).toHaveAttribute('aria-haspopup', 'dialog');
      // Piège de focus : plusieurs Tab, le focus reste dans la couche.
      for (let i = 0; i < 10; i++) {
        await page.keyboard.press('Tab');
        expect(await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'))).toBe(true);
      }
      await page.keyboard.press('Escape');
      await expect(dlg).toHaveCount(0);
      await expect(ouvrir).toBeFocused();
      // Navigation par le menu.
      await ouvrir.click();
      await page.getByRole('dialog').getByRole('button', { name: /Mon compte/ }).click();
      // Le menu se ferme et la couche « Mon compte » prend le relais.
      const compte = page.getByRole('dialog', { name: 'Mon compte' });
      await expect(compte).toBeVisible();
      await expect(page.getByRole('dialog')).toHaveCount(1);
      await expect(compte.getByRole('button', { name: 'Se connecter' })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
    });

    // 3. Mini-panier (couche), bureau et mobile.
    for (const vp of [BUREAU, MOBILE]) {
      test(`mini-panier ${vp.width} px : ouverture, piège de focus, Échap, retour du focus${suffixe}`, async ({ page }) => {
        const erreurs = surveiller(page);
        await page.setViewportSize(vp);
        await page.goto('accueil/');
        await attendre(page);
        const declencheur = page.getByRole('button', { name: /Panier/ }).first();
        await declencheur.focus();
        await page.keyboard.press('Enter');
        const dlg = page.getByRole('dialog');
        await expect(dlg).toBeVisible();
        for (let i = 0; i < 14; i++) {
          await page.keyboard.press('Tab');
          expect(await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'))).toBe(true);
        }
        await page.keyboard.press('Escape');
        await expect(dlg).toHaveCount(0);
        await expect(declencheur).toBeFocused();
        expect(erreurs).toEqual([]);
      });
    }

    test(`ajout au panier, mini-panier, panier, paiement${suffixe}`, async ({ page }) => {
      const erreurs = surveiller(page);
      await page.goto('fiche-produit/');
      await attendre(page);
      await page.getByRole('button', { name: /Ajouter au panier/ }).click();
      const dlg = page.getByRole('dialog');
      await expect(dlg).toBeVisible();
      const total = ((await dlg.innerText()).match(/\d[\d\s  ]*(,\d+)?\s*€/g) ?? []).slice(-1)[0].trim();
      // Le total du tiroir se retrouve dans le panier, puis après rechargement (persistance), puis au paiement.
      await dlg.getByRole('link', { name: /panier/i }).first().click();
      await expect(page).toHaveURL(/\/panier\/$/);
      await attendre(page);
      await expect(page.locator('main')).toContainText(total);
      await page.reload();
      await attendre(page);
      await expect(page.locator('main')).toContainText(total);
      await page.getByRole('link', { name: /Passer la commande/i }).first().click();
      await expect(page).toHaveURL(/\/paiement\/$/);
      await attendre(page);
      await expect(page.locator('main')).toContainText(total);
      expect(erreurs).toEqual([]);
    });

    // 4. Liste de produits : filtres et tri.
    test(`liste-produits bureau : filtre, tri, Échap${suffixe}`, async ({ page }) => {
      await page.goto('liste-produits/');
      await attendre(page);
      const cartes = page.locator('main a[href*="fiche-produit"]');
      const avant = await cartes.count();
      expect(avant).toBeGreaterThan(1);
      const bouton = page.getByRole('button', { name: 'Catégorie' });
      await bouton.focus();
      await page.keyboard.press('Enter');
      const options = page.locator('[role=menu] [role=menuitemcheckbox], [role=dialog] input[type=checkbox]');
      await expect(options.first()).toBeVisible();
      await options.nth(1).click({ force: true });
      await expect.poll(() => cartes.count()).toBeLessThan(avant);
      await page.keyboard.press('Escape');
      // Tri : un contrôle de tri est présent et utilisable au clavier.
      const tri = page.getByRole('button', { name: /Trier/ }).or(page.getByLabel(/Trier/)).first();
      await expect(tri).toBeVisible();
    });

    test(`liste-produits mobile : panneau Filtres (ouverture, Échap, focus)${suffixe}`, async ({ page }) => {
      await page.setViewportSize(MOBILE);
      await page.goto('liste-produits/');
      await attendre(page);
      const filtres = page.getByRole('button', { name: 'Filtres' });
      await filtres.focus();
      await page.keyboard.press('Enter');
      const dlg = page.getByRole('dialog');
      await expect(dlg).toBeVisible();
      for (let i = 0; i < 12; i++) {
        await page.keyboard.press('Tab');
        expect(await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'))).toBe(true);
      }
      await page.keyboard.press('Escape');
      await expect(dlg).toHaveCount(0);
      await expect(filtres).toBeFocused();
    });

    // 5. Formulaires : paiement.
    test(`paiement : validation des champs vides, focus sur la première erreur${suffixe}`, async ({ page }) => {
      await page.goto('paiement/');
      await attendre(page);
      await page.getByRole('button', { name: 'Continuer vers le paiement' }).click();
      await expect.poll(() => page.locator('[aria-invalid=true]').count()).toBeGreaterThan(0);
      await expect.poll(() => focusActif(page)).toMatch(/INPUT|SELECT/);
      const axe = await new AxeBuilder({ page }).withTags(WCAG).analyze();
      expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
    });

    // 6. Connexion simulée, puis pages du compte.
    test(`compte : connexion simulée, navigation, formulaires, déconnexion${suffixe}`, async ({ page }) => {
      const erreurs = surveiller(page);
      await page.goto('compte/');
      await attendre(page);
      await page.getByRole('button', { name: 'Se connecter' }).click();
      await expect.poll(() => page.locator('[aria-invalid=true]').count()).toBeGreaterThanOrEqual(2);
      await page.locator('input[name=email]').fill('abc');
      await page.locator('input[name=password]').fill('x');
      await page.getByRole('button', { name: 'Se connecter' }).click();
      await expect(page.locator('main')).toContainText(/invalide/i);
      await page.locator('input[name=email]').fill('demo@exemple.fr');
      await page.locator('input[name=password]').fill('motdepasse1');
      await page.getByRole('button', { name: 'Se connecter' }).click();
      await expect(page.locator('h1')).toContainText(/Bonjour/);

      const nav = page.locator('nav[aria-label="Mon compte"]');
      await nav.getByRole('link', { name: /commandes/i }).first().click();
      await expect(page).toHaveURL(/\/compte\/commandes\/$/);
      await expect(page.locator('main')).toContainText('10530');
      await page.locator('main a[href*="/compte/commandes/10530"]').first().click();
      await expect(page).toHaveURL(/\/compte\/commandes\/10530\/$/);
      await expect(page.locator('main')).toContainText(/capitulatif/i);

      await page.goto('compte/informations/');
      await attendre(page);
      const modifier = page.getByRole('button', { name: /Modifier/ }).first();
      if (await modifier.count()) await modifier.click();
      const nom = page.locator('input[name=lastName]');
      await nom.fill('Dupont');
      await page.getByRole('button', { name: /Enregistrer/ }).first().click();
      await expect(page.locator('main')).toContainText(/informations ont été enregistrées/);
      await page.reload();
      await attendre(page);
      await expect(page.locator('input[name=lastName]').first()).toHaveValue('Dupont'); // gardé pendant la session

      // Validation : e-mail invalide refusé.
      await page.goto('compte/informations/');
      await attendre(page);
      const mod2 = page.getByRole('button', { name: /Modifier/ }).first();
      if (await mod2.count()) await mod2.click();
      await page.locator('input[name=email]').first().fill('pas-un-email');
      await page.getByRole('button', { name: /Enregistrer/ }).first().click();
      await expect.poll(() => page.locator('[aria-invalid=true]').count()).toBeGreaterThan(0);

      // Magasin : choisir un magasin favori.
      await page.goto('compte/magasin/');
      await attendre(page);
      const choisir = page.getByRole('button', { name: /Choisir|favori/i }).first();
      await expect(choisir).toBeVisible();
      await choisir.click();
      await expect(page.locator('main')).toContainText(/favori/i);

      // Déconnexion, puis accès direct à une page du compte : retour au formulaire.
      await page.goto('compte/');
      await attendre(page);
      const sortir = page.getByRole('button', { name: /connexion/ }).or(page.getByRole('link', { name: /connexion/ })).first();
      await sortir.click();
      await expect(page.locator('input[name=email]')).toBeVisible();
      await page.goto('compte/commandes/');
      await attendre(page);
      await expect(page.locator('input[name=email]')).toBeVisible();
      expect(erreurs).toEqual([]);
    });

    test(`compte mobile : menu des rubriques (ouverture, Échap, focus)${suffixe}`, async ({ page }) => {
      await page.setViewportSize(MOBILE);
      await seConnecter(page);
      await page.goto('compte/commandes/');
      await attendre(page);
      const bascule = page.locator('button[aria-controls=compte-menu]');
      await bascule.focus();
      await page.keyboard.press('Enter');
      await expect(bascule).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Escape');
      await expect(bascule).toHaveAttribute('aria-expanded', 'false');
      await expect(bascule).toBeFocused();
    });

    // 7. Clavier : lien d’évitement et ordre de tabulation visible.
    test(`clavier : le focus est visible et avance sur la page${suffixe}`, async ({ page }) => {
      await page.goto('accueil/');
      await attendre(page);
      const vus = new Set<string>();
      for (let i = 0; i < 8; i++) {
        await page.keyboard.press('Tab');
        vus.add(await focusActif(page));
      }
      expect(vus.size).toBeGreaterThan(4);
      const contour = await page.evaluate(() => {
        const a = document.activeElement as HTMLElement;
        const s = getComputedStyle(a);
        return `${s.outlineStyle}|${s.outlineWidth}|${s.boxShadow}`;
      });
      expect(contour).not.toMatch(/^none\|0px\|none$/);
    });
  });
}
