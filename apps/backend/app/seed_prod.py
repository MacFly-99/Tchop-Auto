"""
Seed de production pour Tchop Auto.

Crée uniquement :
- Le compte Super Admin
- Les 10 marques avec leurs modèles
- Les 5 catégories de pièces

⚠️  SÉCURITÉ :
Le mot de passe du Super Admin doit être fourni via la variable
d'environnement SUPERADMIN_PASSWORD. Si elle est absente, un mot de
passe fort est généré aléatoirement et affiché UNE SEULE FOIS dans la
console. Notez-le dans votre gestionnaire de mots de passe.

Exemples d'utilisation :

    # Avec un mot de passe fourni en env
    $env:SUPERADMIN_PASSWORD = "UnMotDePasseTresLongEtUnique!"
    uv run python -m app.seed_prod

    # Sans env → mot de passe aléatoire généré et affiché
    uv run python -m app.seed_prod
"""
import os
import secrets
import string

from app.core.database import SessionLocal
from app.core.security import get_password_hash
from app.models import Brand, CarModel, Category, User, UserRole


def _generate_strong_password(length: int = 24) -> str:
    """Génère un mot de passe fort (lettres + chiffres + symboles)."""
    alphabet = string.ascii_letters + string.digits + "!@#$%^&*-_=+?"
    return "".join(secrets.choice(alphabet) for _ in range(length))


def seed_prod_data():
    db = SessionLocal()
    try:
        print("Démarrage du seed de production...")

        # ============================================================
        # 1. SUPER ADMIN
        # ============================================================
        superadmin_email = os.getenv(
            "SUPERADMIN_EMAIL", "superadmin@tchop-auto.fr"
        )
        superadmin_password = os.getenv("SUPERADMIN_PASSWORD")

        if not db.query(User).filter(User.email == superadmin_email).first():
            if not superadmin_password:
                superadmin_password = _generate_strong_password()
                print()
                print("=" * 60)
                print("⚠️  SUPERADMIN_PASSWORD non fourni en env.")
                print("    Mot de passe généré automatiquement :")
                print("")
                print(f"    >>> {superadmin_password} <<<")
                print("")
                print("    NOTEZ-LE MAINTENANT.")
                print("    Il ne sera PLUS JAMAIS affiché.")
                print("=" * 60)
                print()

            superadmin = User(
                email=superadmin_email,
                hashed_password=get_password_hash(superadmin_password),
                full_name="Super Admin",
                role=UserRole.SUPER_ADMIN,
                is_active=True,
            )
            db.add(superadmin)
            db.commit()
            print(f"✓ Compte Super Admin créé ({superadmin_email})")
        else:
            print(f"ℹ️  Super Admin déjà existant ({superadmin_email}), skip.")

        # ============================================================
        # 2. MARQUES ET MODÈLES
        # ============================================================
        if db.query(Brand).first():
            print("Les marques et catégories existent déjà. Fin du seed.")
            return

        print("Insertion des marques et modèles...")
        brands_data = [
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

        for b_data in brands_data:
            models_names = b_data.pop("models")
            brand = Brand(**b_data)
            db.add(brand)
            db.commit()
            db.refresh(brand)

            for m_name in models_names:
                m_slug = m_name.lower().replace(" ", "-")
                db.add(CarModel(name=m_name, slug=m_slug, brand_id=brand.id))
        db.commit()

        # ============================================================
        # 3. CATÉGORIES
        # ============================================================
        print("Insertion des catégories...")
        categories_data = [
            {"name": "Freinage", "slug": "freinage", "description": "Plaquettes, disques, étriers..."},
            {"name": "Eclairage/Electricite", "slug": "eclairage-electricite", "description": "Phares, feux, ampoules, capteurs..."},
            {"name": "Suspension/Direction", "slug": "suspension-direction", "description": "Amortisseurs, rotules, biellettes..."},
            {"name": "Moteur/Alimentation", "slug": "moteur-alimentation", "description": "Filtres, pompes, injecteurs..."},
            {"name": "Carrosserie/Vitrage", "slug": "carrosserie-vitrage", "description": "Pare-chocs, rétroviseurs, pare-brise..."},
        ]
        for c_data in categories_data:
            db.add(Category(**c_data))
        db.commit()

        print("✓ Base de données de production initialisée avec succès !")

    except Exception as e:
        db.rollback()
        print(f"❌ Erreur lors de l'initialisation : {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_prod_data()