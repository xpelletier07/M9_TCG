# Combat
Les informations mises dans ce document sont pour nous aider au développement du combat. Les règles métier ont été déterminées d'avance pour que nous les ayons d'écrites d'avance. L'onglet de valeurs/balancing contient des valeurs par défaut qui sont arbitraires et sujet au changement plus tard si nous voyons qu'elle ne font pas de sens.

---

### Mana
Le mana commence à 1 et augmente de 1 à chaque tour jusqu'à 10 (tour 2 = 2 mana, tour 3 = 3 mana, etc.). Chaque carte a un coût de mana qui lui est relié, les cartes plus fortes couttent généralement plus de mana. Au début de chaque tour, le joueur reprends tout son mana (ex: avait 1/3 mana au dernier tour, prochain tour il a 4/4).

### Vie
Chaque carte a sa propre valeur de vie et chaque joueur a aussi une vie pour la partie. Lorsque la vie d'un des joueurs tombe à 0, il perd.

### Turn order
Au début de la partie, un coin flip est fait pour déterminer quel joueur commence en premier. Au début de chaque tour le joueur pige une carte de son deck. Il peut ensuite jouer autant de cartes qu'il veut/peut, jusqu'à ce qu'il n'ait plus de cartes dans les mains ou plus de mana. Un joueur peut aussi décider de finir son tour à n'importe quel moment à l'aide d'un boutton à l'écran.

### Fin de partie
Une partie se termine lorsque la vie d'un des joueurs atteint 0, lorsqu'un joueur doit piger (au début de son tour ou avec un effet de carte), ou si un joueur abandonne la partie.

### Valeurs/Balancing
Toutes les valeurs vont être déterminées de façon arbitraire. En règle générale on veut suivre la formule :
$$\frac{2 * mana }{atk + hp}$$
Cette formule devrait atteindre une valeur différente selon la rareté de la carte. Les capacités d'une carte, peu importe sa rareté, doivent être prises en compte pour le balancement : plus une carte utilise de points de capacités (voir « Budget de capacités »), plus ses stats doivent être basses. 
| Variable                                     | Valeur attribuée |
| -------------------------------------------- | ---------------- |
| Vie du joueur                                | 50               |
| Nbre cartes dans un deck                     | 50               |
| Valeur de la formule pour cartes communes    | 1                |
| Valeur de la formule pour cartes rares       | 0.5              |
| Valeur de la formule pour cartes épiques     | 0.33             |
| Valeur de la formule pour cartes légendaires | 0.5              |
| Crédits de départ pour un nouveau compte     | 500              |
| Prix de base d'une carte commune             | 25               |
| Prix de base d'une carte rare                | 50               |
| Prix de base d'une carte épique              | 75               |
| Prix de base d'une carte légendaire          | 100              |


### Capacité Spéciale
Voici toutes les capacités spéciales communes que nos cartes puissent avoir
| Nom de l'abilité      | Effet                                                                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Haste                 | Permet de attaquer le premier tour oû il a été placé                                                                                       |
| Toxique               | Lorsqu'il inflige des dégats sur la vie d'une créature adverse, la créature meurt à la fin du combat                                       |
| Bouclier              | Permet de ce bloquer les X prochaines instances de dégats                                                                                  |
| Provocation           | Si elle existe sur le terrain, elle est une cible prioritaire pour les adversaires                                                         |
| Inspiration           | Donne +X/+X à une créature alliée                                                                                                          |
| Ralliement            | Donne +X/+X aux créatures alliées                                                                                                          |
| Intimidation          | Donne -X/-X à une créature adverse                                                                                                         |
| Intimidation de masse | Donne -X/-X aux créatures adverses                                                                                                         |
| Vol                   | Permet d'attaquer directement le joueur en ignorant les créatures terreste. N'ignore pas les autres créatures possédant Vol ou Provocation |
| Drain de vie          | À la fin de la phase de dégats, regagne des points de vie jusqu'aux dégats infligées                                                       |
| Pioche                | Pioche X carte(s)                                                                                                                          |

#### Budget de capacités
Toutes les raretés peuvent avoir des capacités, dans la limite d'un budget de points. Une capacité sans niveau (Haste, Vol, ...) coûte 1 point ; une capacité avec un niveau X (Bouclier, Inspiration, ...) coûte X points.

| Rareté     | Budget de points |
| ---------- | ---------------- |
| Commun     | 1                |
| Rare       | 2                |
| Épique     | 4                |
| Légendaire | Illimité         |
