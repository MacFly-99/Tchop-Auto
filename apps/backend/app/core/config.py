from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List

class Settings(BaseSettings):
    PROJECT_NAME: str
    VERSION: str
    API_V1_STR: str
    
    # Base de données
    DATABASE_URL: str
    
    # Liste des origines autorisées pour le CORS
    BACKEND_CORS_ORIGINS: List[str] = []
    
    # Clé secrète (JWT, sessions...)
    SECRET_KEY: str

    model_config = SettingsConfigDict(
        env_file=".env", 
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore" # Ignore les variables du .env qui ne sont pas déclarées ici
    )

# On instancie les settings.
settings = Settings()  # pyright: ignore[reportCallIssue]