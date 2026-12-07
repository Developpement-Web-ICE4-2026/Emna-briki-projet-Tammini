# Tammini

Plateforme tunisienne de mise en relation entre patients et psychologues, pour des consultations en présentiel. Tammini aide à orienter la recherche et ne constitue pas un outil de diagnostic.

## Stack technique

Angular, Tailwind CSS, Node.js/Express, Prisma, PostgreSQL, Swagger et Docker Compose.

## Prérequis

- Docker Desktop démarré.
- Node.js et npm uniquement pour le développement local.

## Lancement avec Docker

Depuis la racine du dépôt, copiez le fichier d'exemple puis démarrez les trois services :

```bash
cp .env.example .env
docker compose up --build
```

Sous PowerShell :

```powershell
Copy-Item .env.example .env
docker compose up --build
```

Compose attend que PostgreSQL soit prêt avant de lancer le backend, puis attend que l'API soit saine avant de lancer le frontend. Le backend applique les migrations et ajoute les données de démonstration au démarrage.

## URLs d'accès

- Application : [http://localhost:4200](http://localhost:4200)
- API : [http://localhost:5000/api](http://localhost:5000/api)
- Swagger UI : [http://localhost:5000/swagger](http://localhost:5000/swagger)
- Santé de l'API : [http://localhost:5000/api/health](http://localhost:5000/api/health)

## Comptes de démonstration

Tous les comptes de démonstration utilisent le mot de passe `Password123!`.

| Rôle | Adresse e-mail |
|---|---|
| Administrateur | `admin@example.tn` |
| Patient | `patient@example.tn` |
| Psychologue à Tunis | `amira.benyoussef@example.tn` |
| Psychologue à Sfax | `leila.trabelsi@example.tn` |
| Psychologue à Sousse | `sami.gharbi@example.tn` |

Ces comptes et profils sont fictifs.

## Développement local

Le backend et le frontend peuvent être exécutés sur l'hôte pendant que PostgreSQL reste dans Docker. À la racine :

```powershell
docker compose up -d db
```

Dans `backend/`, créez `backend/.env` à partir de `../.env.example` si nécessaire. Pour une application exécutée sur l'hôte, `DATABASE_URL` doit utiliser `127.0.0.1` :

```powershell
Set-Location backend
Copy-Item ..\.env.example .env
npm install
npm run prisma:migrate -- --name init
npm run seed
npm run dev
```

Dans un second terminal :

```powershell
Set-Location frontend
npm install
npm start
```

## Arrêter / réinitialiser

Arrêtez les conteneurs sans supprimer les données PostgreSQL :

```powershell
docker compose down
```

Pour repartir de zéro, supprimez aussi le volume de la base de données. Cette commande efface les données enregistrées :

```powershell
docker compose down -v
```

## Structure du dépôt

```text
.
├── backend/
├── docs/
├── frontend/
├── presentation/
└── rapport/
```

## Auteur

Emna Briki
