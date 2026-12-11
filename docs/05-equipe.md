## Rôles
| Sprint | Scrum master |
|--------|--------------|
| 0 | Alek |
| 1 | Marco |
| 2 | William |
| 3 | Lotfi |

**Product owner** : Xavier

## Rituels
- **Melee/Scrum**: Au début de chaque cours de Projet 3, nous allons nous rencontrer pendant 10 minutes debout.
- **Planification du sprint**: Au premier cours de chaque sprint, nous allons répartir les tâches à réaliser durant le sprint.
- **Revue/rétrospective**: Au dernier cours de chaque sprint, nous allons nous rencontrer pour discuter de toutes les choses qui se sont bien ou mal passées. Nous devons sortir de la rétrospective avec au **minimum** un point à changer/améliorer.
- **Communication hors des cours**: Tous les membres s'engagent à répondre dans le groupchat dans un délai maximal de 24hrs.
- **Communication du groupe**: Toutes les discussions concernant le projet devraient être dans le groupchat pour éviter de prendre des décisions où tous les membres ne sont pas au courant.
- **Retards**: Lorsqu'un membre de l'équipe sait qu'il va être en retard au cours de projet, il doit en informer les autres dès que possible.

## Définition de terminé
Nous considérons qu'un récit est terminé lorsque:
- Un autre membre de l'équipe à double check le pull request;
- Les tests automatisés couvrent le comportement ajouté;
- Tous les critères du récit sont accomplis;
- Associer chaque pull request à un récit lors de la completion;
- L'application démarre toujours avec le Docker après les modifications;
- Lors de la completion d'un épique ou récit important, avertir les autres membres de l'équipe dans le groupchat.

## Conventions
- Vérification du code par un autre membre de l'équipe lorsque le code est considéré comme étant terminé par le membre l'ayant écrit;
- Nommer les branches avec le numéro du ticket et description globale du récit. Ex: 3-recherche-artiste-titre;
- 2 branches principales resteront toujours: main & dev. Main sert comme branche de remise/production. Dev sert comme branche principale secondaire de développement du sprint. Les branches de développement des récits sont créées à partir de dev;
- Garder les commits simples. Un commit par fonctionnalité ajoutée. Généralement un verbe et courte description de l'ajout.

