"""
Seed complet pour le développement Tchop Auto.

Crée :
- 10 utilisateurs répartis sur 6 régions (1 super admin, 3 admins secteur, 6 users)
- 10 marques × 3 modèles = 30 modèles
- 5 catégories
- 20 pièces réparties sur les périodes (24h / semaine dernière / mois dernier / ancien)
  et sur plusieurs régions, conditions et catégories

⚠️  Les mots de passe sont lus depuis .env.local (gitignoré).
    Variables attendues : SEED_SUPERADMIN_PASSWORD, SEED_ADMIN_PASSWORD, SEED_USER_PASSWORD

Idempotent : peut être relancé sans créer de doublons (skip par email / slug).
"""
import re
import unicodedata
from datetime import datetime, timezone, timedelta
from decimal import Decimal

from app.core.config import settings
from app.core.database import SessionLocal
from app.core.security import get_password_hash
from app.models import (
    Brand,
    CarModel,
    Category,
    ConditionEnum,
    Part,
    Region,
    User,
    UserRole,
)
from app.services.stats import last_month_bounds, last_week_bounds


def _slugify(text: str) -> str:
    text = text.lower()
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-")[:150]


def _password_for_role(role: UserRole) -> str:
    """Retourne le mot de passe dev correspondant au rôle (depuis .env.local)."""
    if role == UserRole.SUPER_ADMIN:
        return settings.SEED_SUPERADMIN_PASSWORD or ""
    if role == UserRole.ADMIN:
        return settings.SEED_ADMIN_PASSWORD or ""
    return settings.SEED_USER_PASSWORD or ""


# ============================================================
# 1. UTILISATEURS
# ============================================================

USERS_SPECS = [
    # --- Super Admin ---
    {
        "email": "superadmin@tchop-auto.fr",
        "full_name": "Super Admin",
        "role": UserRole.SUPER_ADMIN,
        "region_name": "Île-de-France",
        "admin_region_name": None,
        "period": "old",
    },
    # --- Admins secteur (3 régions couvertes) ---
    {
        "email": "admin.idf@tchop-auto.fr",
        "full_name": "Admin Île-de-France",
        "role": UserRole.ADMIN,
        "region_name": "Île-de-France",
        "admin_region_name": "Île-de-France",
        "period": "old",
    },
    {
        "email": "admin.ara@tchop-auto.fr",
        "full_name": "Admin Auvergne-Rhône-Alpes",
        "role": UserRole.ADMIN,
        "region_name": "Auvergne-Rhône-Alpes",
        "admin_region_name": "Auvergne-Rhône-Alpes",
        "period": "month",
    },
    {
        "email": "admin.paca@tchop-auto.fr",
        "full_name": "Admin Provence-Alpes-Côte d'Azur",
        "role": UserRole.ADMIN,
        "region_name": "Provence-Alpes-Côte d'Azur",
        "admin_region_name": "Provence-Alpes-Côte d'Azur",
        "period": "week",
    },
    # --- Users réguliers ---
    {
        "email": "user.idf@tchop-auto.fr",
        "full_name": "Utilisateur Île-de-France",
        "role": UserRole.USER,
        "region_name": "Île-de-France",
        "admin_region_name": None,
        "period": "old",
    },
    {
        "email": "user.ara@tchop-auto.fr",
        "full_name": "Utilisateur Auvergne-Rhône-Alpes",
        "role": UserRole.USER,
        "region_name": "Auvergne-Rhône-Alpes",
        "admin_region_name": None,
        "period": "old",
    },
    {
        "email": "user.paca@tchop-auto.fr",
        "full_name": "Utilisateur PACA",
        "role": UserRole.USER,
        "region_name": "Provence-Alpes-Côte d'Azur",
        "admin_region_name": None,
        "period": "week",
    },
    {
        "email": "user.bretagne@tchop-auto.fr",
        "full_name": "Utilisateur Bretagne",
        "role": UserRole.USER,
        "region_name": "Bretagne",
        "admin_region_name": None,
        "period": "month",
    },
    {
        "email": "user.normandie@tchop-auto.fr",
        "full_name": "Utilisateur Normandie",
        "role": UserRole.USER,
        "region_name": "Normandie",
        "admin_region_name": None,
        "period": "24h",
    },
    {
        "email": "user.occitanie@tchop-auto.fr",
        "full_name": "Utilisateur Occitanie",
        "role": UserRole.USER,
        "region_name": "Occitanie",
        "admin_region_name": None,
        "period": "24h",
    },
]


