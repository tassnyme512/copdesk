# Architecture de CopDesk

Deux applications séparées, `frontend` (React) et `backend` (Spring Boot), et une base de données MySQL.

**Règle principale : une fonctionnalité = un dossier.** Pour travailler sur les affaires, on ouvre le dossier `affaires`, côté backend comme côté frontend.

## Vue d'ensemble

```mermaid
flowchart LR
    U[Utilisateur] --> F[Frontend<br/>React]
    F -->|requête HTTP| B[Backend<br/>Spring Boot]
    B -->|SQL| D[(MySQL)]
```

- Le **frontend** affiche les écrans. Il ne parle jamais directement à la base.
- Le **backend** vérifie les droits et applique les règles du commissariat.
- **MySQL** conserve les données.

```
copdesk/
├── frontend/            application React
├── backend/             API Spring Boot
├── docs/                ce document
├── docker-compose.yml   lance MySQL de la même façon chez tout le monde
├── .env.example         modèle des réglages (le vrai .env n'est jamais envoyé)
└── README.md
```

## Backend

```
backend/src/main/
├── java/com/copdesk/
│   ├── CopdeskApplication.java   démarre le serveur
│   ├── common/                   ce qui sert partout : erreurs, configuration
│   ├── auth/                     connexion et sécurité
│   ├── comptes/                  comptes et rôles
│   ├── employes/                 personnel et grades
│   ├── commissariats/
│   ├── departements/
│   ├── affaires/                 cycle de vie d'une affaire
│   ├── personnes/                personnes impliquées dans une affaire
│   ├── cooperation/              demandes entre commissariats
│   ├── audit/                    journal des actions
│   └── statistiques/
└── resources/
    ├── application.properties    réglages communs, sans mot de passe
    └── db/migration/             historique des changements de la base (Flyway)
```

### Les fichiers d'une fonctionnalité

Les dossiers métier suivent le même modèle. Exemple avec `affaires/` :

| Fichier | Rôle | Question à laquelle il répond |
|---|---|---|
| `AffaireController.java` | Les routes de l'API | Quelle adresse appelle-t-on ? |
| `IAffaireService.java` | Le contrat du service : la liste de ses méthodes | Que sait faire le service ? |
| `AffaireServiceImpl.java` | La logique métier (`@Service`, `@RequiredArgsConstructor`) | A-t-on le droit, et que se passe-t-il ? |
| `AffaireRepository.java` | L'accès à la base | Comment lire et enregistrer ? |
| `Affaire.java` | L'entité : une classe = une table | Quelles données garde-t-on ? |
| `dto/` | Les données reçues et renvoyées | Qu'est-ce qui entre et sort ? |

L'ordre est toujours le même : **Controller → Service → Repository → base**. Un Controller dépend de l'interface du service (`IAffaireService`), jamais d'un Repository. Les erreurs du service (`EntityNotFoundException`, `IllegalStateException`) sont traduites en 404 et 400 par `common/GestionErreurs.java`.

### Où va chaque classe du diagramme

Diagramme de référence : [version 7](diagramme_classes_v7.png).

| Dossier | Classes | Énumérations | Module |
|---|---|---|---|
| `comptes/` | Compte | RoleCompte | F1 |
| `employes/` | Employe, Officier, ChefDepartement, ChefCommissariat, Administrateur | | F2 |
| `commissariats/` | Commissariat | | F2 |
| `departements/` | Departement | | F2 |
| `affaires/` | Affaire, Procedure | StatutAffaire, TypeProcedure | F3 |
| `personnes/` | Personne, Implication | TypePersonne | F4 |
| `cooperation/` | DemandeCooperation | StatutDemande | F5 |
| `audit/` | AuditLog | | F6 |

`auth/` (F1) et `statistiques/` (F6) n'ont pas de table à eux : ils utilisent celles des autres dossiers.

Les méthodes du diagramme deviennent des méthodes de Service. Par exemple, `ChefDepartement.affecterAffaire()` devient `IAffaireService.affecter()`, réservée au rôle `CHEF_DEPARTEMENT`.

## Frontend

```
frontend/src/
├── app/            les routes : quelle adresse affiche quelle page
├── features/       une fonctionnalité = un dossier
│   ├── auth/
│   ├── comptes/
│   ├── personnel/      employés, départements, grades
│   ├── affaires/
│   ├── personnes/
│   ├── cooperation/
│   ├── audit/
│   └── statistiques/
├── services/       appels au backend : api.ts + un fichier par fonctionnalité
├── shared/
│   ├── ui/         composants communs : Bouton, Champ, PastilleStatut…
│   ├── auth/       utilisateur connecté et son rôle
│   └── constants/  statuts et rôles
├── i18n/           textes : fr.json et ar.json
└── styles/         couleurs et styles globaux
```

Quatre règles :

1. Une fonctionnalité n'importe jamais une autre fonctionnalité. Ce qui est commun va dans `shared/`.
2. Les appels au backend passent toujours par `services/api.ts`.
3. Aucun texte écrit en dur dans un écran : il va dans `fr.json` et `ar.json`.
4. Masquer un bouton ne suffit pas à protéger une action : c'est le backend qui vérifie le rôle.

## Exemple complet : affecter une affaire à un officier

