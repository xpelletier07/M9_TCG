# M9 TCG (Trading Card Game)

M9 TCG est un jeu de cartes à collectionner en ligne pour les étudiants du Collège de Maisonneuve. Les joueurs obtiennent des cartes grâce à des boosters et à des drops communs périodiques. Ils montent des decks pour s'affronter en duel en temps réel et s'échangent des cartes au **Bazaar**, une place de marché entre joueurs.

## Site en ligne

> ⚠️ **Déploiement à venir.** Le site sera hébergé sur Microsoft Azure (voir la décision 3 dans [03-conception.md](docs/03-conception.md)).
> L'adresse sera ajoutée ici avant la pose de l'étiquette `finale-v1` : **`<URL-À-COMPLÉTER>`**

Le site en ligne roule la version de l'étiquette `finale-v1`, posée sur `main`.

## Fonctionnalités

| Page | Ce qu'on peut y faire |
| --- | --- |
| **Dashboard** | Voir son solde de crédits et le compte à rebours du prochain booster, puis le réclamer. |
| **Drop commun** (`/claim-carte`) | Toutes les 5 minutes, un lot de cartes est partagé entre les joueurs connectés. Chacun en réclame une, et une carte déjà prise ne peut pas l'être une deuxième fois. |
| **Inventaire** | Voir ses cartes et ses packs, et ouvrir un pack avec son animation. |
| **Collection** | Consulter le catalogue de toutes les cartes. L'administrateur peut aussi ajouter, modifier et supprimer des cartes. |
| **Decks** | Créer, renommer et supprimer des decks de 50 cartes à partir de son inventaire. |
| **Combat** (`/combat`) | Matchmaking : liste des parties ouvertes, création d'une partie publique ou privée (par code), salle d'attente avec chat, choix du deck et état « prêt ». |
| **Arène** | Duel en temps réel au tour par tour : mana, créatures, attaques, capacités spéciales, minuterie de tour et chat. Le résultat est enregistré dans l'historique des combats. |
| **Bazaar** | Mettre ses cartes en vente, acheter une offre précise ou les *n* exemplaires les moins chers d'une carte, filtrer les offres et consulter l'historique de ses achats et ventes. |
| **Paramètres** | Modifier son profil, son mot de passe et son avatar. |

Pour se connecter : un compte local (courriel et mot de passe) ou un compte **GitHub** (OAuth).

### Temps réel, présence et concurrence

Toutes ces fonctions passent par **Socket.IO**. Chaque connexion est authentifiée par le jeton JWT, et le serveur valide chaque événement.

