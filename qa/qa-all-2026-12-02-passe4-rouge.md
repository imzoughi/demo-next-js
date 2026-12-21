# QA all — boutique-demo (02/12/2026, passe 4)

**Verdict global : ROUGE.** Tous les contrôles obligatoires ont tourné (plus de BLOQUÉ). Trois défauts réels à corriger, un point de lenteur de Storybook, et des avertissements de performance. Aucun code modifié par le contrôleur. Passe 3 (BLOQUÉ) gardée dans `qa/qa-all-2026-11-16-passe3-bloque.md`.

## Tableau des contrôles

| Contrôle | Statut | Détail |
| --- | --- | --- |
| Types (`npm run typecheck`) | VERT | aucune erreur |
| Lint (`npm run lint`) | VERT | 0 erreur, 1 avertissement : `<img>` dans `src/app/page.tsx` ligne 23 (portail) |
| Build (`npm run build`) | VERT | 63 pages statiques |
| Documentation (`npm run docs:check`) | VERT | 47 pages. Premier passage ROUGE (ids en double, `out/` obsolète), VERT après `npm run build` |
| Erreurs Next.js (MCP, port 3000) | VERT | `configErrors` et `sessionErrors` vides avant et après les tests ; aucune erreur de compilation |
| Stories (clair, sombre, axe, débordement) | ROUGE | 218 stories : 210 passent, 8 échouent au premier passage (D1, D3, D4) |
| Parcours des pages (`--project=site`) | ROUGE | 148 passent, 2 échouent (D2) |
| Les 10 pages × 375, 768, 1280, 1440 px | VERT | clair et sombre |
| Mouvement réduit | VERT avec réserve | parcours du compte non vérifié dans ce mode (D2) |
| Interactions des couches | VERT | mini-panier, menu mobile, Filtres, menu du compte, AccountDrawer, MegaMenu, clavier |
| Règles du BRIEF | VERT | pas de couleur en dur, icônes Lucide, pas de `text-transform` dans les composants. Polices Red Hat Display / Manrope : écart déjà validé. Réserve : `src/app/docs/portal.scss` ligne 10 met `.portal__kicker` en majuscules (portail seulement) |
| Performance mobile (fait foi, non bloquante) | AVERTISSEMENTS | voir plus bas |
| Performance ordinateur | AVERTISSEMENTS légers | seuls JS et images dépassent |
| Code React (CRITICAL et HIGH) | VERT avec remarques | voir plus bas |

## Défauts à corriger

**D1. Message de succès illisible quand le champ est désactivé** (stories `EmailSignup › Succès`, `Footer › Inscription : succès`). Reproduit 2 fois sur 2. Axe `color-contrast` (serious), en clair à 375 px.
- Cause : `src/components/ui/TextInput/TextInput.module.scss`, `.root.isDisabled { opacity: var(--opacity-disabled); }` atténue aussi le message de succès (`FieldMessage`). `EmailSignup.tsx` désactive le champ à l'état `success`.
- Correction : ne pas atténuer le message (seuls label et champ).

**D2. Parcours « compte » : le test ne retrouve plus le lien** (`tests/pages.spec.ts` ligne 211, mouvement normal et réduit).
- Le test cherche `/Commandes/` (sensible à la casse) ; le lien s'appelle maintenant « Mes commandes » (`AccountMenu.tsx`).
- Correction : `/commandes/i`. `tests/` est un fichier du plugin : validation du pilote requise.
- La suite du parcours (commande, informations, adresses, déconnexion) n'a pas tourné : à rejouer après correction.

**D3. Story `TextInput › États` instable.** Échoue au premier passage (message d'erreur vérifié pendant l'animation `msg-in`), passe ensuite.
- Correction : `waitFor` dans `TextInput.stories.tsx`, comme `MegaMenu › Open`.

**D4. Première compilation Storybook lente (pas un défaut de code).** `AddressesForm` (3 stories), `StoreFinder › Page`, `FeatureCard › Filled` dépassent 90 s au premier appel, puis passent (1,1 à 1,2 min, 10 s pour FeatureCard).

## Performance mobile (médiane de 3 passages)

Seuils : score ≥ 85, LCP ≤ 2500 ms, CLS ≤ 0,1, TBT ≤ 300 ms, JS ≤ 300 Ko, images ≤ 200 Ko. `performance.bloquant` = false : avertissements. CLS conforme partout. Pages `/compte` mesurées pendant des commandes légères en parallèle (précision réduite).

| Page | Score | LCP | TBT | JS | Images |
| --- | --- | --- | --- | --- | --- |
| accueil | 0,77 | 4757 ms | ok | ok | 231 763 o |
| liste-produits | 0,82 | 3597 ms | ok | 311 009 o | 212 440 o |
| fiche-produit | 0,73 | 4295 ms | 337 ms | 309 269 o | ok |
| panier | 0,72 | 4377 ms | 337 ms | 312 038 o | ok |
| paiement | 0,75 | 4216 ms | 400 ms | 312 182 o | ok |
| compte | 0,71 | 4335 ms | 355 ms | 310 881 o | ok |
| compte-commandes | 0,70 | 4454 ms | 404 ms | 310 995 o | ok |
| compte-commande (10530) | 0,71 | 4301 ms | 353 ms | 311 628 o | ok |
| compte-informations | 0,70 | 4445 ms | 369 ms | 313 066 o | ok |
| compte-magasin | 0,72 | 4380 ms | 351 ms | 314 730 o | ok |

Ordinateur : score, LCP, CLS, TBT conformes sur les 10 pages ; JS (309 à 315 Ko) et images (accueil 232 Ko, liste-produits 212 Ko) dépassent.

## Remarques sur le code (non bloquantes)
- `src/app/(site)/layout.tsx` passe commandes, adresses et magasins à `AccountProvider` (client) pour toutes les pages : données sérialisées dans chaque page (`server-serialization`).
- `src/app/(site)/_components/SiteHeader.tsx` importe `AccountDrawer` et `MiniCart` en statique : import dynamique possible (`bundle-dynamic-imports`), cohérent avec ~310 Ko de JS partout.
- `src/app/page.tsx` : `import * as Icons from "lucide-react"` (impact faible, composant serveur).

## Non vérifié
Rendu visuel d'une fiche composant et du guide de marque à 1280 et 375 px (contrôle du kit Decade) : `docs:check` VERT, contrôle visuel à faire.

## Preuves
- `npm run typecheck` : types générés, tsc sans erreur
- `npm run lint` : `✖ 1 problem (0 errors, 1 warning)`
- `npm run build` : 63/63 pages
- `npm run docs:check` : VERT (47 pages) après build
- `npm run test:stories` : `8 failed … 210 passed (21.5m)` ; rejeu ciblé : 5 passed (D4), 2 failed / 1 passed (D1, D3)
- `npx playwright test --project=site` : `2 failed … 148 passed (2.6m)`
- `npm run perf` et `npm run perf:desktop` : terminés, avertissements seulement
- Rapports : `qa/lighthouse/mobile`, `qa/lighthouse/ordinateur`
