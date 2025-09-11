<div align="center">

# 🍎 AppleAnalyzer

Application web statique pour l'analyse visuelle de pommes (version Utilisateur et Pro).

</div>

## Sommaire

- Présentation
- Fonctionnalités
- Prérequis
- Lancer en local (sans Docker)
- Lancer avec Docker
- Structure du projet
- Dépannage

## Présentation

AppleAnalyzer est une application front-end (HTML/CSS/JS) servie par Nginx. Elle propose une version utilisateur simple (`index.html`) et une version Pro (`index-pro.html`) avec tableau de bord, analyses en lot, export, et gestion d'authentification locale.

## Fonctionnalités

- Analyse d'image côté client (TensorFlow.js + MobileNet, optionnel)
- Historique local (LocalStorage)
- Thème clair/sombre
- Version Pro: batch, dashboard, rapports PDF/Excel, pseudo-authentification

## Prérequis

- Navigateur moderne (Chrome/Edge/Firefox)
- Option 1: Python 3 (pour un serveur local simple) ou Node.js (http-server)
- Option 2: Docker Desktop pour l'exécution conteneurisée

## Lancer en local (sans Docker)

1. Ouvrez un terminal dans le dossier du projet
2. Démarrez un petit serveur HTTP:
   - Python 3:
     ```bash
     python -m http.server 8080
     ```
   - Node.js (si installé):
     ```bash
     npx http-server -p 8080 -c-1 .
     ```
3. Ouvrez le navigateur: `http://localhost:8080`
   - Page utilisateur: `http://localhost:8080/index.html`
   - Page Pro: `http://localhost:8080/index-pro.html`

Remarque: l'ouverture en `file://` n'est pas supportée (CSP et imports externes). Utilisez un serveur HTTP local.

## Lancer avec Docker

1. Construire et lancer:
   ```bash
   docker compose up --build -d
   ```
2. Accéder à l'application: `http://localhost:8080`
3. Arrêter:
   ```bash
   docker compose down
   ```

## Structure du projet

```
.
├── index.html           # Version utilisateur
├── index-pro.html       # Version Pro
├── admin.html           # Panneau d'administration (mock)
├── login.html           # Authentification (mock)
├── css/
├── js/
├── nginx.conf           # Config Nginx (écoute 8080, CSP adaptée)
├── Dockerfile
├── docker-compose.yml
├── DOCKER_GUIDE.md
└── logs/                # Montés dans le conteneur
```

## Dépannage

- Port occupé: changez le port mappé dans `docker-compose.yml` (ex: `8888:8080`)
- Page blanche/erreurs CSP: vérifier que votre serveur local sert en `http://` et que la CSP autorise `cdn.jsdelivr.net`, `cdnjs.cloudflare.com`, `fonts.googleapis.com`, `fonts.gstatic.com`, et `storage.googleapis.com` pour le chargement des modèles TFJS.
- Nettoyer/reconstruire:
  ```bash
  docker compose down -v
  docker compose build --no-cache
  docker compose up -d
  ```
