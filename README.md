# Tchop Auto

> La place de marché française de pièces détachées automobiles entre particuliers et professionnels.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.166-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.13-3776AB?logo=python)](https://www.python.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/license-proprietary-red)](./LICENSE)

Tchop Auto met en relation acheteurs et vendeurs de pièces neuves, d'occasion ou reconditionnées. Chaque vendeur fixe ses prix et gère ses annonces, et la mise en relation par région favorise la remise en main propre.

- **Site** : https://tchop-auto.vercel.app
- **API (Swagger)** : https://tchop-auto-backend.onrender.com/docs

> ⚠️ Le backend (offre gratuite Render) s'endort après 15 min d'inactivité : la première requête peut prendre environ 1 min.

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Stack et architecture](#stack-et-architecture)
- [Installation locale](#installation-locale)
- [Variables d'environnement](#variables-denvironnement)
- [Base de données](#base-de-données)
- [Déploiement](#déploiement)
- [Sécurité et RGPD](#sécurité-et-rgpd)
- [SEO](#seo)
- [Tests](#tests)
- [Licence et contact](#licence-et-contact)

## Fonctionnalités

### Utilisateurs

- **Compte** : inscription avec région obligatoire, connexion, modification des informations et du mot de passe, suppression du compte.
- **Catalogue** : recherche full-text, filtres (marque, modèle, catégorie, état, prix, localisation) et tri.
- **Fiche produit** : galerie et fil d'Ariane.
- **Vente** : création d'annonce avec 5 photos maximum.
- **Panier** : persistant en base, quantité limitée au stock.
- **Messagerie** : conversations acheteur/vendeur par pièce, 50 messages par page, badge de non-lus.
- **Tableau de bord** : indicateurs (annonces, panier, valeur du stock), actions rapides, dernières annonces.

### Administration

- **Utilisateurs** : CRUD complet et promotion d'admins par région.
- **Pièces** : vue régionale pour les admins secteur, globale pour le Super Admin.
- **Statistiques secteur** : indicateurs sur 24 h, une semaine ou un mois, répartition par état et par catégorie.
- **Statistiques globales** : les mêmes, plus le top 5 des régions et la couverture des 13 régions.
- **Purge RGPD** : automatique chaque nuit ou déclenchée manuellement.

L'interface est responsive (mobile-first) et inclut les pages légales (mentions, confidentialité, CGU/CGV, licences, licences tierces, support).

## Stack et architecture

```text
Navigateur ──▶ Vercel (Next.js, SSR) ──▶ Render (FastAPI) ──▶ Neon (PostgreSQL)
```

Monorepo pnpm composé de `apps/frontend` et `apps/backend`.

| Partie | Technologies |
| --- | --- |
| Frontend | Next.js 16 (App Router, Turbopack), React 19, TypeScript 5, Tailwind CSS 4, Recharts 3, Lucide React |
| Backend | Python 3.13, FastAPI 0.166, SQLAlchemy 2.1, Alembic 1.20, Pydantic 2, Uvicorn 0.56 |
| Services backend | python-jose 3.5 (JWT), passlib[bcrypt] 1.9, Pillow 13 (images), SlowAPI 0.1 (rate limiting), APScheduler 3.11 (purge) |
| Outils | pnpm 9, uv 0.13+ |

### Structure du projet

```text
tchop-auto/
├── apps/
│   ├── backend/
│   │   ├── alembic/versions/   # Migrations
│   │   ├── app/
│   │   │   ├── api/            # Endpoints REST et dépendances
│   │   │   ├── core/           # Config, BDD, sécurité, logs, scheduler
│   │   │   ├── models/         # Modèles SQLAlchemy
│   │   │   ├── schemas/        # DTO Pydantic
│   │   │   ├── services/       # Logique métier
│   │   │   ├── main.py         # Point d'entrée
│   │   │   ├── seed.py         # Données de dev
│   │   │   └── seed_prod.py    # Données de prod
│   │   ├── .env.example
│   │   ├── alembic.ini
│   │   └── pyproject.toml
│   └── frontend/
│       ├── public/             # Images, icônes, manifest
│       ├── src/
│       │   ├── app/            # Pages (App Router)
│       │   ├── components/     # Composants réutilisables
│       │   ├── lib/            # Server Actions et helpers
│       │   └── types/          # Types TypeScript
│       ├── next.config.mjs     # Headers de sécurité, CSP
│       └── package.json
├── render.yaml                 # Déploiement Render
├── pnpm-workspace.yaml
└── package.json
```

## Installation locale

**Prérequis :** Node.js 20+, pnpm 9+, Python 3.13+, [uv](https://docs.astral.sh/uv/getting-started/installation/) 0.13+ et Git.

### 1. Cloner et installer

```bash
git clone https://github.com/MacFly-99/Tchop-Auto.git
cd Tchop-Auto

# Frontend
pnpm install

# Backend
cd apps/backend
uv sync
cd ../..
```

### 2. Configurer l'environnement

Copier `apps/backend/.env.example` vers `apps/backend/.env`, puis renseigner les valeurs (voir [Variables d'environnement](#variables-denvironnement)).

Créer `apps/backend/.env.local` (ignoré par Git) pour les comptes de dev :

```env
SEED_SUPERADMIN_EMAIL="superadmin@tchop-auto.fr"
SEED_SUPERADMIN_PASSWORD="SuperPassword123!"
SEED_ADMIN_PASSWORD="AdminPassword123!"
SEED_USER_PASSWORD="UserPassword123!"
```

Créer `apps/frontend/.env.local` :

```env
NEXT_PUBLIC_API_URL="http://127.0.0.1:8000/api/v1"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

### 3. Initialiser la base

```bash
cd apps/backend
uv run alembic upgrade head
uv run python -m app.seed
cd ../..
```

### 4. Lancer les serveurs

Dans deux terminaux, depuis la racine :

```bash
pnpm dev:frontend   # http://localhost:3000
pnpm dev:backend    # http://localhost:8000 (Swagger : /docs)
```

### Comptes de démo

Pour le **développement uniquement**.

| Rôle | Email | Mot de passe |
| --- | --- | --- |
| Super Admin | `superadmin@tchop-auto.fr` | `SuperPassword123!` |
| Admin IDF | `admin.idf@tchop-auto.fr` | `AdminPassword123!` |
| Admin ARA | `admin.ara@tchop-auto.fr` | `AdminPassword123!` |
| Admin PACA | `admin.paca@tchop-auto.fr` | `AdminPassword123!` |
| User IDF | `user.idf@tchop-auto.fr` | `UserPassword123!` |
| 6 autres utilisateurs | voir `seed.py` | `UserPassword123!` |

## Variables d'environnement

### Backend (`apps/backend/.env`)

| Variable | Description | Défaut |
| --- | --- | --- |
| `DATABASE_URL` | Base de données (SQLite en dev, PostgreSQL en prod) | `sqlite:///./tchop_auto.db` |
| `SECRET_KEY` | Clé JWT (`openssl rand -hex 64`) | aucun |
| `BACKEND_CORS_ORIGINS` | Origines autorisées (liste JSON) | `[]` |
| `ALGORITHM` | Algorithme JWT | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Durée de vie du token | `1440` (24 h) |
| `UPLOAD_DIR` | Stockage des images | `./uploads` |
| `MAX_IMAGE_SIZE_BYTES` | Taille maximale d'une image | `5242880` (5 Mo) |
| `MAX_IMAGES_PER_PART` | Images par annonce | `5` |
| `PURGE_RETENTION_DAYS` | Délai avant suppression définitive | `30` |
| `SUPERADMIN_EMAIL` | Email du Super Admin (seed prod) | `superadmin@tchop-auto.fr` |
| `SUPERADMIN_PASSWORD` | Mot de passe du Super Admin (seed prod) | aucun |

Les autres variables figurent dans `.env.example`.

### Frontend (`apps/frontend/.env.local`)

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | URL de l'API, avec `/api/v1` |
| `NEXT_PUBLIC_SITE_URL` | URL du frontend |

## Base de données

Depuis `apps/backend` :

```bash
uv run alembic upgrade head                            # Appliquer les migrations
uv run alembic revision --autogenerate -m "Message"    # Créer une migration
uv run alembic current                                 # Révision actuelle
uv run alembic downgrade -1                            # Revenir d'une révision
```

| Seed | Environnement | Contenu |
| --- | --- | --- |
| `app.seed` | Dev | 10 utilisateurs, 10 marques, 5 catégories, 20 pièces |
| `app.seed_prod` | Prod (`SUPERADMIN_PASSWORD` requis) | Super Admin, 10 marques, 5 catégories |

## Déploiement

| Service | Rôle | Offre gratuite |
| --- | --- | --- |
| Vercel | Frontend | Hobby |
| Render | Backend | 750 h/mois, mise en veille |
| Neon | PostgreSQL | 1 Go, sans expiration |

Un `git push origin main` redéploie automatiquement le frontend et le backend (environ 2 min chacun). Les migrations restent manuelles : lancer `alembic upgrade head` en local en pointant vers Neon, ou depuis le shell Render.

### Première mise en production

1. **Neon** : créer le projet et récupérer la *Direct connection string*.
2. **Render** : importer le dépôt via Blueprint (`render.yaml`) et ajouter les secrets `DATABASE_URL`, `SECRET_KEY` et `BACKEND_CORS_ORIGINS`.
3. **Base** : appliquer les migrations, puis lancer `seed_prod` avec `SUPERADMIN_PASSWORD`.
4. **Vercel** : importer le dépôt avec `apps/frontend` comme *Root Directory* et ajouter les deux variables `NEXT_PUBLIC_*`.
5. **CORS** : ajouter l'URL Vercel à `BACKEND_CORS_ORIGINS` sur Render.

## Sécurité et RGPD

### Authentification et accès

- JWT HS256 dans un cookie `HttpOnly`, `Secure`, `SameSite=Lax`.
- Mots de passe hachés avec bcrypt, 8 caractères minimum.
- Honeypot sur la connexion, l'inscription et la création d'annonce.
- Rôles `user`, `admin`, `super_admin` : un admin n'agit que sur un rôle inférieur au sien.
- Un seul admin par région (index unique partiel), rétrogradé automatiquement s'il change de région.
- Seul le propriétaire peut modifier sa pièce, son panier ou ses conversations. Les ressources d'autrui renvoient 404 plutôt que 403.

### Rate limiting

Par utilisateur authentifié, sinon par IP.

| Route | Limite |
| --- | --- |
| `POST /auth/login`, `POST /auth/register` | 5/min |
| `POST /parts`, `POST /cart/items` | 5/min |
| `POST /parts/{id}/images` | 20/min |
| `POST /conversations` | 3/min |
| `POST /conversations/{id}/messages` | 5/min |
| `GET /dashboard` | 60/min |
| `POST /admin/purge` | 3/h |

### Images

- Vérification Pillow (magic bytes et intégrité), 5 Mo maximum par image.
- Réencodage en WebP (1920 px maximum) avec suppression des données EXIF.
- Noms UUID (anti path traversal) et limite anti *decompression bomb* (50 millions de pixels).

### Protections web

- Headers : HSTS (preload), CSP stricte, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, sans `X-Powered-By`. Note A sur securityheaders.com.
- Injection SQL : requêtes paramétrées via SQLAlchemy.
- XSS : échappement React, aucun `dangerouslySetInnerHTML` sur du contenu utilisateur.
- CSRF : Server Actions et cookies `SameSite=Lax`.
- Open redirect : validation stricte des URL de redirection.

### RGPD

- Suppression logique, puis définitive après 30 jours (purge à 3 h ou manuelle par le Super Admin).
- La suppression d'un compte désactive ses annonces, purgées après le même délai.
- Droits d'accès, de rectification, d'effacement et de portabilité via `/settings` et `/confidentialite`.
- Pas de bandeau cookies : uniquement des cookies fonctionnels, aucun outil d'analyse.

## SEO

- `sitemap.xml` dynamique (pages statiques, pages légales, pièces publiées).
- `robots.txt` excluant les pages privées.
- JSON-LD : `Product`, `Organization`, `BreadcrumbList`.
- Open Graph, Twitter Cards, URL canoniques et métadonnées par page.

## Tests

⚠️ Aucun test automatisé pour l'instant. Les parcours principaux (authentification, rôles, CRUD, panier, messagerie, statistiques, responsive, sécurité, SEO) ont été testés manuellement.

À ajouter :

- **Backend** : pytest et `httpx.AsyncClient`.
- **Frontend** : Playwright sur les parcours critiques (inscription, publication, achat, messagerie).

## Licence et contact

Projet propriétaire, tous droits réservés : voir [LICENSE](./LICENSE). Dépendances open source : [THIRD-PARTY-LICENSES.md](./THIRD-PARTY-LICENSES.md).

> ⚠️ Avant l'ouverture publique, compléter les champs `[Prénom Nom]`, `[Adresse]` et `[Téléphone]` des textes légaux (`apps/frontend/src/app/(legal)/`).

Développé par **Matteo**, développeur web full-stack freelance.
Contact, partenariats et signalements : contact.matteo.devweb@gmail.com

---

<p align="center"><strong>Tchop Auto</strong> — La pièce qu'il vous faut, au bon endroit.</p>
