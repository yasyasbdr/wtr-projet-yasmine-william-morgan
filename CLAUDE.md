# Échecs en ligne : projet Web Temps Réel (ESGI)

Projet noté, fait à 3, à rendre le 7 janvier 2027. Sujet : `docs/sujet.pdf`. Cours : `docs/cours.pdf`. Les deux PDF restent hors de git, car le dépôt est public.

**But : chaque membre doit savoir expliquer chaque ligne en soutenance.** Entre deux solutions, prends la plus simple à expliquer. Reprends le code du cours dès que c'est possible.

## Répartition

| | A : partie | B : salon | C : admin et infra |
|---|---|---|---|
| Base | chess.js, échiquier Vue, liste des parties | socket.io et son authentification | Docker, PostgreSQL, connexion, rôles, fixtures, README, **base du front Vue** |
| WebSocket | Le coup | Chat et présence | Modération |
| SSE | Notifications | Tableau de bord | Hub SSE, actualités |
| Bonus | Reprise après coupure | Frappe en cours, messages privés, images | Mise en ligne |

Le membre dit au début de la session s'il est A, B ou C. Ne code que sa partie. S'il faut toucher à celle d'un autre, demande d'abord.

## Méthode

1. Avance **une étape à la fois**, puis arrête-toi. N'enchaîne jamais sur la suivante sans mon accord.
2. Avant d'écrire, annonce en 5 lignes maximum : ce que tu fais, la slide réutilisée, ce qui change par rapport au cours et pourquoi.
3. Après avoir écrit, lance les vérifications, puis dis-moi quoi tester à la main et ce que je dois voir.
4. Pose-moi 3 questions que le prof pourrait poser sur ce code. Attends mes réponses et corrige-les franchement.
5. Donne-moi la commande `git add` avec le nom des fichiers et le message de commit, puis coche l'étape. **C'est moi qui commite et qui pousse.**

Si je dis « je ne comprends pas », simplifie le code avant de réexpliquer.

## Git

- 1 étape = 1 commit, avec le message écrit dans ce fichier. Chaque membre fait entre 5 et 8 commits.
- Un bug trouvé avant le commit est corrigé dans le commit de l'étape.
- Une branche `feat/...` par étape, puis une pull request fusionnée avec « Rebase and merge », pour éviter les commits de fusion.
- Ne réécris jamais l'historique de `main`.

## Stack (n'ajoute aucune dépendance sans me demander)

- `api/` : AdonisJS 7, TypeScript, Lucid, PostgreSQL 18. **Node 24 obligatoire.**
- `web/` : Vue 3, TypeScript, vue-router, Vite. Pas de Pinia, pas de bibliothèque de composants.
- Temps réel : `socket.io` et `socket.io-client`. SSE écrit à la main comme dans le cours, sans `@adonisjs/transmit`.
- Le navigateur ne voit qu'une seule origine : le proxy de Vite en développement, nginx dans Docker. Donc pas de CORS, et le cookie part tout seul.

## Commandes

```
docker compose up --build -d      # tout le projet : http://localhost:8080 (à partir de C1)
docker compose up -d db           # seulement PostgreSQL, pour développer

cd api                            # http://localhost:3333
npm run dev
npm run typecheck && npm run lint
node ace make:migration <nom>
node ace migration:run            # met aussi à jour database/schema.ts
node ace db:seed                  # recharge les fixtures
node ace codegen                  # régénère .adonisjs/

cd web                            # http://localhost:5173
npm run dev
npm run build                     # vérifie aussi les types
```

Comptes de test : `admin@chess.test` / `admin1234`, puis `alice@`, `bob@` et `charlie@chess.test` / `user1234`.

## Étapes de C

### C1 : `feat(front): ajouter Vue, la page de connexion et nginx`

- [x] **a.** `.gitignore` à la racine avec `docs/*.pdf`. Dans `compose.yaml`, `env_file` lit `api/.env.example`, puis `api/.env` avec `required: false`. À voir : `docker compose config -q` passe sans `api/.env`.
- [x] **b.** `web/` créé avec `npm create vue@latest web -- --ts --router --bare`. Proxy Vite pour `/api` et `/socket.io` (`ws: true`). Page de connexion, déconnexion, redirection vers `/login` si `GET /api/session` répond 401, page admin réservée à l'admin.
- [x] **c.** `web/Dockerfile` (compilation, puis nginx) et service `web` sur le port 8080. nginx sert Vue et transmet `/api/` et `/socket.io/` à `api`. À voir : la connexion marche sur `localhost:8080`.

