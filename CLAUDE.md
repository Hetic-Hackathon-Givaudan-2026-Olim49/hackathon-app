# CLAUDE.md

Les règles d'équipe (workflow Git, limites, quoi demander avant de modifier) sont dans `AGENTS.md` et s'appliquent intégralement :

@AGENTS.md

Ce fichier complète `AGENTS.md` avec une analyse de l'état réel du code.

## Contexte produit

Hackathon Givaudan 2026, équipe Hackathon Five (Product, Data/IA, Tech). Sujet : la relation commerciale à l'ère de l'IA. L'interface (« Givaudan IA ») aide un commercial à identifier des opportunités commerciales (réglementation, signaux marché) et à préparer un rendez-vous client.

## Architecture

Monorepo npm (workspaces `api` et `web`), TypeScript, Node 24.

```
navigateur ──► web (Vite, :5173) ──proxy /api──► api (Express 5, :3000) ──► PostgreSQL 17 (:5432)
                                                     │
                                                     └──► Data API externe (DATA_API_URL, équipe Data/IA)
```

### `api/` — Express 5 + `pg`

Tout tient dans `api/src/index.ts` :

- Middleware CORS ouvert (`*`, GET/POST/OPTIONS) pour le déploiement front/API séparé sur Render.
- `GET /api/health` → `{ status, db }` (version PostgreSQL). Sert de healthcheck après déploiement (ADR 0003).
- `GET /api/questions` → les 10 dernières lignes de `questions`.
- `POST /api/questions` `{ question }` → 400 si vide, sinon appelle `ask()`, insère et renvoie 201 avec la ligne créée.
- `ask(question)`, par ordre de priorité :
  1. table `cached_answers` (correspondance exacte sur `question`) → réponse préfixée `[CACHE IA]` ;
  2. si `DATA_API_URL` absent → `fallback()` préfixé `[SIMULATION IA]` ;
  3. sinon `GET ${DATA_API_URL}/opportunities?dummy=true` (en-tête `ngrok-skip-browser-warning`), on prend `fiches[0]` et on formate une réponse texte préfixée `[DATA API - MODE DUMMY]` ;
  4. en cas d'erreur → `fallback()`.
- Variables d'env : `DATABASE_URL` (SSL activé si l'URL contient `render.com`), `DATA_API_URL`, `PORT` (défaut 3000). `.env` chargé via `process.loadEnvFile()` depuis le répertoire courant (`api/` en dev).
- Build : `tsc` → `api/dist/`, démarrage prod : `npm start -w api`.

### `web/` — Vite, TypeScript vanilla (pas de framework)

- `web/index.html` : page unique, styles inline, formulaire + boutons d'exemples.
- `web/src/main.ts` : appelle `/api/health` puis `/api/questions`, affiche les réponses avec un badge selon le préfixe (`[CACHE IA]`, `DUMMY`, sinon « Data API »).
- `VITE_API_URL` (optionnel) préfixe les appels ; en dev, le proxy Vite redirige `/api` vers `localhost:3000`.

### `db/`

- `db/init/001-schema.sql` : table `questions (id, question, answer, created_at)`.
- `db/init/002-seed.sql` : 2 lignes de test.
- Ces scripts ne s'exécutent qu'à la création du volume `db/data/` (premier démarrage). Pour les rejouer, il faut recréer le volume — à faire uniquement avec l'accord de l'équipe.
- `db/data/` : données locales du conteneur, ne jamais y toucher.

## Environnement de développement

- Dev Container (`.devcontainer/`) basé sur `compose.yaml` : service `dev` (Node 24 + `psql`, lance `npm run dev`) et service `db` (`postgres:17`, user/mdp/base `app`).
- `compose.yaml` lit `.env` à la racine (modèle : `.env.example`) ; le `postCreateCommand` crée aussi `api/.env` depuis `api/.env.example`.
- `host.docker.internal` est mappé pour joindre un service sur la machine hôte (ex. LLM local, Data API).
- Ports : 3000 (API), 5173 (web), 5432 (db).

## Qualité

- ESLint flat config (`eslint.config.mjs`) : `recommended` JS + `typescript-eslint` + `eslint-config-prettier`.
- Prettier : `singleQuote: true`.
- Husky pre-commit → `lint-staged` (eslint --fix + prettier sur les fichiers indexés).
- CI (`.github/workflows/ci.yml`), job `qualite` sur `node:24-trixie` : `npm ci`, `lint`, `format:check`, `build`.
- **Aucun test automatisé** n'existe ; vérifier manuellement via le Dev Container (cf. modèle de PR).
- Ne pas laisser de code IA non relu : le modèle de PR exige « le code produit avec une IA est relu et compris ».

## Déploiement (ADR 0003)

Render pour l'application, Neon pour PostgreSQL. `main` = version démontrable, chaque merge dans `main` déploie. Secrets uniquement dans les variables d'environnement de l'hébergeur. Les commits récents (CORS, `VITE_API_URL`, husky `|| true`) préparent un front et une API servis séparément sur Render.

## Écarts connus entre docs et code

À signaler plutôt qu'à corriger silencieusement (chacun relève d'un ticket) :

- **Contrat OpenAPI désynchronisé** : `openapi.yaml` ne décrit que `POST /api/preparation` (non implémenté) ; les routes réelles `/api/health` et `/api/questions` n'y figurent pas.
- **Table `cached_answers` absente du schéma** : utilisée par `ask()` mais non créée dans `db/init/`. Sur une base fraîche, `POST /api/questions` échoue (500). Ajout au schéma = modification de schéma → demander avant.
- **Libellés de badge** : dans `web/src/main.ts`, une réponse `DUMMY` (succès Data API) est affichée « Mode secours », alors que le vrai secours est `[SIMULATION IA]`.
- **XSS** : `main.ts` injecte `q.question` et `q.answer` via `innerHTML` sans échappement.
- **Variables d'env** : `api/.env.example` déclare `AI_BASE_URL`, `AI_MODEL`, `AI_API_KEY` (non utilisées) mais pas `DATA_API_URL` ; c'est `.env.example` à la racine qui la contient.
- **ADR 0003** retient une application unique (front compilé servi par l'API), mais l'API ne sert pas de fichiers statiques et le code va vers deux services séparés.
- Le README mentionne `docs/ADR/` alors que le dossier est `docs/adr/`, et indique `npm install` au lieu de `npm ci`.

## Conventions

- Code, commentaires, messages d'erreur et docs en français.
- Commits au format Conventional Commits (`feat:`, `fix:`…), PR vers `develop` en Squash and merge.
- Fichiers sous CODEOWNERS tech-leads : `.devcontainer/`, `.github/`, `compose.yaml`, `eslint.config.mjs`, `package.json`.
