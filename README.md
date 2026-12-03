# Hackathon Five

## Présentation

Projet réalisé dans le cadre du Hackathon Givaudan 2026.

**Sujet : La relation commerciale à l'ère de l'IA**

L'objectif du projet est de concevoir une solution autour de l'évolution de la relation commerciale grâce à l'intelligence artificielle.

## Équipe

Hackathon Five est une équipe composée de profils complémentaires :

- Product
- Data / IA
- Tech

## Structure du projet

Le projet est organisé sous la forme d'un monorepo avec deux workspaces npm :

- `api/` : partie API / back-end
- `web/` : partie front-end
- `db/` : éléments liés à la base de données
- `.devcontainer/` : environnement de développement
- `.github/` : configuration GitHub, CODEOWNERS et modèle de Pull Request
- `docs/ADR/` : décisions d'architecture

## Installation

Installer les dépendances :

`npm install`

## Lancement

Pour lancer le front-end et l'API en parallèle :

`npm run dev`

Pour lancer uniquement le front-end (http://localhost:5173) :

`npm run dev -w web`

### Pages du front-end

Le front-end est une application React (voir `docs/adr/0004-utiliser-react-pour-le-front.md`) :

- `/` : accueil, choix du pays et du ciblage ;
- `/rapports` : liste des rapports d'analyse ;
- `/rapports/:id` : rapport d'une actualité et ses opportunités ;
- `/historique` : opportunités retenues et notes ;
- `/legacy` : ancienne page de questions, conservée telle quelle.

Les écrans lisent les données de l'API Data « Veille par impact » (équipe Data/IA), relayée par notre API sous `/api/veille`. Il n'y a pas de données statiques : si l'API ou l'API Data ne répondent pas, les écrans affichent un message d'erreur. Tout l'accès aux données passe par `web/src/data/api.ts`. L'historique et les notes sont stockés dans le navigateur (localStorage).

Variables à définir :

- API : `DATA_API_URL`, l'URL de l'API Data (voir `api/.env.example`) ;
- front : `VITE_API_URL`, l'URL de notre API quand le front est servi à part, comme sur Render (voir `web/.env.example`). Elle est lue au build : la modifier impose de redéployer le front.

Sur Render, les URL comme `/rapports/:id` nécessitent une règle de réécriture `/*` vers `/index.html`.

## Build

Pour construire les différents workspaces :

`npm run build`

## Workflow Git

La branche de développement principale est `develop`.

Les développements sont réalisés sur des branches dédiées puis intégrés à `develop` via des Pull Requests.

Les branches `main` et `develop` sont protégées.

Toute intégration nécessite une revue avant la fusion.

## Qualité et collaboration

Le projet utilise notamment :

- ESLint
- Prettier
- Husky
- lint-staged
- GitHub Actions
- CODEOWNERS
- Pull Requests

## Architecture

Les décisions techniques importantes du projet sont documentées sous forme d'ADR dans le dossier `docs/ADR/`.
