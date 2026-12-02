# 0004. Utiliser React pour le front-end

- Statut : proposée
- Date : 2026-12-02
- Décideurs : Hackathon Five (à valider par l'équipe)

## Contexte

Le front-end (`web/`) était une page unique en TypeScript, sans framework.

L'équipe a validé un prototype d'interface réalisé avec Figma Make (ticket #27). Ce prototype est écrit en React 19 et comporte plusieurs écrans : accueil et ciblage, liste des rapports, rapport d'une actualité, historique. Il s'appuie sur de l'état partagé entre écrans (pays, ciblage, opportunités retenues) et sur de nombreux composants réutilisés.

L'objectif est d'intégrer ces écrans en gardant leur rendu, sans les reconstruire.

## Options

1. TypeScript sans framework : aucune dépendance ajoutée, mais il faudrait réécrire tous les écrans et leur logique d'état à la main, avec un risque d'écart avec le prototype et un temps de développement important.

2. React : reprend directement la structure du prototype. Ajoute `react`, `react-dom` et `@vitejs/plugin-react`, et une étape d'apprentissage pour les membres qui ne connaissent pas React.

3. Un autre framework (Vue, Svelte…) : aucun avantage par rapport à React, puisque le prototype est déjà en React.

## Décision

Nous utilisons React pour le front-end, avec Vite et TypeScript en mode strict.

Pour limiter les dépendances :

- le routage est un petit module maison (`web/src/router.ts`) basé sur l'History API, sans bibliothèque de routage ;
- les styles restent en CSS classique, avec des variables de couleur dans `web/src/styles/tokens.css`, sans Tailwind ;
- l'accès aux données passe par un seul module (`web/src/data/api.ts`).

L'ancienne page sans framework reste disponible sur `/legacy`, sans modification.

## Conséquences

- Positives : rendu fidèle au prototype validé, écrans découpés en composants réutilisables, typage des props.
- Négatives, à accepter : dépendances supplémentaires et bundle JavaScript plus lourd (environ 80 ko compressés).
- Négatives, à accepter : les URL profondes (`/rapports/:id`, `/historique`) doivent renvoyer `index.html` côté hébergeur (règle de réécriture sur Render).
- À revoir si : l'application a besoin de fonctions de routage avancées (chargement de données par route, routes imbriquées), auquel cas une bibliothèque de routage pourra être proposée.
