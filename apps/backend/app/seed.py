from app.core.database import SessionLocal
from app.models import Brand, CarModel, Category, User, UserRole
from app.core.security import get_password_hash

def seed_data():
    db = SessionLocal()
    try:
        # ==========================================
        # 1. CRÉATION DES UTILISATEURS
        # ==========================================
        print("Vérification des utilisateurs...")
        
        # Super Admin
        if not db.query(User).filter(User.email == "superadmin@car-palace.fr").first():
            superadmin = User(
                email="superadmin@car-palace.fr",
                hashed_password=get_password_hash("V01tur3,7499!"),
                full_name="Super Admin",
                role=UserRole.SUPER_ADMIN,
                is_active=True
            )
            db.add(superadmin)
            print("Compte Super Admin créé (superadmin@car-palace.fr / V01tur3,7499!)")

        # Admin (pour tester les restrictions)
        if not db.query(User).filter(User.email == "admin@car-palace.fr").first():
            admin = User(
                email="admin@car-palace.fr",
                hashed_password=get_password_hash("4dm1n,P4ss,74!"),
                full_name="Admin Test",
                role=UserRole.ADMIN,
                is_active=True
            )
            db.add(admin)
            print("Compte Admin créé (admin@car-palace.fr / 4dm1n,P4ss,74!)")

        # User Standard (pour tester)
        if not db.query(User).filter(User.email == "user@car-palace.fr").first():
            user = User(
                email="user@car-palace.fr",
                hashed_password=get_password_hash("Us3r,P4ss,123!"),
                full_name="Utilisateur Test",
                role=UserRole.USER,
                is_active=True
            )
            db.add(user)
            print("Compte User créé (user@car-palace.fr / Us3r,P4ss,123!)")

        db.commit()

        # ==========================================
        # 2. CRÉATION DES MARQUES ET MODÈLES
        # ==========================================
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
                car_model = CarModel(name=m_name, slug=m_slug, brand_id=brand.id)
                db.add(car_model)
        db.commit()

        # ==========================================
        # 3. CRÉATION DES CATÉGORIES
        # ==========================================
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
        print("Base de données initialisée avec succès ! Tous les comptes et données de test sont prêts.")

    except Exception as e:
        db.rollback()
        print(f"Erreur lors de l'initialisation : {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()