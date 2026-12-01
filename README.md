# Échecs en ligne — Projet Web en Temps Réel (ESGI M2)

Jeu d'échecs en ligne en temps réel : salons de partie avec chat (WebSocket / socket.io),
actualités, notifications et tableau de bord admin (SSE).

## Groupe

| Prénom | NOM | Classe |
|---|---|---|
| Yasmine | TODO | TODO |
| William | TODO | TODO |
| Morgan | TODO | TODO |

## Stack

- **API** : AdonisJS 7 (TypeScript), dossier [`api/`](api/)
- **Base de données** : PostgreSQL 18
- **Front** : Vue.js 3 (TypeScript) — à venir
- **Temps réel** : socket.io (WebSocket) et SSE — à venir

## Lancer le projet avec Docker

Prérequis : Docker avec Docker Compose.

```bash
# 1. Créer le fichier d'environnement (les valeurs par défaut fonctionnent en local)
cp api/.env.example api/.env

# 2. Construire et lancer tout le projet (base de données comprise)
docker compose up --build -d
```

L'API répond sur http://localhost:3333 (test : http://localhost:3333/api/health).

Au démarrage, le conteneur `api` exécute automatiquement les migrations puis les fixtures :
il n'y a rien d'autre à lancer.

### Variables d'environnement (`api/.env`)

Chaque variable est expliquée dans [`api/.env.example`](api/.env.example).
Les valeurs fournies fonctionnent en local. Dans Docker, `compose.yaml` remplace
`HOST` (`0.0.0.0`), `NODE_ENV` (`production`), `DB_HOST` (`db`) et `DB_PORT` (`5432`).

| Variable | Rôle | Valeur locale |
|---|---|---|
| `TZ` | Fuseau horaire du serveur | `UTC` |
| `PORT` | Port HTTP de l'API | `3333` |
| `HOST` | Adresse d'écoute | `localhost` |
| `NODE_ENV` | Environnement (`development`, `production`, `test`) | `development` |
| `LOG_LEVEL` | Niveau des logs | `info` |
| `APP_KEY` | Clé de chiffrement des cookies de session | valeur fournie (locale uniquement) |
| `APP_URL` | URL publique ; si elle commence par `https`, les cookies sont `secure` | `http://localhost:3333` |
| `SESSION_DRIVER` | Stockage des sessions | `cookie` |
| `DB_HOST` / `DB_PORT` | PostgreSQL vu depuis la machine | `localhost` / `5433` |
| `DB_USER` / `DB_PASSWORD` / `DB_DATABASE` | Identifiants PostgreSQL (identiques à `compose.yaml`) | `chess` / `chess` / `chess` |

## Fixtures et comptes de test

Les fixtures sont chargées automatiquement au lancement du conteneur `api`.
Pour les recharger à la main :

```bash
docker compose exec api node ace db:seed
```

| Rôle | Email | Mot de passe |
|---|---|---|
| admin | `admin@chess.test` | `admin1234` |
| user | `alice@chess.test` | `user1234` |
| user | `bob@chess.test` | `user1234` |
| user | `charlie@chess.test` | `user1234` |

Les comptes sont définis dans [`api/database/seeders/user_seeder.ts`](api/database/seeders/user_seeder.ts).

## Développer l'API sans reconstruire l'image

```bash
docker compose up -d db          # seulement PostgreSQL (port 5433)
cd api
npm install
cp .env.example .env             # si pas déjà fait
node ace migration:run
node ace db:seed
npm run dev                      # rechargement à chaud sur http://localhost:3333
```

## Site déployé

TODO (bonus)
