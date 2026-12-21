# Spec Figma → code : méga-menu, menu mobile en couches, drawer de connexion, états des composants

Source : fichier Figma « Boutique démo — pages composées » (https://www.figma.com/design/OOYoKNq3Ne7z5FrBGOj5nW), pages « Méga-menu », « États », « Composants ».
L'intégrateur **n'a pas accès à Figma** : tout ce qu'il faut est ici. Validé par le pilote le 2026-12-01 (« go »).

## Règles non négociables
- Aucun changement dans `design/ds-export/` (lecture seule). Aucune couleur écrite en dur : uniquement les tokens `--color-*`, `--space-*`, `--size-*` (voir `design/ds-export/tokens.json`).
- Angles droits (radius-none) ; pastilles rondes interdites sauf Badge, FilterChip, Radio.
- Icônes : Lucide uniquement, via le composant `Icon` existant (enregistrer les nouveaux noms dans `IconName`).
- Casse de phrase, français. Mouvement sobre : 150–250 ms, `prefers-reduced-motion` respecté.
- Un composant = un fichier `.tsx` + `.module.scss` + une story avec tous les états + test d'interaction.
- Pas de `git commit`, pas de `git push`. L'arbre de travail contient déjà des changements qui ne sont pas à toi : n'y touche pas.
- Écart avec le design system ou le Figma : le lister dans ton rapport, ne pas le décider seul.

## Décision de structure (importante)
Le Figma montre un en-tête simplifié (logo à gauche, liens au centre). **Le code actuel fait foi** : `TopNav` = barre (recherche à gauche, logo centré, panier, compte, menu burger) + rangée de catégories dessous (`size-header-nav`). Ne pas copier la mise en page du Figma : greffer le méga-menu sur la rangée de catégories existante et le menu mobile sur le Drawer gauche existant.

## Contenu du méga-menu (données de démo, à mettre dans `src/mocks/catalog.ts` + type dans `src/mocks/types.ts`)
Niveau 1 = catégorie existante. Niveau 2 = titre de colonne. Niveau 3 = lien. Chaque entrée a 1 ou 2 images (légende + lien). Contenu **inventé, à valider avec l'agence** : le dire dans le rapport.

| Niveau 1 | Colonnes (niveau 2 → niveau 3) | Images (titre — légende) |
| --- | --- | --- |
| Pots de plantes | Par taille → Petits pots, Pots moyens, Grands pots · Par matière → Terre cuite, Céramique, Béton · Accessoires → Soucoupes, Supports, Cache-pots | Nouveautés — Les pots de la saison |
| Céramiques | Vases → Vases hauts, Vases bas, Vases design · Objets → Bougeoirs, Coupes, Sculptures · Collections → Graystone, Grès émaillé, Blanc classique | Vase Graystone — Grès émaillé gris · Collection blanche — Lignes épurées |
| Tables | Tables basses → Chêne massif, Rangement intégré, Plateau amovible · Tables à manger → Rondes, Rectangulaires, Extensibles · Tables d’appoint → Bouts de canapé, Consoles, Bureaux | Table en chêne — Fabriquée par des artisans · Salon — Idées d’aménagement |
| Chaises | Chaises → Chaise Dandy, Chaises empilables, Chaises de bar · Fauteuils → Fauteuil Dandy, Fauteuils en velours, Poufs · Tabourets → Tabourets bas, Tabourets de bar, Bancs | Chaise Dandy — Coque noire, pieds en chêne |
| Vaisselle | Assiettes → Assiettes plates, Assiettes creuses, Assiettes à dessert · Verres et tasses → Verres, Tasses, Mugs · Service → Plats, Saladiers, Carafes | Table dressée — Art de la table · Nouveautés — Grès et porcelaine |
| Couverts | Couverts → Fourchettes, Couteaux, Cuillères · Ménagères → 12 pièces, 24 pièces, Coffrets cadeau · Service → Couverts de service, Louches, Pinces | Couverts en acier — Finition brossée |

Chaque colonne se termine par un lien « Tout voir » (souligné, flèche). Tous les liens pointent vers la liste de produits (`routes.products`) tant qu'il n'y a pas de filtres par URL. Images : réutiliser les fichiers de `public/images` quand ils correspondent (vase `img-10.png`, canapé `img-04.jpg`, fauteuil `img-01.png`), sinon un emplacement neutre `color-surface-hover` avec le texte « Image » (jamais d'image en dur absente du dépôt).

## Phase B — Méga-menu desktop + menu mobile en couches
### Desktop (rangée de catégories visible)
- Chaque lien de niveau 1 est un bouton déclencheur (`aria-expanded`, `aria-controls`) **et** garde son lien vers la catégorie (Entrée = ouvre ; un lien « Tout voir » mène à la catégorie).
- Panneau : pleine largeur sous la rangée, `color-surface-default`, bordure basse `color-border-default`, padding 48 px haut/bas, marge de page habituelle. 3 colonnes (gap 32) à gauche, images à droite (280 × 200, gap 24, légende `h5` + lien `body-small` avec flèche haut-droite).
- Voile `color-overlay` sous le panneau, qui ferme au clic. Ouverture au survol (délai ~120 ms) ET au clic/clavier. Échap ferme et rend le focus au déclencheur. Un seul panneau ouvert à la fois. Pas de `role="menu"`.
- Titre de colonne : `h4`, sans icône. Liens de niveau 3 : hauteur 36 px, `body-medium`, texte `color-text-brand`.
- Largeurs : panneau avec images dès 1280 px ; entre 768 et 1279 px, masquer les images (colonnes seules). Dire dans le rapport si ça diverge.

États des liens de niveau 1 (hauteur de la rangée, zone cliquable ≥ 44 px) :
| État | Rendu |
| --- | --- |
| défaut | texte `color-text-brand`, icône de catégorie 16 px à gauche (gap 8 px), chevron bas 16 px à droite (gap 4 px) |
| survol | fond `color-surface-hover`, texte `color-text-default` |
| focus | anneau 2 px `color-focus-ring`, décalage interne |
| actif (page courante, `aria-current="page"`) | texte `color-text-default`, trait de 2 px `color-brand-primary` sous le lien |
| ouvert (`aria-expanded="true"`) | fond `color-surface-subtle`, texte `color-text-default`, trait de 2 px `color-action-primary` sous le lien, chevron haut |
Icônes de catégorie (Lucide) : Pots de plantes = `sprout`, Céramiques = `amphora`, Tables = meuble de type table (choisir l'icône Lucide la plus proche, le Figma a un dessin maison : le signaler), Chaises = `armchair`, Vaisselle = `utensils`, Couverts = `utensils-crossed`.

États des liens du panneau (niveaux 2/3, hauteur 36 px) : défaut = texte brand, flèche invisible mais réservée ; survol = texte `color-text-default`, souligné, fond `color-surface-subtle`, flèche → visible ; focus = anneau 2 px.

### Mobile / tablette (menu burger, sous le breakpoint de la rangée de catégories) — une couche plein écran par niveau
Dans le Drawer gauche existant (`fullScreenMobile`), remplacer la liste plate par 3 couches :
1. **Couche 1** : barre « Avion » + Fermer ; 6 lignes (une par catégorie) avec pastille d'icône 40 px (`color-surface-subtle`, icône brand 20 px), libellé `body-large`, chevron droite ; en bas, une entrée sombre (`color-surface-inverse`) « Se connecter ou créer un compte » / « Bonjour {prénom} », sous-texte « Mon compte », qui ouvre le drawer de connexion (phase C ; d'ici là, lien vers `/compte/`).
2. **Couche 2** (après tap sur une catégorie) : barre avec bouton retour « Menu » (chevron gauche) + Fermer ; fil d'Ariane `body-small` « Menu › Tables » ; titre de la catégorie ; ligne « Voir tout {catégorie} » (flèche →) ; une ligne par colonne (libellé + chevron droite, **sans icône**) ; puis les images (côte à côte à partir de 768 px, empilées en dessous).
3. **Couche 3** (après tap sur une colonne) : retour « {catégorie} » ; fil d'Ariane « Tables › Tables basses » ; titre ; une ligne par lien (flèche →, sans icône) ; bouton secondaire « Voir toutes les {colonne en minuscules} » ; une image.
- Toutes les lignes : hauteur identique, **69 px**, séparateur bas `color-border-default`, aucun espace entre les lignes.
- États d'une ligne : défaut ; survol = fond `color-surface-subtle` ; focus = anneau 2 px ; appui = fond `color-surface-hover` + trait gauche 4 px `color-brand-primary`.
- Navigation : transition glissée 240 ms (`motion-duration-base`) ; `prefers-reduced-motion` = pas de glissement. À chaque changement de couche le focus va sur le titre de la couche (`tabindex="-1"`), le retour rend le focus à la ligne d'origine. Échap = remonter d'une couche (puis fermer). Chaque couche est un `<nav>` avec `aria-label`.

## Phase A — États des composants de base (indépendante)
Auditer `Button`, `TextInput`, `Checkbox`, `Radio` (déjà dans `src/components/ui/`) : ne rien réécrire de ce qui existe déjà ; ajouter ce qui manque, avec une story « États » qui les affiche tous.
| Composant | États attendus |
| --- | --- |
| Button (primary, secondary, ghost) | défaut, survol, focus, appui, désactivé. Survol/appui primary = `color-action-primary-hover` ; secondary = `color-action-secondary-hover` ; ghost = fond `color-surface-subtle` (survol) / `color-surface-hover` (appui). Focus = anneau 2 px `color-focus-ring`. Désactivé = `opacity: var(--opacity-disabled)` (0,4). |
| TextInput | défaut, survol (fond `color-surface-subtle`, bordure `color-brand-primary`), focus (anneau 2 px), erreur (bordure `color-feedback-error` + message avec icône `circle-alert` sous le champ), désactivé (opacité 0,4, fond `color-surface-subtle`, bordure `color-border-default`). |
| Checkbox | non coché/coché × défaut, survol (non coché : fond `color-surface-hover` ; coché : `color-action-primary-hover`), focus (anneau 2 px), désactivé (0,4). Coché = fond `color-action-primary` + coche blanche. |
| Radio | non sélectionné/sélectionné × défaut, survol (fond `color-surface-hover`), focus (anneau 2 px), désactivé (0,4). Sélectionné = point central 8 px `color-action-primary`. |
Aucun nouveau token n'est nécessaire (`color-action-primary-hover` existe déjà).

## Phase C — Drawer de connexion (après la phase B : même fichier TopNav)
- Le bouton « Mon compte » du TopNav ouvre un `Drawer` à droite (480 px dès 768 px, plein écran en dessous) au lieu de naviguer vers `/compte/`. `Drawer` actuel : voir `src/components/ui/Drawer/Drawer.tsx` (props `side`, `footer`, `title`...).
- `AccountProvider` est aujourd'hui sous `src/app/(site)/compte/` : il faut que l'état de connexion soit disponible dans l'en-tête sur **toutes** les pages du site (remonter le provider dans le layout du site) sans casser `/compte/*` ni la connexion simulée gardée en session.
- En-tête du drawer : bandeau `color-surface-inverse`, titre « Mon compte » `h5` en `color-text-inverse`, bouton Fermer (texte + croix) ; états Fermer : défaut, survol (fond `color-brand-primary`), focus (anneau 2 px blanc).
- Bloc de bienvenue (`color-surface-inverse`, padding 32) : déconnecté = pastille 56 px `color-brand-primary` avec icône `circle-user`, titre `h3` « Connectez-vous pour tout retrouver » ; connecté = pastille 56 px avec les initiales (« IM »), « Bonjour {prénom} » `h3`, nom complet `body-medium`.
- **Déconnecté** : 3 avantages (icône dans pastille 40 px + titre `h5` + texte `body-medium`) : « Vos commandes » — Suivez-les de la préparation à la livraison. · « Votre magasin favori » — Retrouvez ses horaires et s’il est ouvert. · « Vos adresses » — Livraison et facturation prêtes à l’emploi. Pied (bordure haute) : bouton primary « Se connecter », secondary « Créer un compte », mention `body-small` « Cette démo n’enregistre aucune donnée. » (ces deux boutons mènent au formulaire de connexion existant de `/compte/`, ou affichent l'`AuthForm` existant dans le drawer si c'est plus simple : le signaler).
- **Connecté**, 3 sections, chacune avec un titre `h5` au-dessus :
  1. « Ma dernière commande effectuée le {date} » → carte `color-surface-subtle` : « Commande N° {numéro} » `body-medium` + prix (style `price`), statut avec icône, barre de progression à 3 segments (4 px, segment courant `color-brand-primary`, autres `color-border-strong`), lien « Voir la commande ›».
  2. « Mon magasin favori » → ligne bordée `color-border-default` : pastille icône `map-pin`, nom du magasin `h5`, statut Ouvert/Fermé (`color-feedback-success`, icône `check`) et chevron ; états défaut/survol (fond `color-surface-subtle`, bordure `color-border-strong`)/focus.
  3. « Accès rapide » → 4 tuiles 2×2 (Accueil, Commandes, Informations, Magasin : icônes `circle-user`, `package`, `lock`, `map-pin`, mêmes que `AccountMenu`) ; états défaut/survol (`color-surface-hover`)/focus/appui (trait gauche 4 px brand).
  Pied : bouton ghost « Se déconnecter ».
- Données : réutiliser `useAccount()` (dernière commande = `orders[0]`, magasin = `favoriteStoreId`).
- Accessibilité : `Drawer` fournit déjà piège de focus, Échap, retour du focus. Le focus initial va sur le titre.

## Livrables attendus (chaque phase)
1. Code + stories (états) + tests d'interaction.
2. `npm run typecheck`, `npm run lint`, `npm run build` sans erreur.
3. Rapport court : fichiers créés/modifiés, écarts, points à faire valider (contenu inventé, icône « Tables », comportement 768–1279 px, boutons du drawer déconnecté).
