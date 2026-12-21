# QA all — boutique-demo (16/11/2026, après mise à jour performance 1.8.9)

**Verdict global : BLOQUÉ.** Des contrôles obligatoires n'ont pas pu tourner. Aucun code modifié par le contrôleur. L'ancien rapport VERT du 14/10/2026 est gardé dans `qa/qa-all-2026-10-14.md`.

## Mise à jour 1.8.9 faite avant le contrôle
`performance.routes` ajouté à `decade.config.json` (5 pages du compte) · `lighthouserc.cjs`, `lighthouserc.desktop.cjs` et `scripts/serve-static.mjs` remplacés par ceux du skill · script `perf` → `--config=./lighthouserc.cjs` · page `/docs/performance` avec colonne « Appareil ».

## Tableau
| Contrôle | Statut | Détail |
| --- | --- | --- |
| Lint | VERT (1 avertissement) | `src/app/page.tsx:23` `<img>` au lieu de `next/image` |
| Types | VERT | `next typegen && tsc --noEmit` |
| Build | VERT | 60 pages statiques |
| Documentation | VERT | `docs:check` : 44 pages |
| Stories | BLOQUÉ | script `test:stories` absent de `package.json` ; Storybook (6006) arrêté |
| Interactions (`test:ui`) | BLOQUÉ | seul `tests/stories.spec.ts` existe, il exige Storybook ; aucun parcours de page |
| Captures (`shots`) | BLOQUÉ | aucun test `@shots` (« No tests found ») |
| Accessibilité / Mouvement | BLOQUÉ | passent par les tests Playwright |
| Performance mobile et ordinateur | BLOQUÉ | port 4100 occupé (PID 10136) : `EADDRINUSE` |
| Code React, erreurs Next.js, règles du BRIEF | NON FAIT | verdict déjà bloqué ; pas de `npm run dev` |

## Preuves
- `npm run check` → `Verdict : VERT` (lint 0 erreur / 1 avertissement, build 60/60)
- `npm run perf` et `npm run perf:desktop` → `Error: listen EADDRINUSE: address already in use 127.0.0.1:4100`
- `npm run test:stories` → `Missing script: "test:stories"`
- `npm run test:ui` → `Storybook ne répond pas sur http://localhost:6006` (1 failed)
- `npm run shots` → `Error: No tests found`
- `qa/perf.json` non mis à jour (10 anciennes lignes sans `appareil`).

## Ce qui reste à régler
1. Libérer le port 4100 (PID 10136, sans doute un ancien serveur de mesure), puis relancer `npm run perf` et `npm run perf:desktop` : attendu 20 lignes dans `qa/perf.json`.
2. Ajouter `"test:stories": "playwright test tests/stories.spec.ts"` et lancer `npm run storybook`.
3. Les tests de parcours de page et `@shots` (4 largeurs) sont absents de `tests/` : à recréer depuis le skill `decade-qa` (étape intégrateur). Les passes du 14/10 s'appuyaient sur des scripts ponctuels.
4. Lancer `npm run dev` pour le contrôle des erreurs Next.js.
5. Plus tard : remplacer le `<img>` de `src/app/page.tsx`.
