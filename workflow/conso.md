# Consommation de tokens — boutique-demo (nextjs)

**Total : 28,0 M tokens** sur 98 tours et 11 sessions — dont 26,6 M relus depuis le cache (facturés environ 10 fois moins cher) et 175 k produits.

## Par étape
| | Total | dont entrée neuve | dont cache relu | Sortie |
|---|---|---|---|---|
| 7 · Publier | 17,7 M | 674 k | 16,9 M | 107 k |
| 0 · Pilotage | 9,6 M | 542 k | 9,0 M | 64 k |
| 7 · Livré | 712 k | 47 k | 661 k | 4 k |

## Par modèle
| | Total | dont entrée neuve | dont cache relu | Sortie |
|---|---|---|---|---|
| opus | 27,3 M | 1,2 M | 25,9 M | 169 k |
| haiku | 739 k | 100 k | 633 k | 6 k |

## Où agir
- Une étape au-dessus de son budget : regarder ses tours dans workflow/logs/tokens.jsonl (commande, agents).
- Beaucoup d’opus hors audit et escalade : vérifier "model" dans .claude/settings.json et modeles dans decade.config.json.
- Cache relu très élevé dans une session : /compact entre deux étapes.