# ============================================================
# 2. MARQUES & CATÉGORIES
# ============================================================

BRANDS_DATA = [
    {"name": "Renault", "slug": "renault", "is_premium": False, "models": ["Clio", "Megane", "Captur"]},
    {"name": "Volkswagen", "slug": "volkswagen", "is_premium": False, "models": ["Golf", "Polo", "Tiguan"]},
    {"name": "Peugeot", "slug": "peugeot", "is_premium": False, "models": ["208", "308", "3008"]},
    {"name": "Citroen", "slug": "citroen", "is_premium": False, "models": ["C3", "C4", "Berlingo"]},
    {"name": "Opel", "slug": "opel", "is_premium": False, "models": ["Corsa", "Astra", "Mokka"]},
    {"name": "Audi", "slug": "audi", "is_premium": True, "models": ["A1", "A3", "Q3"]},
    {"name": "BMW", "slug": "bmw", "is_premium": True, "models": ["Serie 1", "Serie 3", "X1"]},
    {"name": "Mercedes", "slug": "mercedes", "is_premium": True, "models": ["Classe A", "Classe C", "GLC"]},
    {"name": "Lamborghini", "slug": "lamborghini", "is_premium": True, "models": ["Urus", "Huracan"]},
    {"name": "Porsche", "slug": "porsche", "is_premium": True, "models": ["Macan", "Cayenne", "911"]},
]

CATEGORIES_DATA = [
    {"name": "Freinage", "slug": "freinage", "description": "Plaquettes, disques, étriers..."},
    {"name": "Eclairage/Electricite", "slug": "eclairage-electricite", "description": "Phares, feux, ampoules, capteurs..."},
    {"name": "Suspension/Direction", "slug": "suspension-direction", "description": "Amortisseurs, rotules, biellettes..."},
    {"name": "Moteur/Alimentation", "slug": "moteur-alimentation", "description": "Filtres, pompes, injecteurs..."},
    {"name": "Carrosserie/Vitrage", "slug": "carrosserie-vitrage", "description": "Pare-chocs, rétroviseurs, pare-brise..."},
]


# ============================================================
# 3. PIÈCES (20 pièces réparties)
# ============================================================

