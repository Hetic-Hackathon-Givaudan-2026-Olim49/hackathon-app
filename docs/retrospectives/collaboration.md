# Rétrospective : la collaboration

- Équipe : Hackathon Five
- Auteurs : Oliver Mukwamu
- Période : semaine 2 du hackathon

## Le contexte

L'équipe était composée de profils Product, Data/IA et Tech.

L'objectif était de développer une solution permettant aux commerciaux de Givaudan d'identifier plus facilement des opportunités commerciales à partir d'informations aujourd'hui dispersées.

Mon rôle principal a été d'assurer les aspects techniques du projet, notamment l'intégration, le déploiement et la mise en production de l'application.

## La chronologie

### Début de semaine

Nous avons commencé par mettre en place l'organisation du projet et clarifier les responsabilités entre Product, Data/IA et Tech.

Les premiers ADR ont été rédigés afin de documenter les choix techniques, notamment autour de PostgreSQL et du contrat de l'API.

### Intégration et déploiement

L'objectif principal de la semaine a ensuite été de rendre l'application accessible publiquement.

Nous avons fait le choix de déployer :

- le frontend sur Render ;
- l'API sur Render ;
- PostgreSQL sur Neon.

Cette étape a nécessité plusieurs ajustements et correctifs techniques.

### Principaux incidents rencontrés

Plusieurs problèmes sont apparus lors du déploiement :

- échec du build Render à cause de Husky ;
- problème de connexion entre Render et PostgreSQL ;
- absence de la table `questions` dans la base de production ;
- problème CORS empêchant le frontend d'accéder à l'API ;
- indisponibilité temporaire du tunnel ngrok utilisé par la Data API.

Chaque problème a été traité au fur et à mesure afin d'obtenir une application entièrement fonctionnelle en production.

### Fin de semaine

Une fois le déploiement stabilisé, nous avons mis en place un système de cache IA utilisant PostgreSQL afin de disposer de réponses pré-calculées pour la démonstration.

Nous avons également amélioré l'interface utilisateur pour préparer la démonstration finale.

## Avec la Data/IA

La collaboration avec la Data/IA a principalement porté sur l'intégration des résultats produits par leurs modèles dans notre application.

L'un des points positifs a été la possibilité de tester rapidement les résultats grâce à une API exposée par l'équipe Data.

Cependant, plusieurs difficultés sont apparues :

- l'API Data n'était pas directement déployée ;
- la communication passait par un tunnel ngrok ;
- certaines URL de tunnel sont devenues indisponibles pendant le projet ;
- nous devions garantir que la démonstration continue à fonctionner même en cas d'indisponibilité de cette API.

Pour répondre à cette contrainte, j'ai mis en place plusieurs mécanismes :

- intégration de la Data API dans le backend ;
- fallback permettant de retourner une réponse de secours ;
- mise en place d'un cache de réponses dans PostgreSQL.

Cette approche a permis de sécuriser la démonstration et d'assurer un fonctionnement stable de l'application même lorsqu'un service externe était indisponible.

Cette collaboration m'a également permis de mieux comprendre les contraintes de la Data/IA : un modèle ou une API peuvent produire de bons résultats mais restent dépendants de leur mode d'hébergement et de leur disponibilité.

En retour, l'équipe Data a découvert certaines contraintes

## Avec le Product

Le Product avait une vision plus ambitieuse du produit final, avec plusieurs idées d'écrans, de parcours utilisateur et de fonctionnalités.

Pendant la semaine, nous avons dû arbitrer entre cette vision et le temps restant pour livrer une application fonctionnelle.

Nous avons fait le choix de prioriser :

- un déploiement complet ;
- un parcours principal démontrable ;
- une application accessible publiquement ;
- la persistance des données ;
- l'intégration des recommandations IA.

Certaines fonctionnalités prévues au départ n'ont pas été développées afin de concentrer les efforts sur les éléments les plus importants pour la démonstration.

Les discussions avec le Product ont permis de clarifier quelles étaient les fonctionnalités essentielles et lesquelles pouvaient être reportées.

Le principal arbitrage a été de privilégier une solution complètement fonctionnelle en production plutôt qu'une version plus ambitieuse mais incomplète.

Cette décision a permis de terminer le déploiement, d'intégrer PostgreSQL, le cache IA et de disposer d'une application publique stable avant la démonstration finale.

## Mes décisions de tech-lead

Plusieurs décisions importantes ont été prises pendant la semaine.

La première a été de privilégier une architecture simple et démontrable en production :

- Frontend hébergé sur Render ;
- API hébergée sur Render ;
- PostgreSQL hébergé sur Neon.

Cette décision a facilité le déploiement et permis d'obtenir rapidement un lien public fonctionnel.

La seconde décision importante a été l'ajout d'un cache IA dans PostgreSQL.

Au départ, l'application dépendait principalement de la Data API. Cependant, la disponibilité du tunnel ngrok et des services externes pouvait rendre la démonstration fragile.

J'ai donc choisi d'ajouter un cache de réponses pré-calculées dans PostgreSQL afin de disposer de réponses immédiatement disponibles pour certaines questions importantes.

Cette décision a permis de stabiliser la démonstration et de réduire notre dépendance aux services externes.

La troisième décision a été de privilégier le déploiement plutôt que le développement de nouvelles fonctionnalités pendant la seconde partie de la semaine.

Cette décision a conduit à consacrer du temps à la résolution de problèmes de production :

- Husky ;
- CORS ;
- PostgreSQL ;
- configuration Render.

Avec du recul, cette priorité était la bonne car elle nous a permis de disposer d'une application réellement utilisable en production.

## Celles que je regrette

Je regrette de ne pas avoir testé la production plus tôt dans la semaine.

Plusieurs problèmes majeurs n'ont été découverts qu'au moment du déploiement :

- accès à PostgreSQL ;
- création des tables ;
- configuration CORS ;
- intégration finale des services.

Si ces tests avaient été réalisés plus tôt, une partie du temps passé à la fin du projet aurait pu être évitée.

## La prochaine fois

1. Déployer une première version de l'application dès les premiers jours du projet afin d'identifier plus rapidement les problèmes de production.

2. Valider régulièrement les intégrations entre le frontend, l'API, la base de données et la Data API afin d'éviter de découvrir plusieurs problèmes à la fin du projet.

3. Formaliser plus tôt les dépendances externes et leur disponibilité afin de limiter l'impact des changements d'URL ou d'indisponibilité des services tiers.

## Conclusion

Cette semaine a principalement été marquée par le déploiement et l'intégration complète de l'application.

Les principaux défis ont concerné l'infrastructure, l'intégration entre les différents services et la mise en production.

Malgré ces difficultés, l'équipe est parvenue à livrer une application publique, fonctionnelle de bout en bout, intégrant le frontend, l'API, PostgreSQL et un système de cache IA pour la démonstration.