### C2 : `feat(sse): ouvrir une connexion SSE par utilisateur`

- [x] **a.** `api/app/services/sse.ts`, slide 39 : `sendToUser`, `sendToAll`, `sendToAdmins`, et un ping toutes les 25 s.
- [x] **b.** Route `GET /api/events`, réservée aux connectés. Côté Vue, `web/src/events.ts` (slide 38) ouvre un seul `EventSource` pour toute l'application. À voir : 401 sans cookie, une seule requête `events` ouverte dans l'onglet Réseau.

### C3 : `feat(actus): publier et suivre les actualités en direct`

- [x] **a.** Table `news`, 2 actualités dans les fixtures, `GET /api/news`, `POST /api/news` réservé à l'admin. À voir : 403 avec `alice`.
- [x] **b.** Fil d'actualités : les anciennes au chargement, les nouvelles par SSE. Formulaire de publication pour l'admin.

### C4 : `feat(moderation): exclure un joueur d'une partie`

Demande dans `main` : la table `games` (A), socket.io et `room:join` (B).

- [ ] **a.** Table `game_bans` et événement `admin:kick`. À voir : l'exclu ne peut ni écrire, ni jouer, ni revenir, même avec deux onglets.
- [ ] **b.** Bouton visible par l'admin. L'exclu voit un message et retourne à l'accueil.

### C5 : `feat(deploiement): mettre le site en ligne et finir le README`

- [ ] **a.** Mise en ligne : nouvelle `APP_KEY`, `APP_URL` en `https`, ports 3333 et 5433 fermés au public. À voir en ligne : `101` pour le WebSocket, événements SSE reçus sans retard.
- [ ] **b.** README : tout le point 4 des contraintes du sujet. Demande-moi les noms et les classes.

## Étapes de B

### B1 : `feat(ws): brancher socket.io et son authentification`

- [x] **a.** `api/start/socket.ts`, préchargé seulement pour `web` (slides 50 et 67) : `io` créé dans `app.ready` avec `transports: ["websocket"]`, `io.use` lit le cookie de session et remplit `socket.data.userId`, chaque socket rejoint `user:<id>`. À voir : sans cookie, `connect_error` « unauthorized ».
- [x] **b.** `web/src/socket.ts` : un seul socket pour toute l'application, ouvert à la connexion, fermé à la déconnexion. À voir : `101` dans l'onglet Réseau (filtre WS), aucune requête `polling`.

### B2 : `feat(salon): rejoindre une partie et voir qui est là`

- [x] **a.** `room:join` et `room:leave` avec ack (slide 64). `room:members` envoyé à toute la room à chaque arrivée et départ, y compris sur `disconnecting`.
- [x] **b.** Page d'une partie : liste des présents. À voir : deux navigateurs, chacun voit l'autre arriver puis partir.

### B3 : `feat(chat): discuter dans une partie`

- [x] **a.** `chat:message` avec ack, refusé hors de la room (slide 57).
- [x] **b.** Zone de chat dans la page d'une partie, affichée avec `{{ }}`.

### B4 : `feat(dashboard): suivre l'activité du site en direct`

- [x] **a.** Événement SSE `dashboard` par `sendToAdmins` : connectés et activité de chaque salon.
- [x] **b.** Tableau de bord dans la page admin.

### B5 : `feat(chat): indiquer qui écrit et envoyer des messages privés`

- [x] **a.** `chat:typing`, qui disparaît à l'arrêt ou à l'envoi.
- [x] **b.** `chat:private` vers la room `user:<id>` (slide 59). À voir : reçu dans tous les onglets du destinataire, et seulement les siens.

### B6 : `feat(chat): envoyer une image`

- [x] **a.** `chat:image`, 500 Ko au maximum, refus motivé au-delà.

## Contrat entre nous trois (préviens-moi avant de le changer)

Toute action envoyée par WebSocket reçoit un ack : `{ ok: true }` ou `{ ok: false, reason: "coup illégal" }`.

