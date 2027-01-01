#!/bin/sh
# Remplace le contenu de la base CopDesk par une sauvegarde.
# Arrêter le backend avant de lancer ce script.
# Lancer : sh scripts/restauration.sh backups/copdesk_2027-01-01_2000.sql
set -e
if [ -z "$1" ] || [ ! -f "$1" ]; then
  echo "Indiquer un fichier de sauvegarde existant, par exemple : sh scripts/restauration.sh backups/copdesk_2027-01-01_2000.sql"
  exit 1
fi
fichier=$(cd "$(dirname "$1")" && pwd)/$(basename "$1")
racine=$(cd "$(dirname "$0")/.." && pwd)
cd "$racine"

valeur() { grep "^$1=" .env | head -n 1 | cut -d= -f2- | tr -d '\r'; }
utilisateur=$(valeur DB_USER)
motdepasse=$(valeur DB_PASSWORD)
base=$(valeur DB_NAME)

printf "Toutes les données actuelles seront remplacées par %s. Taper OUI pour continuer : " "$fichier"
read -r reponse
if [ "$reponse" != "OUI" ]; then echo "Restauration annulée."; exit 0; fi

docker compose cp "$fichier" db:/tmp/restauration.sql
docker compose exec -T -e MYSQL_PWD="$motdepasse" db sh -c "mysql -u $utilisateur $base < /tmp/restauration.sql"
docker compose exec -T db rm -f /tmp/restauration.sql

echo "Restauration terminée. Le backend peut être relancé."
