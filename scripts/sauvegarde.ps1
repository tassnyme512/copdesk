# Sauvegarde la base CopDesk dans backups\copdesk_AAAA-MM-JJ_HHmm.sql
# et supprime les sauvegardes de plus de 7 jours.
# Lancer : powershell -ExecutionPolicy Bypass -File scripts\sauvegarde.ps1
$ErrorActionPreference = 'Stop'
$racine = Split-Path -Parent $PSScriptRoot
Set-Location $racine

# Lit l'utilisateur, le mot de passe et le nom de la base dans .env
$config = @{}
foreach ($ligne in Get-Content (Join-Path $racine '.env')) {
    if ($ligne -match '^\s*([A-Z_]+)\s*=\s*(.*)$') { $config[$Matches[1]] = $Matches[2].Trim() }
}

$dossier = Join-Path $racine 'backups'
New-Item -ItemType Directory -Force $dossier | Out-Null
$nom = 'copdesk_{0}.sql' -f (Get-Date -Format 'yyyy-MM-dd_HHmm')
$fichier = Join-Path $dossier $nom

# Le fichier est créé dans le conteneur puis copié, pour garder l'encodage intact
docker compose exec -T -e MYSQL_PWD=$($config.DB_PASSWORD) db mysqldump -u $config.DB_USER --single-transaction --no-tablespaces --result-file=/tmp/sauvegarde.sql $config.DB_NAME
if ($LASTEXITCODE -ne 0) { throw 'mysqldump a échoué. La base est-elle lancée (docker compose up -d) ?' }
docker compose cp db:/tmp/sauvegarde.sql $fichier
if ($LASTEXITCODE -ne 0) { throw 'Impossible de copier la sauvegarde hors du conteneur.' }
docker compose exec -T db rm -f /tmp/sauvegarde.sql | Out-Null

# Garde les 7 derniers jours
Get-ChildItem $dossier -Filter 'copdesk_*.sql' |
    Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-7) } |
    Remove-Item

Write-Host "Sauvegarde créée : backups\$nom"
