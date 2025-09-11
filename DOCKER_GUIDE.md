# 🐳 Guide de Déploiement Docker - AppleAnalyzer

Guide complet pour déployer l'application AppleAnalyzer avec Docker en local.

## 📋 Prérequis

### Installation Docker

- **Docker Desktop** (Windows/Mac) : [Télécharger ici](https://www.docker.com/products/docker-desktop)
- **Docker Engine** (Linux) : [Guide d'installation](https://docs.docker.com/engine/install/)
- **Docker Compose** : Inclus avec Docker Desktop, ou [installation séparée](https://docs.docker.com/compose/install/)

### Vérification de l'installation

```bash
# Vérifier Docker
docker --version

# Vérifier Docker Compose
docker-compose --version
```

## 🚀 Déploiement Rapide

### 1. Cloner/Télécharger le projet

```bash
# Si vous avez git
git clone <url-du-projet>
cd apple-analyzer

# Ou téléchargez et extrayez l'archive
```

### 2. Construire et lancer l'application

```bash
# Construction et lancement en une commande
docker-compose up --build

# Ou en arrière-plan
docker-compose up --build -d
```

### 3. Accéder à l'application

Ouvrez votre navigateur et allez sur : **http://localhost:8080**

## 📁 Structure du Projet

```
apple-analyzer/
├── index.html              # Page principale
├── css/
│   └── style.css           # Styles CSS
├── js/
│   ├── app.js              # Logique principale
│   ├── analyzer.js         # Analyseur de pommes
│   └── storage.js          # Gestion localStorage
├── Dockerfile              # Configuration Docker
├── docker-compose.yml      # Orchestration Docker
├── nginx.conf              # Configuration Nginx
├── .dockerignore           # Fichiers à ignorer
└── DOCKER_GUIDE.md         # Ce guide
```

## 🔧 Commandes Docker Utiles

### Gestion du conteneur

```bash
# Démarrer l'application
docker-compose up

# Démarrer en arrière-plan
docker-compose up -d

# Arrêter l'application
docker-compose down

# Redémarrer l'application
docker-compose restart

# Voir les logs
docker-compose logs

# Voir les logs en temps réel
docker-compose logs -f
```

### Construction et nettoyage

```bash
# Reconstruire l'image
docker-compose build

# Reconstruire sans cache
docker-compose build --no-cache

# Supprimer les conteneurs et volumes
docker-compose down -v

# Nettoyer les images inutilisées
docker system prune
```

### Inspection et débogage

```bash
# Lister les conteneurs actifs
docker ps

# Entrer dans le conteneur
docker exec -it apple-analyzer-app sh

# Voir les logs nginx
docker exec apple-analyzer-app tail -f /var/log/nginx/access.log

# Inspecter l'image
docker inspect apple-analyzer-app
```

## ⚙️ Configuration

### Ports

- **Port par défaut** : 8080
- **Port interne** : 8080 (nginx)

### Modifier le port

Éditez le fichier `docker-compose.yml` :

```yaml
ports:
  - "8080:8080" # Ajustez le port externe si besoin (ex: 8888:8080)
```

### Variables d'environnement

```yaml
environment:
  - NGINX_HOST=localhost
  - NGINX_PORT=80
```

## 📊 Monitoring et Logs

### Logs disponibles

- **Logs applicatifs** : `docker-compose logs`
- **Logs nginx** : Dans le dossier `./logs/` (créé automatiquement)
- **Logs d'accès** : `./logs/apple-analyzer.access.log`
- **Logs d'erreur** : `./logs/apple-analyzer.error.log`

### Surveillance en temps réel

```bash
# Logs de l'application
docker-compose logs -f apple-analyzer

# Logs nginx spécifiques
tail -f logs/apple-analyzer.access.log
```

## 🔒 Sécurité

### Headers de sécurité configurés

- `X-Frame-Options: SAMEORIGIN`
- `X-XSS-Protection: 1; mode=block`
- `X-Content-Type-Options: nosniff`
- `Content-Security-Policy` configuré

### Bonnes pratiques

- L'application fonctionne avec un utilisateur non-root
- Nginx configuré avec des paramètres de sécurité
- Compression gzip activée
- Cache optimisé pour les ressources statiques

## 🚨 Dépannage

### Problèmes courants

#### Port déjà utilisé

```bash
# Erreur : Port 3000 already in use
# Solution : Changer le port ou arrêter le service qui l'utilise
docker-compose down
# Ou modifier le port dans docker-compose.yml
```

#### Problème de permissions

```bash
# Sur Linux, si problème de permissions avec les logs
sudo chown -R $USER:$USER logs/
```

#### Conteneur qui ne démarre pas

```bash
# Vérifier les logs
docker-compose logs apple-analyzer

# Reconstruire l'image
docker-compose build --no-cache
docker-compose up
```

#### Application inaccessible

1. Vérifiez que le conteneur fonctionne : `docker ps`
2. Vérifiez les logs : `docker-compose logs`
3. Testez la connectivité : `curl http://localhost:8080`

### Commandes de diagnostic

```bash
# État des conteneurs
docker-compose ps

# Utilisation des ressources
docker stats apple-analyzer-app

# Informations détaillées
docker inspect apple-analyzer-app

# Tester la connectivité
curl -I http://localhost:8080
```

## 🔄 Mise à jour

### Mettre à jour l'application

```bash
# Arrêter l'application
docker-compose down

# Mettre à jour le code source
# (git pull ou remplacer les fichiers)

# Reconstruire et relancer
docker-compose up --build
```

### Sauvegarde des données

```bash
# Les données localStorage sont dans le navigateur
# Pour sauvegarder les logs :
cp -r logs/ backup-logs-$(date +%Y%m%d)/
```

## 📈 Performance

### Optimisations incluses

- **Compression gzip** pour tous les fichiers texte
- **Cache navigateur** optimisé (1 an pour les ressources statiques)
- **Image Docker alpine** (légère)
- **Nginx optimisé** pour les fichiers statiques

### Monitoring des performances

```bash
# Utilisation CPU/RAM
docker stats apple-analyzer-app

# Taille de l'image
docker images | grep apple-analyzer

# Temps de réponse
curl -w "@curl-format.txt" -o /dev/null -s http://localhost:8080
```

## 🌐 Déploiement en Production

### Recommandations

1. **Utiliser HTTPS** avec un reverse proxy (Traefik, nginx)
2. **Configurer un domaine** personnalisé
3. **Mettre en place des sauvegardes** automatiques
4. **Surveiller les logs** et métriques
5. **Utiliser Docker Swarm** ou Kubernetes pour la haute disponibilité

### Exemple avec Traefik

```yaml
# Ajout dans docker-compose.yml
labels:
  - "traefik.enable=true"
  - "traefik.http.routers.apple-analyzer.rule=Host(`apple.mondomaine.com`)"
  - "traefik.http.routers.apple-analyzer.tls.certresolver=letsencrypt"
```

## 📞 Support

### En cas de problème

1. Consultez les logs : `docker-compose logs`
2. Vérifiez la documentation Docker
3. Redémarrez l'application : `docker-compose restart`
4. Reconstruisez l'image : `docker-compose build --no-cache`

### Informations système utiles

```bash
# Version Docker
docker version

# Informations système
docker system info

# Espace disque utilisé
docker system df
```

---

**🍎 AppleAnalyzer est maintenant prêt à analyser vos pommes en local avec Docker !**
