## Objectifs pour chaque sprint

| Sprint | Durée | Objectifs | Récits | Incrément démontrable |
|--------|-------|-----------|--------|-----------------------|
| 1 | ~3 semaines | Pages principales communes (login/signup, dashboard, inventaire) |  | Les utilisateurs peuvent s'inscrire, se connecter et voir les pages principales de l'app. |
| 2 | ~3 semaines | Fonctionnalités principales (Bazaar, finition inventaire, deck builder), 2FA |  | Les utilisateurs peuvent voir leur inventaire. Le Bazaar est mostly fonctionnel, sauf peut être pour la systématique temps réelle des prix. |
| 3 | ~5 semaines | Finition Bazaar. Système de drops. Système de combats. |  | Bazaar completement terminé. Le système de drops partagées est fonctionnel. Les combats dans l'arène sont possibles. |

## Capacité
| Élément | Calcul |
|---------|--------|
| Blocs de cours | 6 * 3h = 18h |
| Travail personnel | 3h/semaine * 3 semaines = 9h |
| Total par personne | 9 + 18 = 27h |
| Équipe de 5 | 27 * 5 = 135h |
| Moins rituels et autres légères pertes de temps (~25%) | 135 * 0.75 = 101h|
| Grand total | 101 heures de développement |

Puisque nous n'avons jamais tous travaillé ensemble, il est difficile de déterminer la cadence avec laquelle nous allons pouvoir travailler. Notre premier réflexe est de dire qu'une tâche normale (2 pts) équivaut environ à 3hrs de travail. Avec cet estimé, nous pouvons vaguement nous donner une charge d'environ 45 points. Nous réduisons aussi ce chiffre de -30% en prennant en compte notre optimisme, tel que recommandé par notre professeur et ses notes de cours.
( (101 / 1,5) * 2/3 = 44,44... ≈ 45) 

