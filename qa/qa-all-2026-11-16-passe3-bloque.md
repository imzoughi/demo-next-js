# QA all — boutique-demo (16/11/2026, passe 3)

**Verdict global : BLOQUÉ.** Aucun défaut de code prouvé, mais le contrôle obligatoire « Erreurs Next.js » n'a pas pu tourner : le serveur `npm run dev` n'est pas joignable en MCP. Sans lui, le VERT est interdit. Passe 2 (ROUGE, fichier généré corrompu) gardée dans `qa/qa-all-2026-11-16-passe2-rouge.md`. Cette fois, types et build passent.

## Cause du BLOQUÉ
- `nextjs_index` (auto-découverte) : « No running Next.js dev servers with MCP enabled found ».
- `nextjs_index` avec port 3000 : « No MCP tools found on port 3000 ».
- À faire par le pilote : lancer `npm run dev` dans un autre terminal, puis rejouer ce seul contrôle (`get_errors` doit être vide).

## Point à surveiller (instable)
- Story `Sections de page/Compte/StoreFinder › Show On Map` : échec 2 fois sur 3 quand deux suites tournent en même temps. Erreur : « fonction play en échec : expected null not to be null » (`waitFor` de `.leaflet-popup`, 5 s) — `src/app/(site)/compte/_components/StoreFinder.stories.tsx` l. 24.
- Relancée seule (`npm run test:stories -- -g "StoreFinder"`) : 2 réussies, mais en 1,3 min (très lent pour `Page` et `Show On Map`).
- Correction attendue (intégrateur) : fiabiliser l'attente de la bulle (délai plus large, ou ne pas dépendre des tuiles OpenStreetMap) et comprendre la lenteur. Défaut du composant ou du réseau : à diagnostiquer.

## Tableau
| Contrôle | Statut | Détail |
| --- | --- | --- |
| Lint | VERT (1 avertissement) | `src/app/page.tsx` 23:19, `<img>` au lieu de `next/image` (logo optionnel du portail) |
| Types | VERT | `next typegen && tsc --noEmit` passe |
| Build (`npm run check`) | VERT | 60 pages statiques générées |
| Documentation | VERT | 44 pages ; fiche composant et guide de marque non ouverts dans un navigateur (seul `docs:check` a tourné) |
| Stories (197) | VERT sous réserve | `test:stories` : 196 réussies, 1 échec (StoreFinder › Show On Map) ; relance isolée : 2/2 |
| Parcours de pages | VERT | 10 pages à 375 et 1280 px (axe, structure, erreurs JS), compte déconnecté, menu mobile, mini-panier (piège de focus, Échap), ajout au panier jusqu'au paiement, filtre et tri, panneau Filtres mobile, validation du paiement, compte, focus clavier |
| Mouvement réduit | VERT | mêmes 30 tests rejoués en mouvement réduit |
| Captures (88) | VERT | 11 pages × 4 largeurs × clair et sombre passent ; images non inspectées visuellement |
| Accessibilité (axe) | VERT | aucun problème sérieux |
| Performance mobile (fait foi) | AVERTISSEMENTS | non bloquant (`performance.bloquant: false`) |
| Performance ordinateur | AVERTISSEMENTS légers | 3 avertissements, informatif |
| Code React / Vercel | OK (lecture partielle) | pas de barrel problématique ; Leaflet en import dynamique ; pas de cascade d'`await` |
| Règles du BRIEF | OK | pas de couleur en dur hors tokens et thèmes de doc ; pas de `uppercase` sur le site ; Lucide ; polices Red Hat Display et Manrope (écart validé) |
| Erreurs Next.js (`get_errors`) | BLOQUÉ | voir « Cause du BLOQUÉ » |

## Performance mobile (médiane de 3 passages, 10 pages)
- Score 0,79 à 0,84, sous 0,85 sur les 10 pages : accueil 0,80 · liste-produits 0,80 · fiche-produit 0,82 · panier 0,82 · paiement 0,84 · compte 0,81 · compte-commandes 0,80 · compte-commande 0,79 · compte-informations 0,79 · compte-magasin 0,80.
- LCP 3,76 à 4,48 s, au-dessus de 2,5 s partout (accueil 4,48 s, liste-produits 4,35 s).
- TBT : panier 338 ms (> 300).
- Images : accueil 231 763 o et liste-produits 212 440 o (> 200 Ko).
- JS : compte-magasin 307 509 o (> 300 Ko, de 309 o). CLS : aucun avertissement.
- Rapports : `qa/lighthouse/mobile`. `qa/perf.json` pas mis à jour sur cette passe.
- Pistes (intégrateur, avec Chrome DevTools MCP) : LCP (image principale accueil et liste : taille, priorité, format), poids des images, JS de compte-magasin, TBT du panier.

## Performance ordinateur
3 avertissements : images de l'accueil et de la liste-produits, JS de compte-magasin. Le reste est conforme.

## Preuves
- `npm run check` : « Verdict : VERT » ; build « Generating static pages (60/60) » ; lint « 0 errors, 1 warning ».
- `npm run test:stories` : « 1 failed … 196 passed (12.0m) ». `npm run test:ui` : « 1 failed … 346 passed (14.7m) » (le même échec). `-g "StoreFinder"` : « 2 passed (1.3m) ».
- `npm run perf` et `npm run perf:desktop` : « Done running autorun. », seuils en avertissement uniquement.
- Next DevTools MCP `nextjs_index` : aucun serveur trouvé.

## Pour atteindre le VERT
1. Pilote : lancer `npm run dev`, puis rejouer le contrôle `get_errors`.
2. Intégrateur : fiabiliser `StoreFinder › Show On Map`.
3. Optionnel (à décider avec le pilote) : traiter la performance mobile.
4. Optionnel : vérifier visuellement une fiche composant et le guide de marque à 1280 et 375 px.

Aucun fichier du dépôt modifié par le contrôleur.
