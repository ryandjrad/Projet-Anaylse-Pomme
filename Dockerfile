# Utiliser une image nginx légère pour servir l'application statique
FROM nginx:alpine

# Copier uniquement les assets nécessaires
COPY index.html /usr/share/nginx/html/
COPY index-pro.html /usr/share/nginx/html/
COPY admin.html /usr/share/nginx/html/
COPY login.html /usr/share/nginx/html/
COPY css/ /usr/share/nginx/html/css/
COPY js/ /usr/share/nginx/html/js/
COPY nginx.conf /etc/nginx/nginx.conf

RUN rm -f /etc/nginx/conf.d/default.conf || true

# Créer le répertoire des logs avec les bonnes permissions
RUN mkdir -p /var/log/nginx && \
    chmod 755 /var/log/nginx

# Exposer le port non privilégié 8080
EXPOSE 8080

# Créer un utilisateur non-root pour plus de sécurité
RUN addgroup -g 1001 -S nginx-app && \
    adduser -S -D -H -u 1001 -h /var/cache/nginx -s /sbin/nologin -G nginx-app -g nginx-app nginx-app

# Donner l'accès limité aux répertoires nécessaires
RUN chown -R nginx-app:nginx-app /var/cache/nginx /var/run /var/log/nginx /usr/share/nginx/html

USER 1001

# Démarrer nginx
CMD ["nginx", "-g", "daemon off;"]