PARTS_SPECS = [
    # ---------- 24h (4 pièces) ----------
    ("user.normandie", "Plaquettes de frein avant Renault Clio 4", "adaptable", "freinage", "renault", "Clio", 45.90, 6, "Rouen", "Normandie", "76000", "24h"),
    ("user.occitanie", "Phare avant gauche Peugeot 208", "occasion", "eclairage-electricite", "peugeot", "208", 120.00, 1, "Toulouse", "Occitanie", "31000", "24h"),
    ("user.idf", "Rétroviseur extérieur droit Audi A3", "origine", "carrosserie-vitrage", "audi", "A3", 185.50, 2, "Paris", "Île-de-France", "75001", "24h"),
    ("user.ara", "Amortisseur avant Citroën C4", "adaptable", "suspension-direction", "citroen", "C4", 89.90, 4, "Lyon", "Auvergne-Rhône-Alpes", "69001", "24h"),

    # ---------- Semaine dernière (6 pièces) ----------
    ("user.idf", "Disques de frein arrière Volkswagen Golf 7", "adaptable", "freinage", "volkswagen", "Golf", 78.50, 3, "Paris", "Île-de-France", "75002", "week"),
    ("user.idf", "Filtre à huile BMW Série 3", "adaptable", "moteur-alimentation", "bmw", "Serie 3", 14.90, 20, "Paris", "Île-de-France", "75003", "week"),
    ("user.ara", "Feu arrière gauche Renault Megane", "occasion", "eclairage-electricite", "renault", "Megane", 95.00, 1, "Lyon", "Auvergne-Rhône-Alpes", "69002", "week"),
    ("user.ara", "Pare-chocs avant Opel Corsa", "occasion", "carrosserie-vitrage", "opel", "Corsa", 145.00, 1, "Grenoble", "Auvergne-Rhône-Alpes", "38000", "week"),
    ("user.paca", "Rotule de direction Porsche Macan", "origine", "suspension-direction", "porsche", "Macan", 210.00, 2, "Marseille", "Provence-Alpes-Côte d'Azur", "13001", "week"),
    ("user.paca", "Injecteur Mercedes Classe C", "reconditionne", "moteur-alimentation", "mercedes", "Classe C", 175.00, 2, "Nice", "Provence-Alpes-Côte d'Azur", "06000", "week"),

    # ---------- Mois dernier (6 pièces) ----------
    ("user.idf", "Alternateur reconditionné Renault Clio", "reconditionne", "moteur-alimentation", "renault", "Clio", 155.00, 3, "Paris", "Île-de-France", "75004", "month"),
    ("user.idf", "Pare-brise avant Peugeot 308", "origine", "carrosserie-vitrage", "peugeot", "308", 290.00, 2, "Paris", "Île-de-France", "75005", "month"),
    ("user.idf", "Biellette de barre stabilisatrice Citroën C3", "adaptable", "suspension-direction", "citroen", "C3", 24.90, 10, "Paris", "Île-de-France", "75006", "month"),
    ("user.ara", "Étrier de frein avant droit Audi Q3", "origine", "freinage", "audi", "Q3", 245.00, 2, "Lyon", "Auvergne-Rhône-Alpes", "69003", "month"),
    ("user.ara", "Kit d'embrayage Mercedes Classe A", "adaptable", "moteur-alimentation", "mercedes", "Classe A", 320.00, 1, "Saint-Étienne", "Auvergne-Rhône-Alpes", "42000", "month"),
    ("user.bretagne", "Feu arrière droit Citroën Berlingo", "occasion", "eclairage-electricite", "citroen", "Berlingo", 65.00, 1, "Rennes", "Bretagne", "35000", "month"),

    # ---------- Ancien (> mois dernier, 4 pièces) ----------
    ("user.idf", "Plaquettes de frein arrière Porsche 911", "origine", "freinage", "porsche", "911", 190.00, 2, "Paris", "Île-de-France", "75007", "old"),
    ("user.idf", "Capot moteur Lamborghini Urus", "origine", "carrosserie-vitrage", "lamborghini", "Urus", 1500.00, 1, "Paris", "Île-de-France", "75008", "old"),
    ("user.ara", "Pompe à eau Volkswagen Tiguan", "adaptable", "moteur-alimentation", "volkswagen", "Tiguan", 88.00, 3, "Lyon", "Auvergne-Rhône-Alpes", "69004", "old"),
    ("user.bretagne", "Optique avant droit Renault Captur", "occasion", "eclairage-electricite", "renault", "Captur", 110.00, 1, "Brest", "Bretagne", "29200", "old"),
]


def _period_to_timestamp(period: str, now_utc: datetime, week_start, month_start) -> datetime:
    if period == "24h":
        return now_utc - timedelta(hours=2)
    if period == "week":
        return week_start + timedelta(days=2)
    if period == "month":
        return month_start + timedelta(days=5)
    return month_start - timedelta(days=45)


