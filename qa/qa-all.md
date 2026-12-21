# QA all — boutique-demo (02/12/2026, passe 4, tour 2)

**Verdict global : VERT.** Les défauts D1, D2 et D3 du tour 1 (ROUGE, gardé dans `qa/qa-all-2026-12-02-passe4-rouge.md`) sont corrigés et revérifiés. Aucun contrôle obligatoire BLOQUÉ. Performance non relancée à ce tour (mesurée au tour 1, non bloquante).

## Tableau des contrôles

| Contrôle | Statut | Détail |
| --- | --- | --- |
| Types (`npm run typecheck`) | VERT | aucune erreur |
| Lint (`npm run lint`) | VERT | 0 erreur, 1 avertissement : `<img>` dans `src/app/page.tsx` ligne 23 |
| Build (`npm run build`) | VERT | 63 pages statiques, routes `/compte/*` présentes |
| Documentation (`npm run docs:check`) | VERT | 47 pages (script seul ; rendu visuel des fiches et du guide de marque non regardé) |
| Stories (rendu, play, axe clair et sombre, débordement) | VERT | 218 sur 218 (`--timeout=120000`, 4,7 min) |
| Parcours du site (`--project=site`) | VERT | 150 sur 150, dont les captures des 10 pages aux 4 largeurs, clair et sombre |
| Mouvement réduit | VERT | chaque parcours rejoué en mode normal et réduit |
| Compte | VERT | connexion simulée, navigation, formulaires, déconnexion, menu mobile des rubriques |
| Interactions et clavier | VERT | menu mobile, mini-panier, filtres, paiement ; stories Keyboard AccountDrawer, MegaMenu, MobileMenu, FiltersSheet |
| Erreurs Next.js (MCP) | VERT | `configErrors`, `sessionErrors` et problèmes de compilation vides |
| Règles du BRIEF | VERT | pas de couleur en dur (commentaires et thème du portail seulement), icônes Lucide, pas de `text-transform` dans le site |
| Code React (CRITICAL, HIGH) | VERT | lecture de contrôle, pas d'audit exhaustif |
| Performance | Avertissements (tour 1) | non bloquante, voir `qa/qa-all-2026-12-02-passe4-rouge.md` |

## Défauts du tour 1, corrigés
- **D1** `src/components/ui/TextInput/TextInput.module.scss` : le message de succès n'est plus atténué (seuls le label et le champ désactivés le sont). Stories TextInput (11) et EmailSignup passent, sans écart axe.
- **D2** `tests/pages.spec.ts` ligne 211 : recherche du lien en `/commandes/i` (validé par le pilote). Parcours du compte VERT aux deux modes.
- **D3** `TextInput.stories.tsx` : `waitFor` sur le message d'erreur. Story États stable.
- **D4** (première compilation lente de Storybook) : plus de dépassement avec un délai de 120 s. Pas un défaut de code.

## À noter (non bloquant)
- Lint : `src/app/page.tsx` ligne 23, `<img>` au lieu de `next/image` (avertissement).
- `src/app/docs/portal.scss` ligne 10 : `text-transform: uppercase` sur le kicker du portail (documentation seulement).
- Performance mobile : score de 0,70 à 0,82 (minimum 0,85), LCP d'environ 4,3 s, JS d'environ 310 Ko sur toutes les pages. Pistes : import dynamique de `AccountDrawer` et `MiniCart` dans `SiteHeader.tsx`, allègement des données passées à `AccountProvider` dans `src/app/(site)/layout.tsx`.
- Non vérifié : rendu visuel d'une fiche composant et du guide de marque à 1280 et 375 px.

## Preuves
- `npm run typecheck` : sans erreur
- `npm run lint` : `✖ 1 problem (0 errors, 1 warning)`
- `npm run build` : `(63/63)`
- `npm run docs:check` : `Verdict : VERT` (47 pages)
- `npm run test:stories -- --timeout=120000` : `218 passed (4.7m)`
- `npm run test:ui -- --project=site --timeout=120000` : `150 passed (2.0m)`
- MCP Next.js : `{"configErrors":[],"sessionErrors":[]}`, `{"issues":[]}`
