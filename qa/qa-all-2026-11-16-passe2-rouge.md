# QA all — boutique-demo (16/11/2026, passe 2)

**Verdict global : ROUGE.** Un seul contrôle obligatoire échoue : types et build (`npm run check`). Cause : un fichier généré corrompu, pas le code du site. Tout le reste passe. Passe 1 (BLOQUÉ) gardée dans `qa/qa-all-2026-11-16-passe1-bloque.md`.

## Tableau
| Contrôle | Statut | Détail |
| --- | --- | --- |
| Lint | VERT (1 avertissement) | `src/app/page.tsx:23` `<img>` |
| Types | ROUGE | 9 erreurs, toutes dans `.next/dev/types/routes.d.ts` (l. 73–85, bloc `LayoutProps` dupliqué et tronqué). Aucune erreur dans `src/` ni `tests/` |
| Build | ROUGE | « Compiled successfully » puis « Failed to type check » sur le même fichier |
| Documentation | VERT | 44 pages |
| Stories | VERT | 197 réussies (clair et sombre, play, axe) |
| Parcours de pages | VERT | 62 réussis (axe, mouvement réduit, menus, drawers, filtres, achat, compte) |
| Captures | VERT | 88 réussies (`qa/captures-passe13/`) |
| Accessibilité, mouvement | VERT | couverts par les 62 parcours |
| Performance mobile | AVERTISSEMENTS | 10 pages mesurées, aucune 404 ; non bloquant |
| Performance ordinateur | AVERTISSEMENTS | 3 dépassements, non bloquant |
| Code React | 1 réserve | `src/app/page.tsx:5,13` `import * as Icons from "lucide-react"` (tree-shaking) ; page portail, pas le site |
| Règles du BRIEF | aucun écart relevé | contrôle de la casse non exhaustif |
| Erreurs Next.js | partiel | `get_compilation_issues` : aucune ; `get_errors` : pas de navigateur connecté |

## Ce qui reste rouge
1. **Supprimer `.next/dev/types/`** (fichier généré, recréé par Next), puis relancer `npm run check`. Cause probable : `next typegen` écrit en même temps que `npm run dev`. Si cela revient : arrêter `npm run dev` pendant la QA.
2. Les parcours, captures, doc et performance ont tourné sur un `out/` non garanti à jour (le build n'est pas allé jusqu'à l'export). Après correction : `npm run check` puis `npm run perf` et `npm run perf:desktop` sont à rejouer.
3. `qa/perf.json` n'est pas mis à jour (anciennes lignes sans `appareil`). Il sera écrit à la passe suivante, avec les 20 lignes mesurées sur le build à jour.

## Avertissements de performance (non bloquants, `performance.bloquant` = false)
- **Mobile (fait foi)** : LCP > 2,5 s partout (3,5 à 4,1 s) ; score < 85 sur 8 pages (75 à 84) ; TBT > 300 ms sur fiche-produit (317), compte (358), compte-informations (334), compte-magasin (340) ; images accueil 231 Ko et liste-produits 212 Ko (seuil 200) ; JS compte-magasin 307,5 Ko (seuil 300). CLS conforme partout.
- **Ordinateur** : seulement images accueil et liste-produits, et JS compte-magasin. Mesure possiblement dégradée par des tests lancés en parallèle.

## Preuves
`npm run check` → `routes.d.ts(85,1): error TS1160: Unterminated template literal` · `npm run lint` → 0 erreur / 1 avertissement · `docs:check` → VERT · `test:stories` → 197 passed · `pages.spec.ts` → 62 passed · `shots` → 88 passed · `perf` et `perf:desktop` → `Done running autorun.` (code 0).