```mermaid
sequenceDiagram
    actor C as Chef de département
    participant F as React
    participant K as AffaireController
    participant S as AffaireServiceImpl
    participant D as MySQL
    C->>F: Choisit un officier et valide
    F->>K: PUT /api/affaires/12/officiers/5
    Note over K: Connecté ? Bon rôle ?
    K->>S: affecter(12, 5)
    Note over S: Officier de son département ?
    S->>D: Enregistre l'affectation et l'audit
    D-->>S: OK
    S-->>K: Affaire mise à jour
    K-->>F: Réponse 200
    F-->>C: Message « Affaire affectée »
```

## Sécurité

Chaque requête passe trois contrôles :

1. **Connecté ?** La requête porte-t-elle un jeton JWT valide dans `Authorization: Bearer <jeton>` ? Sinon, erreur 401. Le jeton est donné par `POST /api/auth/connexion` et vérifié par `auth/JwtFilter.java` (signature, expiration, compte encore actif).
2. **Bon rôle ?** Sinon, erreur 403.
3. **Bon périmètre ?** Par exemple, un officier ne voit que les affaires qui lui sont confiées. Sinon, erreur 403.

Les mots de passe sont enregistrés hachés, jamais en clair. Les actions qui modifient des données sont inscrites dans `AuditLog`.

### Protéger une route selon le rôle

Toutes les routes `/api/...` demandent déjà d'être connecté (sinon 401). Pour réserver une route à un rôle, ajoute `@PreAuthorize` sur le Controller. Exemple réel : `comptes/CompteController.java`.

```java
@RestController
@RequestMapping("/api/comptes")
@PreAuthorize("hasRole('ADMINISTRATEUR')")   // toutes les routes de la classe
public class CompteController { ... }
```

- **Sur la classe** : protège toutes ses routes. **Sur une méthode** : protège seulement cette route, et remplace la règle de la classe.
- Plusieurs rôles : `@PreAuthorize("hasAnyRole('CHEF_DEPARTEMENT', 'CHEF_COMMISSARIAT')")`.
- Les noms possibles sont ceux de `RoleCompte` : `ADMINISTRATEUR`, `CHEF_COMMISSARIAT`, `CHEF_DEPARTEMENT`, `OFFICIER`. On écrit `hasRole('OFFICIER')`, sans le préfixe `ROLE_`.
- Mauvais rôle : Spring Security répond **403** tout seul. Il n'y a rien à écrire dans le Controller.

Pour savoir **qui** appelle (le contrôle 3, le périmètre), ajoute un paramètre `Authentication` à la méthode. `connexion.getName()` donne le login, et `CompteRepository.findByLogin()` donne le compte, son rôle et son employé :

```java
@GetMapping("/miennes")
public List<AffaireResume> mesAffaires(Authentication connexion) {
    return service.affairesDe(connexion.getName());
}
```

**Tester un 403** : connecte-toi avec `OFF-001`, puis ouvre `http://localhost:3000/api/comptes` dans un nouvel onglet. La réponse est 403. Avec `ADM-001`, la même adresse affiche la liste des comptes.

**Côté frontend**, `useAuth()` (dans `@/shared/auth`) donne `utilisateur.role` pour cacher un bouton ou un menu. Mais cacher un bouton ne protège rien : la vraie protection est toujours le `@PreAuthorize` du backend.

### Enregistrer une action dans le journal d'audit

Chaque action qui modifie des données est inscrite dans `audit_log`. Dans un Service, une seule ligne suffit, juste après l'action :

```java
audit.enregistrer(ActionAudit.AFFAIRE_CREEE, "Affaire " + affaire.getReference() + " créée");
```

- `audit` est un `IAuditService` (dossier `audit/`), reçu par le constructeur (`@RequiredArgsConstructor`) comme les Repository.
- L'auteur (la personne connectée), la date et l'adresse IP sont ajoutés tout seuls.
- Le code de l'action se range dans `audit/ActionAudit.java` : en MAJUSCULES, au passé (`AFFAIRE_CREEE`, `DEMANDE_ACCEPTEE`). Ajoute les tiens dans la partie de ton lot.
- Les détails sont une phrase lisible par l'administrateur. Jamais de mot de passe.
- L'appel se fait dans la même transaction que l'action (`@Transactional`) : si l'action échoue, la ligne d'audit est annulée avec elle.

Le lot 1 enregistre déjà : connexion, connexion refusée, déconnexion, mot de passe et langue modifiés.

## Répartition possible à cinq

À faire **ensemble d'abord** : les premières tables et la connexion (`auth/`). Ensuite, chacun prend un lot, backend et frontend compris.

| Lot | Dossiers | Dépend de |
|---|---|---|
| 1 | `comptes/`, `audit/` | `auth/` |
| 2 | `employes/`, `departements/`, `commissariats/` | `auth/` |
| 3 | `affaires/` | lot 2 |
| 4 | `personnes/`, puis `statistiques/` | lot 3 |
| 5 | `cooperation/`, textes français et arabe | lots 2 et 3 |

Les lots 3 à 5 peuvent commencer par leurs écrans avec des données d'exemple.

## Plaintes, arrestations et enquêtes

Elles sont enregistrées dans la classe `Procedure` :

- attributs : id, type (`PLAINTE`, `ARRESTATION`, `ENQUETE`), description, dateProcedure ;
- une affaire contient 0 à n procédures (composition) ;
- un officier rédige 0 à n procédures ;
- une procédure concerne 0 ou 1 personne (le suspect arrêté ou le plaignant, par exemple).

## À décider en équipe

- **TypeScript ou JavaScript ?** La structure de départ est en TypeScript.
