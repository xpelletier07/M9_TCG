# Ceci est le logs pour les test et fix avant la remise Finale

## Auth
- {} S'assurer que le token est valide en plus de savoir si il est présent

## Combat

- {x} Le label d'abandon n'est pas lisible en Light Mode. Il faudrait le modifier
- {x} Lorsqu'un joueur abandonne, le joueur ne voit pas son pop-up de defaite


## Bazaar
- {} Implementer le nouveau model pour les cartes (Details de achat et de ventes)
- {} Retirer la quantité lors de l'Achat
- {} (opt) Mettre en gris les cartes qui ne possède aucune offre (Achat)
- {} Ajouter un bouton / champ pour une valeur custom pour vendre ses cartes.
- {} WebSocket: Lorsque on achete une carte , les offres de ventes ne sont pas broadcast sur les autres utilisateurs.
- {} Fix le Css du bazaar


## Collection / Inventaire

- {} En split screen, le label de carte (dans collection et inventaire) est trop grand pour l'espace disponible et n'est pas accessible. CSS à changer / Nouveaux models à implementer
- {} Les filtres de cartes ne sont pas conventionnel. À changer.
- {} Lorsque on veut ouvrir un pack et qu'il a un problème de validiter du token, le pack disparait.
- {} Taille de cartes varies selon la description et capacite

## Autre