# Base de données avec le schéma et les données de départ, pour le déploiement
FROM postgres:16-alpine

# Exécutés dans l'ordre alphabétique, uniquement à la création de la base
COPY db.sql seed.sql /docker-entrypoint-initdb.d/
