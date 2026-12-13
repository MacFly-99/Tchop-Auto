from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List

class Settings(BaseSettings):
    PROJECT_NAME: str
    VERSION: str
    API_V1_STR: str
    
    # Liste des origines autorisées pour le CORS (Frontend)
    BACKEND_CORS_ORIGINS: List[str] = []
    
    # Clé secrète
    SECRET_KEY: str

    # Configuration pour lire le fichier .env
    model_config = SettingsConfigDict(
        env_file=".env", 
        env_file_encoding="utf-8",
        case_sensitive=True
    )

# On instancie les settings pour pouvoir les importer ailleurs
settings = Settings()  # pyright: ignore[reportCallIssue]