## Contribution individuelle Sprint 0
| Membre | Contributions à la soumission | Issues |
|--------|-------------------------------|--------|
| Alek | Rédaction des documents 02-backlog & 05-équipe. Double check de tous les autres documents.  | [#25](https://github.com/xpelletier07/M9_TCG/issues/25), [#10](https://github.com/xpelletier07/M9_TCG/issues/10), [#12](https://github.com/xpelletier07/M9_TCG/issues/12), [#13](https://github.com/xpelletier07/M9_TCG/issues/13) |
| Lotfi | Rédaction des documents 01-vision & 04-sprint. Tests de postgresql & début du setup de la BD. | [#9](https://github.com/xpelletier07/M9_TCG/issues/9), [#4](https://github.com/xpelletier07/M9_TCG/issues/4) |
| Marco | Rédaction du journal à chaque séance. Rédaction du document 06-risques. | [#6](https://github.com/xpelletier07/M9_TCG/issues/6), [#14](https://github.com/xpelletier07/M9_TCG/issues/14) |
| Xavier | Conception des issues et setup du projet GitHub. Setup du Docker. Setup du CI/CD | [#3](https://github.com/xpelletier07/M9_TCG/issues/3), [#5](https://github.com/xpelletier07/M9_TCG/issues/5), [#10](https://github.com/xpelletier07/M9_TCG/issues/10) |
| William | Création du diagramme entité-relation. Rédaction du document 03-conception. | [#11](https://github.com/xpelletier07/M9_TCG/issues/11) |


## Contribution individuelle sprint 1
| Membre | Contributions à la soumission | Issues |
|--------|-------------------------------|--------|
| Alek | Frontend & backend pour la collection | [#5](https://github.com/xpelletier07/M9_TCG/issues/5), [#57](https://github.com/xpelletier07/M9_TCG/issues/57), [#58](https://github.com/xpelletier07/M9_TCG/issues/58) |
| Lotfi | Frontend & backend pour le dashboard (inclus les drops de cartes) | [#54](https://github.com/xpelletier07/M9_TCG/issues/54), [#71](https://github.com/xpelletier07/M9_TCG/issues/71)|
| Marco | Thème/CSS général, frontend & backend pour la connection et l'inscription, sidebar | [#32](https://github.com/xpelletier07/M9_TCG/issues/32), [#34](https://github.com/xpelletier07/M9_TCG/issues/34), [#40](https://github.com/xpelletier07/M9_TCG/issues/40), [#44](https://github.com/xpelletier07/M9_TCG/issues/44) |
| Xavier | Aide générale partout,  | [#5](https://github.com/xpelletier07/M9_TCG/issues/5), [#49](https://github.com/xpelletier07/M9_TCG/issues/49), [#71](https://github.com/xpelletier07/M9_TCG/issues/71), [#73](https://github.com/xpelletier07/M9_TCG/issues/73), [#82](https://github.com/xpelletier07/M9_TCG/issues/82)[#86](https://github.com/xpelletier07/M9_TCG/issues/86) |
| William | Frontend & backend pour l'inventaire | [#48](https://github.com/xpelletier07/M9_TCG/issues/48), [#49](https://github.com/xpelletier07/M9_TCG/issues/49) |

Notre définition de "terminé" n'a pas changé mais 2 récits mis dans le tableau n'ont pas étés à 100% complétés. Pour la connexion, la connexion OF2 était un could, et sera peut être implémentée dans un sprint futur. Pour le système de drops périodique de cartes, nous avons mis un placeholder pour la démonstration et la remise du sprint 1 mais la matière pour cette fonctionalité (WebSocket) n'as pas encore étée vue et sera aussi donc complété dans un sprint futur.

## Contribution individuelle sprint 2
| Membre | Contributions à la soumission | Issues |
|--------|-------------------------------|--------|
| Alek | Le système de booster packs (paquets de cartes) et les pull request | [#130](https://github.com/xpelletier07/M9_TCG/issues/130),[#131](https://github.com/xpelletier07/M9_TCG/issues/131),  |
| Lotfi | Le système de drop communs | [#35](https://github.com/xpelletier07/M9_TCG/issues/35), [#55](https://github.com/xpelletier07/M9_TCG/issues/55) |
| Marco | Connexion avec Github (OAuth) et base pour la monnaie virtuel du jeu | [#45](https://github.com/xpelletier07/M9_TCG/issues/45), [#128](https://github.com/xpelletier07/M9_TCG/issues/128) |
| Xavier | Pull request et import socket.io | [#138](https://github.com/xpelletier07/M9_TCG/issues/138) |
| William | Amélioration de l'affichage, profil et setting user | [#126](https://github.com/xpelletier07/M9_TCG/issues/126) |

## Contribution individuelle sprint 3
| Membre | Contributions à la soumission | Issues |
|--------|-------------------------------|--------|
| Alek | Vente sur le Bazaar: table et routes des ventes, création/suppression d'offres, Socket.IO pour le Bazaar, frontend et modal de vente, tests des ventes | [#46](https://github.com/xpelletier07/M9_TCG/issues/46), [#47](https://github.com/xpelletier07/M9_TCG/issues/47), [#225](https://github.com/xpelletier07/M9_TCG/issues/225) |
| Lotfi | Implémentation finale des decks, historique de combats dans le dashboard, pop-up d'abandon, correction de la taille des cartes et affichage des capacités dans les decks | [#158](https://github.com/xpelletier07/M9_TCG/issues/158), [#150](https://github.com/xpelletier07/M9_TCG/issues/150), [#210](https://github.com/xpelletier07/M9_TCG/issues/210), [#227](https://github.com/xpelletier07/M9_TCG/issues/227) |
| Marco | Achat sur le Bazaar (restructuration en pages accueil/achat/vente, modal d'achat, achat des 5 moins chers), historique d'achat, filtres, Socket.IO dans l'achat et l'historique, thème sombre des cartes, journal de bord | [#45](https://github.com/xpelletier07/M9_TCG/issues/45), [#47](https://github.com/xpelletier07/M9_TCG/issues/47), [#222](https://github.com/xpelletier07/M9_TCG/issues/222), [#223](https://github.com/xpelletier07/M9_TCG/issues/223), [#226](https://github.com/xpelletier07/M9_TCG/issues/226) |
| Xavier | Gameplay du combat (moteur, animations, reconnexion), capacités spéciales et budget de capacités, gestion des tokens invalides, tests, decks par défaut, pull requests et documentation de remise | [#52](https://github.com/xpelletier07/M9_TCG/issues/52), [#61](https://github.com/xpelletier07/M9_TCG/issues/61), [#202](https://github.com/xpelletier07/M9_TCG/issues/202), [#206](https://github.com/xpelletier07/M9_TCG/issues/206), [#229](https://github.com/xpelletier07/M9_TCG/issues/229), [#232](https://github.com/xpelletier07/M9_TCG/issues/232), [#221](https://github.com/xpelletier07/M9_TCG/issues/221), [#237](https://github.com/xpelletier07/M9_TCG/issues/237) |
| William | Interface du matchmaking et parties privées, design des cartes manquantes et des modals, middlewares d'authentification, tests, correction de la disparition des packs | [#51](https://github.com/xpelletier07/M9_TCG/issues/51), [#160](https://github.com/xpelletier07/M9_TCG/issues/160), [#173](https://github.com/xpelletier07/M9_TCG/issues/173), [#212](https://github.com/xpelletier07/M9_TCG/issues/212), [#215](https://github.com/xpelletier07/M9_TCG/issues/215) |
