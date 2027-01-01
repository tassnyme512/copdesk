# CopDesk

Application web de gestion d'un commissariat de police : personnel, départements, affaires, personnes impliquées et coopération entre commissariats. Interface en français et en arabe.

## Technologies

| Partie | Technologie |
|---|---|
| Frontend | React |
| Backend | Spring Boot (Java) |
| Base de données | MySQL 8.4 (Docker), tables créées par Flyway |

## Organisation du dépôt

```
copdesk/
├── frontend/   application React
├── backend/    API Spring Boot
├── docs/       documentation
├── docker-compose.yml   MySQL
├── .env.example         modèle des réglages
└── README.md
```

Le backend suit les couches du cours dans `tn.fst.spring.copdesk` : `entity`, `repository`, `service` (+ `impl`), `controller`, `dto`, `security`, `aspect`, `exception`, `config`. Le frontend range une fonctionnalité par dossier. Le détail est dans [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), et le diagramme de classes dans [docs/diagramme_classes_v8.png](docs/diagramme_classes_v8.png).

## Démarrer le projet

À installer : [Java 17 ou plus récent](https://adoptium.net), [Node.js](https://nodejs.org) (version LTS) et [Docker Desktop](https://www.docker.com/products/docker-desktop/).

**La première fois**, à la racine du dépôt : copier `.env.example` sous le nom `.env` et changer le mot de passe.

```powershell
copy .env.example .env
```

> **Passage à MySQL et à JWT (janvier 2027)** : si votre `.env` contient encore `POSTGRES_…` ou n'a pas `JWT_SECRET`, recopiez `.env.example` et changez les valeurs, puis `docker compose down -v` et `docker compose up -d`.

**1. Base de données**, à la racine :

```powershell
docker compose up -d
```

**2. Backend**, dans un premier terminal :

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

**3. Frontend**, dans un deuxième terminal :

```powershell
cd frontend
npm install
npm run dev
```

Ouvrir http://localhost:3000 et se connecter avec un compte d'essai : `ADM-001`, `CC-001`, `CD-001` ou `OFF-001`, mot de passe `Copdesk2026`.

Sur Mac ou Linux : `cp .env.example .env` et `sh mvnw spring-boot:run`.

## Tester l'API

- **Swagger** : backend lancé, ouvrir http://localhost:8081/swagger-ui.html. Appeler d'abord `POST /api/auth/connexion` avec `{"login": "ADM-001", "motDePasse": "Copdesk2026"}`, copier le `jeton` de la réponse, cliquer sur **Authorize** et le coller : les autres appels l'envoient ensuite.
- **Postman** : importer `postman/CopDesk.postman_collection.json`, puis « Run collection ». Les requêtes se connectent avec chaque rôle (le jeton est gardé tout seul) et vérifient le code de réponse attendu.

Les erreurs ont toutes la même forme : `{"status": 404, "detail": "Affaire introuvable."}` (404 introuvable, 400 règle non respectée ou donnée invalide, 401 non connecté, 403 interdit).

## Sauvegarde et restauration

La base doit être lancée (`docker compose up -d`). Les sauvegardes vont dans le dossier `backups/`, ignoré par Git, et celles de plus de 7 jours sont supprimées.

**Sauvegarder**, à la racine :

```powershell
powershell -ExecutionPolicy Bypass -File scripts\sauvegarde.ps1
```

**Restaurer** : arrêter le backend, puis indiquer le fichier voulu. Le script demande de taper `OUI`, car toutes les données actuelles sont remplacées.

```powershell
powershell -ExecutionPolicy Bypass -File scripts\restauration.ps1 backups\copdesk_2027-01-01_2000.sql
```

**Sauvegarde quotidienne automatique** (chaque jour à 20 h ; Docker Desktop doit être ouvert) : dans un terminal, en remplaçant le chemin par celui du dépôt :

```powershell
schtasks /Create /SC DAILY /ST 20:00 /TN "CopDesk sauvegarde" /TR "powershell -ExecutionPolicy Bypass -File C:\chemin\vers\copdesk\scripts\sauvegarde.ps1"
```

Sur Mac ou Linux : `sh scripts/sauvegarde.sh`, `sh scripts/restauration.sh backups/<fichier>.sql`, et pour la sauvegarde quotidienne, la ligne `0 20 * * * sh /chemin/vers/copdesk/scripts/sauvegarde.sh` dans `crontab -e`.

## Mise en production

Les comptes et affaires de démonstration (`backend/src/main/resources/db/essai`) ne sont chargés qu'en développement. En production, lancer le backend avec le profil `production` : la base ne reçoit que les tables.

```powershell
cd backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=production"
```

La base démarre alors sans aucun compte : créer le premier administrateur avec `scripts/premier-administrateur.sql` (le mode d'emploi est en tête du fichier), puis changer son mot de passe dans « Mon profil ».

## Rôles

| Rôle | Ce qu'il fait |
|---|---|
| Officier | Traite les affaires confiées : plaintes, arrestations, enquêtes, clôture, personnes impliquées |
| Chef de département | Crée les affaires, les affecte aux officiers, gère son équipe et suit l'avancement |
| Chef de commissariat | Désigne les chefs de département et gère les demandes de coopération |
| Administrateur | Gère les comptes, les rôles, les départements et les grades ; consulte les statistiques et l'audit |

## Modules

- **F1** Comptes et authentification
- **F2** Personnel et départements
- **F3** Affaires et procédures policières
- **F4** Personnes impliquées
- **F5** Coopération entre commissariats
- **F6** Recherche, statistiques et audit

## Statuts

- **Affaire :** Ouverte, En enquête, Clôturée, Archivée
- **Demande de coopération :** En attente, Acceptée, Refusée

## Travailler en équipe

1. Récupérer la dernière version : `git pull origin main`
2. Créer une branche par tâche : `git checkout -b feature/nom-de-la-tache`
3. Enregistrer le travail : `git add .` puis `git commit -m "Description courte"`
4. Envoyer la branche : `git push -u origin feature/nom-de-la-tache`
5. Ouvrir une pull request sur GitHub et la faire relire avant de fusionner dans `main`

## Sécurité

Connexion par **jeton JWT** (cours, séance 9) : `POST /api/auth/connexion` renvoie un jeton signé (valable 8 h) que le frontend envoie dans l'en-tête `Authorization: Bearer <jeton>`. Le serveur ne garde pas de session (STATELESS). À chaque requête, le compte est relu : un compte désactivé ou un rôle modifié s'applique tout de suite. Mots de passe hachés avec BCrypt ; compte bloqué après 3 mauvais mots de passe.

Ne jamais envoyer de mot de passe, de clé ou de donnée réelle sur GitHub. Les réglages personnels, comme le mot de passe MySQL et la clé `JWT_SECRET`, vont dans le fichier `.env`, ignoré par Git.
