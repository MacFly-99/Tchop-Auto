from app.core.database import SessionLocal
from app.models import Brand, CarModel, Category

def seed_data():
    db = SessionLocal()
    try:
        if db.query(Brand).first():
            print("Les données existent déjà. Seeding annulé.")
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
        print("Base de données peuplée avec succès !")
    except Exception as e:
        db.rollback()
        print(f"Erreur : {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()