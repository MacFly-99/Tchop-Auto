from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from app.core.config import settings

# On récupère l'URL depuis les variables d'environnement
SQLALCHEMY_DATABASE_URL = settings.DATABASE_URL

# Préparation des arguments de connexion (spécifique à SQLite)
# Si on passe sur PostgreSQL, connect_args sera vide {}
connect_args = {"check_same_thread": False} if SQLALCHEMY_DATABASE_URL.startswith("sqlite") else {}

# Création du moteur de base de données
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, 
    connect_args=connect_args
)

# SessionLocal sera utilisé pour créer des sessions de BDD
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base sera hérité par tous nos modèles
Base = declarative_base()

# Dépendance FastAPI pour obtenir une session de BDD par requête
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()