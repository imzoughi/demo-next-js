# Chiffrage — boutique-demo

Généré par `/decade-front:audit` (skill decade-chiffrage), paramètres du 2026-10-13. Stack nextjs · abonnement max20x · un modèle par tâche · premier projet du pilote.

## À retenir

| | Médiane (P50) | **Engagement (P80)** | Prudent (P90) |
|---|---|---|---|
| Pilote + plugin · délai | 4,5 j | **5,5 j ouvrés** | 5,5 j |
| Pilote + plugin · travail du pilote | 4,5 j | 5 j | 5 j |
| Dev front classique · travail | 29,5 j | 33 j | 35 j |

- **Date à annoncer** : 5,5 jours ouvrés après le GO (2 semaines), hors dépendances externes ci-dessous. Huit projets sur dix tiennent ce délai si les paramètres sont justes.
- Coût du pilote au P80 : 2 413 € (500 €/j) · dev front classique au P80 : 16 483 €.
- Agents : 15,5 h (P50) à 17,5 h (P80) de travail machine, réparties selon le quota de l’abonnement.

## Volumétrie

| Classe | Composants | Pages |
|---|---|---|
| S | 15 | 0 |
| M | 14 | 3 |
| L | 8 | 7 |
| XL | 0 | — |
| **Total** | **37** | **10** (dont 6 absente(s) du Figma) |

Composants qui pèsent le plus : Drawer (L), MiniCart (L), FiltersSheet (L), TopNav (L), Filters (L), ProductDetails (L), ShoppingBasket (L), AuthForm (L).

## Dépendances externes (hors chiffrage)

- Paiement absent du Figma : à valider par le client
- Espace client (compte, commandes, informations, magasin) absent du Figma : composé avec le kit, écart accepté
- Carte des magasins : fond OpenStreetMap, service externe à valider pour la production

Chaque dépendance décale la date du temps de réponse de celui qui la tient (agence, client) : à annoncer comme une condition, pas à cacher dans la marge.

## Hypothèses

- Scores de l’audit : A 77.5 / 100, B 50 / 100 (A < 80 : agents +10 %) (B < 75 : affinage UX, +2 h de pilote).
- Dev front : un dev confirmé, documentation non comptée ; temps par classe dans `parametres.json`.
- Plugin : temps d’agents et de pilote par classe, calés sur Avion ; 6 h de pilote par jour ; 7 h d’agents par jour avec l’abonnement max20x.
- Une erreur commune au projet (de −15 % à +40 %) est tirée à chaque scénario : elle élargit la fourchette, comme dans la réalité.
- 5 000 scénarios tirés ; P80 = la valeur que 80 % des scénarios ne dépassent pas.

Le détail par composant est dans `audit/chiffrage-inventaire.json` : le pilote peut y changer une classe, puis relancer `node "<plugin>/skills/decade-chiffrage/chiffrage.mjs"`.