- **Temps réel :** les combats (salle d'attente, partie, chat), la mise à jour des offres du Bazaar et le drop commun se synchronisent entre les navigateurs sans rechargement.
- **Présence :** dans la salle d'attente, on voit si son adversaire est en ligne. Dans l'arène, l'en-tête indique si l'adversaire est connecté. S'il se déconnecte, un compte à rebours d'**une minute** s'affiche :
  - s'il revient à temps, la partie continue, et il est renvoyé automatiquement dans l'arène s'il avait fermé son onglet ;
  - sinon, il perd la partie par abandon.
- **Concurrence :** l'achat au Bazaar se fait dans une transaction PostgreSQL qui verrouille l'offre (`SELECT … FOR UPDATE`). Si deux joueurs achètent la même offre au même moment, un seul achat réussit. L'autre joueur reçoit un message d'erreur (404 ou 409) : il n'y a ni doublon ni crédits perdus. Le drop commun suit la même règle : une carte réclamée par un joueur n'est plus disponible pour les autres (409).

## Démarrer l'application localement

**Prérequis :** Docker Desktop (ou Docker Engine avec Docker Compose), démarré. Rien d'autre n'est nécessaire : Node et PostgreSQL tournent dans les conteneurs.

```bash
git clone https://github.com/xpelletier07/M9_TCG.git
cd M9_TCG
# Déposer à la racine du dépôt le fichier .env transmis sur MIO
docker compose up --build
```

- Application : [http://localhost:5173](http://localhost:5173)
- API : [http://localhost:3000](http://localhost:3000). Les routes [`/health`](http://localhost:3000/health) et [`/api/db-check`](http://localhost:3000/api/db-check) servent au diagnostic.

À la première création de la base, PostgreSQL exécute automatiquement `db.sql` (le schéma), puis `seed.sql` (les comptes de démonstration et les cartes), puis `seed-combat-test.sql` (les créatures et les decks de démonstration).

Les données sont conservées dans le volume Docker `pgdata` et **survivent à un redémarrage des conteneurs**.

| Action | Commande |
| --- | --- |
| Arrêter (les données sont conservées) | `docker compose down` |
| Repartir d'une base neuve (**efface les données**) | `docker compose down -v`, puis `docker compose up --build` |
| Réinitialiser la base avec les scripts fournis | `set-up/reset-database.sh` (Linux/macOS) ou `set-up/reset-database.ps1` (Windows) |

### Fichier `.env`

Le `.env` n'est **pas** dans le dépôt : il est transmis en privé sur MIO. Le modèle est dans [.env.example](.env.example). Sans `.env`, l'application démarre quand même, mais la connexion GitHub est désactivée.

| Variable | Rôle | Valeur locale |
| --- | --- | --- |
| `JWT_SECRET` | Signe les jetons de session | déjà définie dans `docker-compose.yaml` |
| `GITHUB_CLIENT_ID` | Identifiant de l'application OAuth GitHub | fourni dans le `.env` |
| `GITHUB_CLIENT_SECRET` | Secret de l'application OAuth GitHub | fourni dans le `.env` |
| `GITHUB_CALLBACK_URL` | Adresse de retour d'OAuth | `http://localhost:3000/auth/github/callback` par défaut |
| `CLIENT_URL` | Adresse du client (redirections, CORS du WebSocket) | `http://localhost:5173` par défaut |

### Connexion GitHub (OAuth)

Une application OAuth GitHub n'accepte qu'une seule adresse de retour. Le projet en enregistre donc **deux** :

| Application | Authorization callback URL |
| --- | --- |
| Développement local | `http://localhost:3000/auth/github/callback` |
| Site en ligne | `<URL-API-PROD>/auth/github/callback` |

Les secrets de production restent sur le serveur et ne sont jamais commités.

### Lancer à partir des images publiées (sans le code source)

La CI publie les images du client et de l'API dans le registre GitHub (`ghcr.io`). On peut lancer l'application sans compiler le code :

```bash
docker compose -f docker-compose.images.yaml up -d
```

Avec cette commande, le client est servi par nginx sur [http://localhost:5173](http://localhost:5173). Sous Windows, le script [setup-docker-images-windows.ps1](set-up/Docker-Install/setup-docker-images-windows.ps1) vérifie Docker et lance ces conteneurs.

## Comptes de démonstration

| Rôle | Nom d'utilisateur | Courriel | Mot de passe |
| --- | --- | --- | --- |
| Joueur (`actif`) | `demo-joueur` | `joueur.demo@m9tcg.local` | `joueur-demo-2026` |
| Administrateur (`admin`) | `demo-admin` | `admin.demo@m9tcg.local` | `admin-demo-2026` |

Les deux comptes ont 1000 crédits, des cartes et un deck valide : ils peuvent s'affronter tout de suite.

**Pour tester le temps réel**, ouvrez deux navigateurs, ou une fenêtre normale et une fenêtre privée. Connectez-vous avec un compte différent dans chacun, puis créez une partie dans **Combat** avec l'un et rejoignez-la avec l'autre.

## Tests et intégration continue

```bash
npm ci      # à la racine : installe le client et le serveur (workspaces npm)
npm test    # construit le client, puis exécute les tests du serveur (node:test)
```

Les tests couvrent :
- les routes HTTP, y compris les refus d'accès (401 et 403) ;
- le moteur de combat et les capacités spéciales ;
- le Bazaar, y compris les conflits (409) ;
- la présence et la reconnexion en combat, avec de vrais clients Socket.IO.

La CI ([.github/workflows](.github/workflows)) s'exécute à chaque push et à chaque demande de tirage vers `main` et `dev` :
- **CI** installe le projet et lance `npm test`. Après une fusion, elle construit et publie les images Docker sur `ghcr.io`.
- **Docker CI** démarre l'application avec `docker compose` et vérifie que l'API, la base de données et le client répondent.

## Branches et flux de travail

| Branche | Rôle |
| --- | --- |
| `main` | **Production.** La version remise et déployée. Les étiquettes `alpha-v1`, `beta-v1`, `beta-v2` et `finale-v1` y sont posées. |
| `dev` | Intégration du sprint en cours : la version la plus récente, fusionnée dans `main` à chaque remise. |
| `#<ticket>-<description>` | Une branche par récit, créée à partir de `dev` (ex. `#46-Ventes-Bazaar`, `#202-Budget-Capacite`). |

Chaque récit passe par une demande de tirage vers `dev`, revue par un coéquipier avant la fusion. `main` exige une approbation.

## Structure du dépôt

```
app/
  Client/            Application React (Vite) — pages, composants, contexte du combat
  Serveur/           API Express + Socket.IO
    routes/          Routes HTTP (auth, collection, decks, packs, bazaar, …)
    middlewares/     Authentification et permissions (checkAuth, checkAdmin, checkOwnerOrAdmin)
    game/            Moteur de combat, capacités, chargement des decks
    services/        Drop commun, diffusion temps réel du Bazaar
    db/              Schéma (db.sql) et données de démonstration (seed*.sql)
    realtime.js      Salles de combat, présence et reconnexion (Socket.IO)
    tests/           Tests automatisés (node:test)
docs/                Vision, backlog, conception, sprints, équipe, risques, journal, maquettes
set-up/              Scripts d'installation de Docker et de réinitialisation de la base
docker-compose.yaml          Démarrage local à partir du code
docker-compose.images.yaml   Démarrage à partir des images publiées
```

## Documentation

- [01-vision.md](docs/01-vision.md) : la vision du produit
- [02-backlog.md](docs/02-backlog.md) : les épiques et les récits
- [03-conception.md](docs/03-conception.md) : les routes, l'authentification, les permissions, la validation et le registre des décisions
- [04-sprints.md](docs/04-sprints.md) : la planification et le bilan de chaque sprint
- [05-equipe.md](docs/05-equipe.md) : les rôles, les rituels, la définition de terminé et les conventions
- [06-risques.md](docs/06-risques.md) : les risques
- [journal.md](docs/journal.md) : une entrée par bloc de cours
- [planification/](docs/planification) : la conception détaillée du combat et du Bazaar

## Équipe

Alek, Lotfi, Marco, William et Xavier (product owner). Les rôles de chaque sprint sont dans [05-equipe.md](docs/05-equipe.md).
