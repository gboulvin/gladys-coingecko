# CoinGecko

Cours des cryptomonnaies CoinGecko, avec alertes de prix.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **CoinGecko** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** :

- **Cryptos à suivre**: Identifiants d'API CoinGecko séparés par des virgules (20 au plus), ex. `bitcoin, ethereum, bitcoin-cash`. L'identifiant figure dans l'URL de la page de la crypto sur coingecko.com.
- **Devise**: Euro, dollar américain ou livre sterling.
- **Seuil d'alerte (%)**: Variation sur 24 h qui déclenche _Alerte de prix_. `0` le désactive.
- **Clé d'API démo CoinGecko**: Facultative. Une clé démo gratuite relève la limite de requêtes ; laissez vide pour l'API publique.
- **Intervalle de rafraîchissement (s)**: Fréquence de lecture des cours (une minute minimum).

Le bouton **Tester CoinGecko** vérifie la connexion et nomme les identifiants que CoinGecko ne connaît pas.

## Utilisation

Chaque crypto devient un appareil avec deux caractéristiques : son **cours** et sa **variation sur 24 h** (%). Ajoutez-les à vos tableaux de bord et utilisez-les dans vos scènes. L'intégration a besoin d'Internet (cloud uniquement) et fonctionne dans tous les pays.

## Scènes et tableaux de bord

- **Déclencheur — Alerte de prix** : part une fois quand une crypto franchit le seuil d'alerte sur 24 h (filtres : crypto et sens, hausse ou baisse). Variables : nom, identifiant, sens, cours, variation sur 24 h, devise.
- **Action — Lire le cours d'une crypto** : lit une crypto maintenant. Sorties : cours, variation sur 24 h, devise.
- **Action — Actualiser tous les cours** : lit toutes les cryptos maintenant. Sortie : nombre de cryptos mises à jour.
- **Widget — Cours des cryptos** : tuiles de cours en direct (6 cryptos au plus), la devise et un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-coingecko/issues).