def seed_data():
    # ------------------------------------------------------------
    # Validation : les mots de passe dev doivent être dans .env.local
    # ------------------------------------------------------------
    if not settings.SEED_SUPERADMIN_PASSWORD:
        print("❌ SEED_SUPERADMIN_PASSWORD manquant dans .env.local")
        return
    if not settings.SEED_ADMIN_PASSWORD:
        print("❌ SEED_ADMIN_PASSWORD manquant dans .env.local")
        return
    if not settings.SEED_USER_PASSWORD:
        print("❌ SEED_USER_PASSWORD manquant dans .env.local")
        return

    db = SessionLocal()
    try:
        # Pré-calcul des bornes temporelles
        now_utc = datetime.now(timezone.utc).replace(tzinfo=None)
        week_start, _ = last_week_bounds()
        month_start, _ = last_month_bounds()

        # On charge les régions (déjà seedées par migration)
        regions_by_name = {r.name: r for r in db.query(Region).all()}
        if not regions_by_name:
            print("❌ Régions manquantes. Lance d'abord `alembic upgrade head`.")
            return

        # ============================================================
        # 1. UTILISATEURS
        # ============================================================
        print("→ Utilisateurs...")
        users_by_key: dict[str, User] = {}

        for spec in USERS_SPECS:
            existing = db.query(User).filter(User.email == spec["email"]).first()
            if existing:
                users_by_key[spec["email"].split("@")[0]] = existing
                continue

            region = regions_by_name.get(spec["region_name"])
            if not region:
                print(f"  ⚠️  Région introuvable : {spec['region_name']} (pour {spec['email']})")
                continue

            admin_region = (
                regions_by_name.get(spec["admin_region_name"])
                if spec["admin_region_name"]
                else None
            )

            created_at = _period_to_timestamp(
                spec["period"], now_utc, week_start, month_start
            )

            # Mot de passe dérivé du rôle
            password = _password_for_role(spec["role"])

            user = User(
                email=spec["email"],
                hashed_password=get_password_hash(password),
                full_name=spec["full_name"],
                role=spec["role"],
                is_active=True,
                region_id=region.id,
                admin_region_id=admin_region.id if admin_region else None,
                created_at=created_at,
            )
            db.add(user)
            db.flush()
            users_by_key[spec["email"].split("@")[0]] = user
            print(
                f"  ✓ {spec['email']} ({spec['role'].value}) - {spec['region_name']}"
            )

        db.commit()

        # ============================================================
        # 2. MARQUES + MODÈLES
        # ============================================================
        print("→ Marques & modèles...")
        models_by_key: dict[tuple[str, str], CarModel] = {}

        for b_data in BRANDS_DATA:
            brand = db.query(Brand).filter(Brand.slug == b_data["slug"]).first()
            if not brand:
                brand = Brand(
                    name=b_data["name"],
                    slug=b_data["slug"],
                    is_premium=b_data["is_premium"],
                )
                db.add(brand)
                db.flush()
                print(f"  ✓ Marque : {b_data['name']}")
            for m_name in b_data["models"]:
                m_slug = _slugify(m_name)
                existing_model = (
                    db.query(CarModel)
                    .filter(CarModel.brand_id == brand.id, CarModel.slug == m_slug)
                    .first()
                )
                if not existing_model:
                    existing_model = CarModel(
                        name=m_name, slug=m_slug, brand_id=brand.id
                    )
                    db.add(existing_model)
                    db.flush()
                models_by_key[(b_data["slug"], m_name)] = existing_model

        db.commit()

        # ============================================================
        # 3. CATÉGORIES
        # ============================================================
        print("→ Catégories...")
        categories_by_slug: dict[str, Category] = {}

        for c_data in CATEGORIES_DATA:
            cat = db.query(Category).filter(Category.slug == c_data["slug"]).first()
            if not cat:
                cat = Category(**c_data)
                db.add(cat)
                db.flush()
                print(f"  ✓ Catégorie : {c_data['name']}")
            categories_by_slug[c_data["slug"]] = cat

        db.commit()

        # ============================================================
        # 4. PIÈCES
        # ============================================================
        print("→ Pièces (20)...")
        created_parts = 0
        skipped_parts = 0

        for spec in PARTS_SPECS:
            (
                seller_key,
                title,
                condition,
                category_slug,
                brand_slug,
                model_name,
                price,
                stock,
                city,
                region_name,
                zip_code,
                period,
            ) = spec

            slug = _slugify(title)
            existing = db.query(Part).filter(Part.slug == slug).first()
            if existing:
                skipped_parts += 1
                continue

            seller = users_by_key.get(seller_key)
            if not seller:
                print(f"  ⚠️  Seller introuvable : {seller_key}")
                continue

            category = categories_by_slug.get(category_slug)
            if not category:
                print(f"  ⚠️  Catégorie introuvable : {category_slug}")
                continue

            model = models_by_key.get((brand_slug, model_name))
            if not model:
                print(f"  ⚠️  Modèle introuvable : {brand_slug}/{model_name}")
                continue

            created_at = _period_to_timestamp(
                period, now_utc, week_start, month_start
            )

            part = Part(
                title=title,
                slug=slug,
                description=f"{title}. Pièce en très bon état, prête à être installée.",
                price=Decimal(str(price)),
                condition=ConditionEnum(condition),
                stock=stock,
                is_active=True,
                zip_code=zip_code,
                city=city,
                region=region_name,
                category_id=category.id,
                car_model_id=model.id,
                seller_id=seller.id,
                created_at=created_at,
            )
            db.add(part)
            created_parts += 1

        db.commit()

        print(f"✅ Seed terminé : {created_parts} pièces créées, {skipped_parts} ignorées.")
        print()
        print("🔑 Mots de passe : lus depuis .env.local (SEED_*_PASSWORD)")
        print("📊 Régions couvertes : IDF, ARA, PACA")
        print("📊 Régions avec pièces sans admin : Bretagne, Normandie, Occitanie")

    except Exception as e:
        db.rollback()
        print(f"❌ Erreur : {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_data()