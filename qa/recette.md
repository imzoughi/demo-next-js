# Recette pilote — boutique-demo

QA : `qa/qa-all.md` **VERT** (passe 4, tour 2, 02/12/2026) — lot après la v1.1.0 : méga-menu, tiroir du compte, corrections du champ désactivé.
Site : `npm run build` puis `npm start`, ou `npm run dev` (http://localhost:3000). Version publiée : https://imzoughi.github.io/demo-next-js/
Comparer à la dernière référence : `qa/captures-passe13/` (ou `qa/captures-passe12/<page>-light-<largeur>.png`).
Connexion au compte : e-mail valide et mot de passe quelconque (démo, rien n'est envoyé).

## Nouveautés de ce lot (ordinateur 1280 puis téléphone 375)
- [ ] **Méga-menu** — barre de navigation, toutes les pages · regarder : s'ouvre au survol et au clavier, Échap le ferme, le focus revient sur son bouton
- [ ] **Tiroir du compte** — icône compte de l'en-tête · regarder : déconnecté (connexion) et connecté (rubriques) ; Échap le ferme, le focus revient
- [ ] **Menu du compte** — `/compte/` · regarder : libellés « Accueil », « Mes commandes », « Mes informations », « Mon magasin »
- [ ] **Lettre d'information (pied de page)** — message « Merci, vous êtes inscrit » lisible en clair et en sombre, champ désactivé après l'inscription
- [ ] **Thème sombre** sur le méga-menu et le tiroir du compte

## Pages (contrôle rapide)
- [ ] **Accueil** — `/accueil/`
- [ ] **Liste produits** — `/liste-produits/` · regarder : bouton « Filtres » sur téléphone
- [ ] **Fiche produit** — `/fiche-produit/`
- [ ] **Panier** — `/panier/`
- [ ] **Paiement** — `/paiement/`
- [ ] **Compte** — `/compte/` (déconnecté puis connecté)
- [ ] **Mes commandes** — `/compte/commandes/`
- [ ] **Fiche de commande** — `/compte/commandes/10530/`
- [ ] **Mes informations** — `/compte/informations/`
- [ ] **Mon magasin** — `/compte/magasin/`

## À trancher (écarts non bloquants)
- [ ] Performance mobile en avertissement : score de 0,70 à 0,82 (minimum 0,85), LCP d'environ 4,3 s, JS d'environ 310 Ko partout. Accepter, ou demander l'optimisation (import dynamique de `AccountDrawer` et `MiniCart`).
- [ ] Images de l'accueil (232 Ko) et de la liste produits (212 Ko) au-dessus du budget de 200 Ko.
- [ ] Onglets du compte : débordement de 8 px entre 768 et 782 px avec barre de défilement Windows.
- [ ] Fonds de carte OpenStreetMap (service externe, attribution affichée).

## Fin
- [ ] Recette validée → mettre à jour « Recette du pilote » dans `BRIEF.md` (date du jour), puis lancer `/decade-front:publish`.
