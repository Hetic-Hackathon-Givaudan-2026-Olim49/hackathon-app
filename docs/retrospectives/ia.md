# Rétrospective : l'IA

- Équipe : Hackathon Five
- Auteurs : Oliver Mukwamu

## Ce que j'ai appris

Avant ce projet, je considérais principalement l'IA comme un modèle capable de répondre à des questions ou de générer du contenu.

Pendant ce hackathon, j'ai découvert que l'IA dans un produit réel ne se limite pas au modèle lui-même.

Elle dépend également :

- de la qualité des données ;
- de l'intégration dans l'application ;
- de son déploiement ;
- des contraintes de disponibilité ;
- des coûts d'exploitation.

J'ai également compris qu'une bonne démonstration d'IA ne repose pas uniquement sur la qualité des réponses mais aussi sur la fiabilité du système qui les fournit.

## Ce que j'ai construit pour la Data/IA, ou avec elle

Mon principal travail a consisté à intégrer les composants IA dans une application utilisable en production.

J'ai participé à :

- l'intégration de la Data API dans le backend ;
- la gestion du tunnel ngrok fourni par l'équipe Data ;
- l'ajout d'un système de fallback lorsque la Data API n'est pas disponible ;
- la mise en place d'un cache IA dans PostgreSQL ;
- le déploiement de l'API sur Render ;
- la connexion entre l'API et PostgreSQL sur Neon.

Au départ, l'application dépendait principalement de la Data API.

Cependant, une démonstration reposant uniquement sur un service externe restait fragile. J'ai donc ajouté une table `cached_answers` dans PostgreSQL permettant de stocker certaines réponses importantes à l'avance.

Le système fonctionne désormais de la manière suivante :

Cache IA → Data API → Mode secours.

Cette approche garantit que l'application reste démontrable même si une ressource externe devient indisponible.

## Mes nouvelles compétences en IA

Pendant ce projet, j'ai appris à intégrer des services IA dans une application complète et pas seulement à utiliser un modèle.

J'ai découvert comment :

- intégrer une Data API dans un backend ;
- gérer l'indisponibilité d'un service externe ;
- mettre en place un cache de réponses afin d'améliorer la robustesse d'une démonstration ;
- déployer une application intégrant des fonctionnalités IA en production.

J'ai également appris qu'un projet IA ne se limite pas au modèle utilisé. La disponibilité, les données, l'intégration et le déploiement ont un impact important sur la qualité finale du produit.

Le travail réalisé autour du cache IA, du fallback et de l'intégration avec PostgreSQL m'a permis de mieux comprendre ces contraintes.

## L'IA dans de futurs projets

Ce projet m'a montré que l'IA apporte de la valeur lorsqu'elle permet de transformer rapidement une grande quantité d'informations en recommandations exploitables.

Dans le contexte de Givaudan, l'intérêt n'est pas uniquement de générer une réponse, mais d'aider un commercial à identifier rapidement une opportunité pertinente.

Je pense que l'IA est particulièrement utile lorsque :

- elle accélère l'analyse d'information ;
- elle aide à la prise de décision ;
- elle synthétise des données complexes.

En revanche, je pense qu'il faut rester prudent lorsque :

- les réponses ne sont pas vérifiées ;
- les coûts d'exploitation sont élevés ;
- la disponibilité du service n'est pas garantie.

Cette expérience m'a montré que la qualité de l'intégration et de l'expérience utilisateur est aussi importante que la qualité du modèle lui-même.

## L'IA pour coder

Pendant le projet, j'ai utilisé l'IA comme assistant de développement.

Elle m'a aidé à :

- comprendre des messages d'erreur ;
- préparer certaines configurations ;
- accélérer l'écriture de code ;
- générer des pistes de résolution pour différents problèmes.

Elle a été particulièrement utile lors de :

- la configuration de Render ;
- l'intégration de PostgreSQL avec Neon ;
- la résolution des problèmes CORS ;
- la mise en place du cache IA.

Cependant, tous les changements proposés ont nécessité une vérification, des tests et parfois plusieurs corrections avant d'être réellement utilisables.

J'ai constaté que l'IA accélère le développement mais ne remplace pas la compréhension de l'architecture ni le débogage.

## Les risques à surveiller, en tech-lead

Cette expérience m'a permis d'identifier plusieurs risques liés à l'utilisation de l'IA dans un projet.

Le premier risque est la dépendance à des services externes. Pendant le projet, l'application dépendait d'une Data API accessible via un tunnel ngrok. Lorsque ce service devenait indisponible, certaines fonctionnalités ne pouvaient plus être utilisées.

Le deuxième risque est la confiance excessive dans les réponses produites par l'IA. Une réponse peut sembler pertinente tout en étant incorrecte ou incomplète. Une validation métier reste nécessaire.

Le troisième risque est le manque de compréhension du code généré ou suggéré par une IA. Même lorsque l'IA accélère le développement, le développeur reste responsable de comprendre, tester et maintenir le code produit.

Le quatrième risque est la dépendance à certains fournisseurs et services. Les conditions d'utilisation, les quotas ou la disponibilité peuvent évoluer et avoir un impact sur le produit.

Dans un futur projet, je mettrais en place :

- davantage de tests ;
- une validation métier systématique des résultats IA ;
- des solutions de secours pour les services externes ;
- une revue approfondie du code généré avec l'aide de l'IA.

## Conclusion

Cette semaine m'a permis de découvrir l'IA comme un composant d'un système complet et non seulement comme un modèle.

J'ai participé à son intégration, à son déploiement et à sa mise à disposition dans une application publique.

L'expérience m'a montré que la réussite d'un projet IA dépend autant de son intégration, de son architecture et de son déploiement que de la qualité des réponses produites.
