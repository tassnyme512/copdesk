# Remplace le contenu de la base CopDesk par une sauvegarde.
# Arrêter le backend avant de lancer ce script.
# Lancer : powershell -ExecutionPolicy Bypass -File scripts\restauration.ps1 backups\copdesk_2027-01-01_2000.sql
param([Parameter(Mandatory = $true)][string]$Fichier)
$ErrorActionPreference = 'Stop'
$racine = Split-Path -Parent $PSScriptRoot
$Fichier = (Resolve-Path $Fichier).Path
Set-Location $racine

$config = @{}
foreach ($ligne in Get-Content (Join-Path $racine '.env')) {
    if ($ligne -match '^\s*([A-Z_]+)\s*=\s*(.*)$') { $config[$Matches[1]] = $Matches[2].Trim() }
}

$reponse = Read-Host "Toutes les données actuelles seront remplacées par $Fichier. Taper OUI pour continuer"
if ($reponse -ne 'OUI') { Write-Host 'Restauration annulée.'; exit 0 }

docker compose cp $Fichier db:/tmp/restauration.sql
if ($LASTEXITCODE -ne 0) { throw 'Impossible de copier le fichier dans le conteneur. La base est-elle lancée ?' }
docker compose exec -T -e MYSQL_PWD=$($config.DB_PASSWORD) db sh -c "mysql -u $($config.DB_USER) $($config.DB_NAME) < /tmp/restauration.sql"
$code = $LASTEXITCODE
docker compose exec -T db rm -f /tmp/restauration.sql | Out-Null
if ($code -ne 0) { throw 'La restauration a échoué.' }

Write-Host 'Restauration terminée. Le backend peut être relancé.'
