#!/bin/sh
# Sauvegarde la base CopDesk dans backups/copdesk_AAAA-MM-JJ_HHmm.sql
# et supprime les sauvegardes de plus de 7 jours (Mac, Linux, Git Bash).
# Lancer : sh scripts/sauvegarde.sh
set -e
racine=$(cd "$(dirname "$0")/.." && pwd)
cd "$racine"

valeur() { grep "^$1=" .env | head -n 1 | cut -d= -f2- | tr -d '\r'; }
utilisateur=$(valeur DB_USER)
motdepasse=$(valeur DB_PASSWORD)
base=$(valeur DB_NAME)

mkdir -p backups
nom="copdesk_$(date +%Y-%m-%d_%H%M).sql"

docker compose exec -T -e MYSQL_PWD="$motdepasse" db mysqldump -u "$utilisateur" --single-transaction --no-tablespaces --result-file=/tmp/sauvegarde.sql "$base"
docker compose cp db:/tmp/sauvegarde.sql "backups/$nom"
docker compose exec -T db rm -f /tmp/sauvegarde.sql

find backups -name 'copdesk_*.sql' -mtime +7 -delete

echo "Sauvegarde créée : backups/$nom"