## Ordre d'abandon
| Priorité d'abandon | Issue | Raison | 
|--------------------|-------|--------|
| 1 | [#63](https://github.com/xpelletier07/M9_TCG/issues/63) | Cette fonctionnalité serait peut-être utile lors du déploiement global de l'application, mais elle est complêtement inutile pour notre objectifs actuelle (on ne demandra pas de vrai argent, pour le moment en tout cas). |
| 2 | [#62](https://github.com/xpelletier07/M9_TCG/issues/62) | Faire un système d'échange entre joueurs serait peu important contre le nombre de temps de développement qu'il va prendre à l'équipe |
| 3 | [#50](https://github.com/xpelletier07/M9_TCG/issues/50) | Ajouter des effets uniques au cartes serait une fonctionnalité incroyable mais coûteuse à produire. Malgré que cette fonctionnalité soit importante, elle n'est pas indispensable. |








## Objectif du sprint 1
Version alpha contenant les fonctionalitées primaires: login/signup, dashboard, drop de cartes simplifié (la matière du protocole WebSocket n'as pas été vue encore), catalogue de toutes les cartes, inventaire du joueur, sidebar pour naviguer entre les pages.

## Récits engagés
| Numéro Récit | Titre du Récit | Points | Commentaires |
|--------------|----------------|--------|--------------|
| [#32](https://github.com/xpelletier07/M9_TCG/issues/32) | Formulaire d'inscription | 3 |  |
| [#34](https://github.com/xpelletier07/M9_TCG/issues/34) | Formulaire de connexion | 3-5 | Ce qui à été fait, est un 3, il manque juste le OF2, ce qui sera fait dans les prochains sprints |
| [#44](https://github.com/xpelletier07/M9_TCG/issues/44) | Navigation entre les pages | 3 | Inclus aussi le thème principal du site |
| [#48](https://github.com/xpelletier07/M9_TCG/issues/48) | Implémentation de l'inventaire | 3 |  |
| [#49](https://github.com/xpelletier07/M9_TCG/issues/49) | Implémentation des Decks | 2 |  |
| [#54](https://github.com/xpelletier07/M9_TCG/issues/54) | Système de booster périodiques | 3 |  |
| [#55](https://github.com/xpelletier07/M9_TCG/issues/55) | Système de drop communs | 8 | Placeholder pour l'instant, nous allons completer lorsque le protocole WebSocket sera vu en cours. Nous n'allons donc pas compter les points pour le sprint 1|
| [#57](https://github.com/xpelletier07/M9_TCG/issues/57) | Page de Catalogue - User | 5 |  |
| [#58](https://github.com/xpelletier07/M9_TCG/issues/58) | Page de Catalogue - Admin | 3 |  |
| [#71](https://github.com/xpelletier07/M9_TCG/issues/71) | Créer le Dashboard | 2 |  |

Grand total des points: 3 + 3 + 3 + 3 + 2 + 3 + 5 + 3 + 2 = 27

Notre estimé de base était de 45 points pour le sprint 1. Nous pouvons voir que l'estimé était extrêment optimiste et nous avons conclus que c'était en majeur partie dû à l'estimé de temps par point. Nous avions premièrement pensé à 1,5 hrs par point mais si nous recalculons avec 3hrs par point, on arrive à 23 points pour un sprint, ce qui est beaucoup plus proche de notre vélocité réelle. Nous estimons donc qu'en 3 semaines, en tant qu'équipe, nous pouvons completer l'équivalent de 25 points par sprint.





## Objectif du sprint 2
Version béta améliorant les fonctionnalités du sprint 1 et posant les bases du temps réel: nouveau design des cartes, connexion avec GitHub (OAuth), drops de cartes et de boosters finalisés sur le dashboard, page de claims, installation de Socket.IO avec une première version de la page de combat et de son chat, ainsi que la documentation de planification du combat et du Bazaar. L'achat sur le Bazaar est complété, mais la vente a été déplacée au sprint 3 (voir ci-dessous).

## Récits engagés
| Numéro Récit | Titre du Récit | Points | Commentaires |
|--------------|----------------|--------|--------------|
| [#34](https://github.com/xpelletier07/M9_TCG/issues/34) | Formulaire de connexion (OAuth GitHub) | 5 | Il reste seulement A2F à implémenter|
| [#127](https://github.com/xpelletier07/M9_TCG/issues/127) | Nouveau design des cartes | 3 | Composant réutilisable `Card.jsx`, utilisé dans l'inventaire et la collection.|
| [#138](https://github.com/xpelletier07/M9_TCG/issues/138) | Installation de Socket.IO | 3 | Salles de combat (2 joueurs max), chat et état « prêt ». La logique de combat elle-même est encore en cours. |
| [#139](https://github.com/xpelletier07/M9_TCG/issues/139) | Planification/documentation Combat et Bazaar | 1 | `Combat.md` et `Bazaar.md` dans `docs/planification`. |
| [#57](https://github.com/xpelletier07/M9_TCG/issues/57) | Page de Catalogue - User (correction de bogues) | 5 | Bogues relevés par le professeur à la revue du sprint 1. |
| [#54](https://github.com/xpelletier07/M9_TCG/issues/54) | Système de booster périodiques (finition) | 3 | Finition du drop de cartes et de boosters sur le dashboard, page de claims. |
| [#45](https://github.com/xpelletier07/M9_TCG/issues/45) | Acheter des cartes dans le Bazaar | 3 | Achats sur le Bazaar, complétés à la fin du sprint. |
| [#46](https://github.com/xpelletier07/M9_TCG/issues/46) | Vendre sur le Bazaar | 5 | **Déplacé au sprint 3.** Commencé (ventes, historique), mais non livré. |

Grand total des points: 5 + 3 + 3 + 1 + 5 + 3 + 3 = 23 (les 5 points de #46 sont déplacés au sprint 3 et ne sont pas comptés)

Notre estimé initial était de 38 points pour le sprint 2, contre seulement ~20 pour le sprint 3. Nous avons donc déplacé la vente sur le Bazaar (#46) au sprint 3 pour équilibrer la charge. Avec les 23 points livrés, notre vélocité réelle est de 23 points, un peu sous les 25 points par sprint estimés après le sprint 1 (27 points livrés au sprint 1). Plusieurs examens durant la semaine du 26 octobre ont aussi ralenti le travail de la plupart des membres de l'équipe.





## Objectif du sprint 3
Livrer une version finale en ligne, stable et sans bogue visible, où les joueurs peuvent combattre en temps réel, vendre et acheter sur le Bazaar et réclamer les drops partagés.

**Responsable de la mêlée :** Lotfi

## Capacité
| Élément | Calcul |
|---------|--------|
| Vélocité sprint 1 | 27 points |
| Vélocité sprint 2 | 23 points |
| Moyenne (sprint de 3 semaines) | (27 + 23) / 2 = 25 points |
| Ramenée à 4 semaines | 25 * 4/3 ≈ 33 points |
| Réservé au déploiement, aux tests sur le site en ligne et aux bogues | ~7 points (#230, #211) |

## Récits engagés
| Numéro Récit | Titre du Récit | Points | Responsable | Commentaires |
|--------------|----------------|--------|-------------|--------------|
| [#52](https://github.com/xpelletier07/M9_TCG/issues/52) | Créer le gameplay de combat | 8 | Xavier | Cœur temps réel du projet : tours, mana, vie, synchronisation des deux joueurs par Socket.IO. |
| [#51](https://github.com/xpelletier07/M9_TCG/issues/51) | Système de matchmaking | 3 | William | Avec Xavier. Jumelage de deux joueurs dans une salle de combat. |
| [#46](https://github.com/xpelletier07/M9_TCG/issues/46) | Vendre sur le Bazaar | 5 | Alek | Reporté du sprint 2. Point de concurrence : deux achats simultanés de la même offre. |
| [#47](https://github.com/xpelletier07/M9_TCG/issues/47) | Historique d'achat et de vente | 3 | Alek | Avec Marco. |
| [#168](https://github.com/xpelletier07/M9_TCG/issues/168) | Drop de cartes en temps réel (finition) | 3 | Lotfi | Premier arrivé, premier servi entre plusieurs navigateurs. |
| [#158](https://github.com/xpelletier07/M9_TCG/issues/158) | Implémentation finale des decks | 2 | Lotfi | Decks utilisables en combat. |
| [#150](https://github.com/xpelletier07/M9_TCG/issues/150) | Historique de combat | 2 | Lotfi | Résultats des dernières parties. |
| [#211](https://github.com/xpelletier07/M9_TCG/issues/211) | Tests (un test par récit, tests de refus, concurrence) | 2 | Xavier | Réservé à la qualité. |
| [#230](https://github.com/xpelletier07/M9_TCG/issues/230) | Déploiement du site en ligne | 5 | Xavier | Réservé au déploiement et aux tests sur le site en ligne. Hébergement : [#231](https://github.com/xpelletier07/M9_TCG/issues/231). |

Grand total des points engagés: 8 + 3 + 5 + 3 + 3 + 2 + 2 + 2 + 5 = 33

Chaque membre est responsable d'au moins un récit. Marco est aussi responsable des bogues du Bazaar et de l'épique de correction avant la remise ([#159](https://github.com/xpelletier07/M9_TCG/issues/159)).

## Tâches et bogues du sprint
Ces tickets ne sont pas comptés en points : ils découpent les récits engagés, corrigent des bogues (épique [#159](https://github.com/xpelletier07/M9_TCG/issues/159) — Fix avant remise) ou préparent la remise.

| Issue | Titre | Responsable |
|-------|-------|-------------|
| [#232](https://github.com/xpelletier07/M9_TCG/issues/232) | Délai de grâce pour l'abandon d'un combat | Xavier |
| [#229](https://github.com/xpelletier07/M9_TCG/issues/229) | Refuser un jeton expiré ou non valide | Xavier |
| [#221](https://github.com/xpelletier07/M9_TCG/issues/221) | Ajout de suites dans les tests | Xavier |
| [#212](https://github.com/xpelletier07/M9_TCG/issues/212) | Certains tests sont en anglais | William |
| [#210](https://github.com/xpelletier07/M9_TCG/issues/210) | Pop-up d'abandon (bogue) | Lotfi |
| [#209](https://github.com/xpelletier07/M9_TCG/issues/209) | Label d'abandon (bogue) | Lotfi |
| [#202](https://github.com/xpelletier07/M9_TCG/issues/202) | Effets de cartes pour toutes les cartes | Xavier |
| [#175](https://github.com/xpelletier07/M9_TCG/issues/175) | Bonification du front-end du drop de cartes | Lotfi |
| [#173](https://github.com/xpelletier07/M9_TCG/issues/173) | Middleware de vérification | William |
| [#171](https://github.com/xpelletier07/M9_TCG/issues/171) | Bouton d'ajout de carte unique pour l'admin | William |
| [#161](https://github.com/xpelletier07/M9_TCG/issues/161) | Label de quantité de carte dans l'inventaire | William |
| [#69](https://github.com/xpelletier07/M9_TCG/issues/69) | Tests automatisés (build) | Xavier |
| [#33](https://github.com/xpelletier07/M9_TCG/issues/33) | Argent des dernières ventes | Alek |
| [#31](https://github.com/xpelletier07/M9_TCG/issues/31) | Résultats de la dernière partie | Lotfi |
| [#231](https://github.com/xpelletier07/M9_TCG/issues/231) | Hébergement | - |
| [#227](https://github.com/xpelletier07/M9_TCG/issues/227) | Taille des cartes selon la description et la capacité | Lotfi |
| [#226](https://github.com/xpelletier07/M9_TCG/issues/226) | WebSocket : l'achat d'une carte n'est pas diffusé aux autres connexions | Marco |
| [#225](https://github.com/xpelletier07/M9_TCG/issues/225) | Bouton / champ pour un prix personnalisé | Alek |
| [#222](https://github.com/xpelletier07/M9_TCG/issues/222) | Modal de carte détaillée dans le Bazaar | Alek |
| [#215](https://github.com/xpelletier07/M9_TCG/issues/215) | Retirer les packs avant l'ouverture | William |
| [#214](https://github.com/xpelletier07/M9_TCG/issues/214) | Filtres de cartes non conventionnels | Marco |
| [#206](https://github.com/xpelletier07/M9_TCG/issues/206) | Format des labels de carte | William |
| [#201](https://github.com/xpelletier07/M9_TCG/issues/201) | Retirer les cartes et decks de test | Xavier |
| [#185](https://github.com/xpelletier07/M9_TCG/issues/185) | PowerPoint de la présentation orale | Marco |
| [#184](https://github.com/xpelletier07/M9_TCG/issues/184) | Vérification des documents | Lotfi |
| [#183](https://github.com/xpelletier07/M9_TCG/issues/183) | Mise à jour de 04-sprints | Lotfi |
| [#182](https://github.com/xpelletier07/M9_TCG/issues/182) | Mise à jour du README | Xavier |
| [#180](https://github.com/xpelletier07/M9_TCG/issues/180) | Repository pour les routes | Marco |
| [#174](https://github.com/xpelletier07/M9_TCG/issues/174) | Retirer le bouton test « Ajouter cartes » de l'inventaire | Marco |
| [#162](https://github.com/xpelletier07/M9_TCG/issues/162) | Nouveau style de carte dans Détails et Modification de carte | William |
| [#224](https://github.com/xpelletier07/M9_TCG/issues/224) | (opt) Griser les cartes sans offre | Lotfi |
| [#223](https://github.com/xpelletier07/M9_TCG/issues/223) | (opt) Retirer la quantité d'achat en lot | — |

Les tickets optionnels (opt) sont abandonnés en premier s'il manque de temps, avant même l'ordre d'abandon des récits.

## Ordre d'abandon
| Priorité d'abandon | Issue | Raison |
|--------------------|-------|--------|
| 1 | [#63](https://github.com/xpelletier07/M9_TCG/issues/63) | Système de paiement : aucune vraie monnaie n'est demandée, inutile pour la version finale. |
| 2 | [#62](https://github.com/xpelletier07/M9_TCG/issues/62) | Échange direct entre joueurs : coûteux à développer et le Bazaar couvre déjà le besoin. |
| 3 | [#61](https://github.com/xpelletier07/M9_TCG/issues/61) | Effets particuliers des cartes uniques : intéressant, mais le combat fonctionne sans. |
| 4 | [#150](https://github.com/xpelletier07/M9_TCG/issues/150) | Historique de combat : utile, mais secondaire par rapport au combat lui-même. |
| 5 | [#47](https://github.com/xpelletier07/M9_TCG/issues/47) | Historique d'achat et de vente : le Bazaar reste utilisable sans. |

Le déploiement (#230) et les tests (#211) ne sont jamais abandonnés : ce qui marche passe avant ce qui s'ajoute.

## Bilan du sprint 3
- **Points engagés :** 33
- **Points livrés :** 28 des récits engagés + 5 points ajoutés en cours de sprint ([#61](https://github.com/xpelletier07/M9_TCG/issues/61) effets des cartes, 3 pts; [#228](https://github.com/xpelletier07/M9_TCG/issues/228) refus des jetons expirés, 2 pts) = 33
- **Vélocité réelle :** 33 points en 4 semaines (≈ 25 points ramenés à 3 semaines, comme nos sprints précédents)
- **Récits abandonnés :** #63 et #62, selon l'ordre d'abandon, parce que le combat et le Bazaar demandaient tout le temps disponible. #61 a quand même été livré, car le gameplay de combat (#52) a été terminé plus tôt que prévu.
- **Écart :** le déploiement (#230) n'était pas fermé au moment d'écrire ce bilan; les bogues restants de l'épique [#159](https://github.com/xpelletier07/M9_TCG/issues/159) ont été priorisés avant tout ajout.
