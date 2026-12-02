# Tammini

Plateforme tunisienne de mise en relation entre patients et psychologues, sans outil de diagnostic.

## Stack technique

Angular, Tailwind CSS, Node.js/Express, PostgreSQL, Swagger et Docker.

## Prérequis

- Docker Desktop
- Git

## Installation et lancement

```bash
cp .env.example .env
docker compose up -d db

cd backend
npm install
npm run prisma:migrate -- --name init
npm run seed
npm run dev
```

Docker Compose démarre actuellement uniquement PostgreSQL. L'API et le frontend seront ajoutés aux services Compose ultérieurement.

## URLs d'accès

- API : [http://localhost:5000/api](http://localhost:5000/api)
- Swagger UI : [http://localhost:5000/swagger](http://localhost:5000/swagger)
- Prisma Studio : exécuter `npx prisma studio` depuis `backend/`.

## Capture Swagger UI

![Capture de Swagger UI](docs/swagger/swagger-ui.png)

## Structure du dépôt

```text
.
├── backend/
├── docs/
│   ├── diagrams/
│   ├── swagger/
│   └── uml/
├── frontend/
├── presentation/
└── rapport/
```

## Organisation Git

Créer une branche par fonctionnalité et proposer les changements via des Pull Requests.

## Sources externes et outils utilisés

À compléter au fil du projet.

## Auteur

Emna Briki
