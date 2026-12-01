# 0003. Déployer le projet Givaudan sur Render et Neon

- Statut : acceptée
- Date : 2026-11-30
- Décideurs : Hackathon Five

## Contexte

Hackathon Five développe une application autour de la relation commerciale à l'ère de l'IA pour le projet Givaudan.

L'application est composée d'un front-end développé avec Vite, d'une API Node.js et d'une base de données PostgreSQL.

L'équipe utilise actuellement Docker Compose pour le développement local. Cette solution permet de reproduire l'environnement sur les postes des développeurs mais ne répond pas au besoin de démonstration finale.

Le jury doit pouvoir accéder à l'application via un lien public sans dépendre des machines de l'équipe, de leur connexion Internet ou de l'environnement de développement. Le projet doit également rester accessible jusqu'à la fin de la période d'évaluation. 【1-3d9e35】

## Options

1. Render avec PostgreSQL Render : solution simple à mettre en place et compatible avec Docker. Cependant, la base PostgreSQL gratuite expire après 30 jours, ce qui risque de rendre l'application indisponible avant la fin de l'évaluation. 【1-3d9e35】

2. Render avec Neon : permet d'héberger l'application sur Render tout en utilisant une base PostgreSQL managée sur Neon. La solution reste gratuite, ne nécessite pas de carte bancaire et permet de conserver les données pendant toute la durée du hackathon. 【1-3d9e35】

3. Railway : permet d'héberger l'application et la base de données, mais repose sur une offre gratuite limitée dans le temps et sur un système de crédits pouvant interrompre le service. 【1-3d9e35】

## Décision

Nous choisissons de déployer l'application sur Render. La base PostgreSQL sera hébergée sur Neon afin d'éviter l'expiration de la base PostgreSQL gratuite proposée par Render.

Nous retenons l'architecture A présentée dans le cours : une seule application regroupant le front-end compilé et l'API. Cette architecture réduit la complexité du déploiement, limite le nombre de services à maintenir et évite les problèmes liés à la communication entre plusieurs applications. 【1-3d9e35】

Ce choix répond aux contraintes du projet : coût nul, compatibilité avec Docker, déploiement simple, utilisation de PostgreSQL et disponibilité du service jusqu'à la fin de l'évaluation. 【1-3d9e35】

## Stratégie de déploiement

- La branche `main` représente la version démontrable du projet.
- Chaque fusion validée dans `main` déclenche un déploiement de la dernière version.
- Les secrets du projet, notamment `DATABASE_URL`, sont stockés dans les variables d'environnement de l'hébergeur.
- Aucun secret n'est conservé dans le dépôt Git ni dans l'image Docker.
- Le schéma PostgreSQL est appliqué sur la base de production lors de sa création.
- La route `/api/health` est utilisée pour vérifier le bon fonctionnement de l'application après chaque déploiement.
- En cas de problème, une version précédente peut être redéployée depuis la plateforme d'hébergement. 【1-3d9e35】

## Conséquences

- Positives : une seule URL publique pour le jury, intégration simple avec GitHub, déploiement compatible avec l'architecture actuelle du projet.
- Positives : conservation de la base de données pendant toute la durée du hackathon.
- Positives : séparation claire entre l'application et les données.
- Négatives, à accepter : le service peut nécessiter un temps de réveil après une période d'inactivité sur les offres gratuites. 【1-3d9e35】
- Négatives, à accepter : le projet dépend de deux services externes distincts.
- À revoir si : les limites des offres gratuites deviennent incompatibles avec les besoins du projet ou si une autre solution d'hébergement apporte un avantage significatif.