| Canal | Événements |
|---|---|
| WebSocket, client vers serveur | `room:join`, `room:leave`, `chat:message`, `chat:typing`, `chat:private`, `chat:image`, `game:move`, `admin:kick` |
| WebSocket, serveur vers client | `room:members`, `room:kicked`, `chat:message`, `chat:typing`, `chat:private`, `chat:image`, `game:state` |
| SSE, sur `/api/events` | `news`, `notification`, `dashboard` (admin seulement) |
| HTTP | `POST`, `GET` et `DELETE /api/session`, `GET` et `POST /api/games`, `GET /api/news`, `POST /api/news` (admin), `GET /api/dashboard` (admin : l'état actuel, puis les changements par SSE) |

Ce que chacun fournit aux autres :
- **C** : `sendToUser`, `sendToAll`, `sendToAdmins`, `isBanned(gameId, userId)`.
- **B** : `socket.data.userId`, les rooms `game:<id>` et `user:<id>`. `room:join` refuse un exclu.
- **A** : la table `games`, `forfeit(gameId, userId)`.

## Règles du jeu

- Le premier qui rejoint une partie a les blancs, le deuxième les noirs, les suivants sont spectateurs. L'admin ne prend jamais de place.
- Le serveur décide de tout : il relit la partie en base et valide le coup avec chess.js.
- Un pion promu devient toujours une dame. Un joueur exclu perd par forfait.
- Hors périmètre : inscription, pendule, classement, glisser-déposer, ordinateur adverse.

## Style de code

- Des fonctions simples et courtes. Des classes seulement là où Adonis les impose : contrôleurs, modèles, middlewares, migrations.
- Noms en anglais, commentaires en français qui disent **pourquoi**.
- Quand un bloc vient du cours, note-le : `// cours, slide 39`.

## Pièges

**AdonisJS**
1. **SSE.** Écris sur la réponse Node, `response.response` : `writeHead`, `flushHeaders`, puis `write`. Le contrôleur ne renvoie rien, sinon Adonis termine la réponse.
2. **Fichiers générés.** `database/schema.ts` et `.adonisjs/` ne se modifient pas à la main. En cas de conflit git, garde une version puis relance `node ace migration:run` et `node ace codegen`.
3. **Fixtures.** Docker lance `db:seed` à chaque démarrage : une fixture relancée ne doit ni créer de doublon, ni écraser une partie en cours. Utilise `updateOrCreateMany` ou `fetchOrCreateMany`.
4. **Réponses.** `serialize` met le résultat dans `data` : côté Vue, lis `json.data`.
5. **Session dans socket.io.** `io.use` lit le cookie d'Adonis. Testé, avec `SESSION_DRIVER=cookie` :

```ts
const request = server.createRequest(socket.request, new ServerResponse(socket.request))
const sessionId = request.cookie('adonis-session')
const session = sessionId ? request.encryptedCookie(sessionId) : null
const user = session?.auth_web ? await User.find(session.auth_web) : null
if (!user) return next(new Error('unauthorized'))
socket.data.userId = user.id
next()
```

`server` vient de `@adonisjs/core/services/server`. On crée `io` dans `app.ready(...)` avec `server.getNodeServer()`, dans un fichier préchargé seulement pour l'environnement `web`.

**Temps réel**
6. **Transport.** `transports: ["websocket"]` côté serveur **et** côté client : par défaut, socket.io commence en long polling, interdit par le sujet. Jamais de `setInterval` + `fetch`.
7. **Identité.** `socket.data.userId`, jamais `socket.id` ni un identifiant envoyé par le client.
8. **Droit d'agir.** Chaque action commence par `socket.rooms.has("game:" + gameId)`. `admin:kick` vérifie aussi le rôle en base.
9. **Plusieurs onglets.** Pour viser une personne, passe par la room `user:<id>`. Le hub SSE garde une `Map<number, Set<ServerResponse>>`.
10. **Exclusion.** On enregistre l'exclu, puis `io.in("user:" + id).socketsLeave("game:" + gameId)`.
11. **Déconnexion.** Écoute `disconnecting` : à `disconnect`, `socket.rooms` est déjà vide.
12. **nginx.** SSE demande le header `X-Accel-Buffering: no` et le ping, car nginx coupe après 60 s sans données. Le WebSocket demande `proxy_http_version 1.1` et les headers `Upgrade` et `Connection`.
13. **Affichage.** `{{ texte }}` dans Vue, jamais `v-html`.
14. **Images.** 500 Ko maximum : au-delà de 1 Mo par message, socket.io ferme la connexion.

## Ce qui donne 0 au projet

- Pas de Docker, projet qui ne se lance pas, comptes de test qui ne marchent pas.
- `docker compose up --build -d` doit marcher sur un clone neuf, **même sans `api/.env`**.
