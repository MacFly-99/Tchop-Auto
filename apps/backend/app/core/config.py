from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List, Optional


class Settings(BaseSettings):
    PROJECT_NAME: str
    VERSION: str
    API_V1_STR: str
    DATABASE_URL: str
    BACKEND_CORS_ORIGINS: List[str] = []
    SECRET_KEY: str

    ALGORITHM: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int

    # --- Uploads ---
    UPLOAD_DIR: str = "./uploads"
    MAX_IMAGE_SIZE_BYTES: int = 5 * 1024 * 1024
    MAX_IMAGES_PER_PART: int = 5

    # --- Logs ---
    LOG_DIR: str = "./logs"

    # --- Purge ---
    PURGE_RETENTION_DAYS: int = 30

    # --- Seed dev ---
    SEED_SUPERADMIN_EMAIL: str = "superadmin@tchop-auto.fr"
    SEED_SUPERADMIN_PASSWORD: Optional[str] = None
    SEED_ADMIN_PASSWORD: Optional[str] = None
    SEED_USER_PASSWORD: Optional[str] = None

    # --- Seed prod ---
    SUPERADMIN_EMAIL: str = "superadmin@tchop-auto.fr"
    SUPERADMIN_PASSWORD: Optional[str] = None

    model_config = SettingsConfigDict(
        env_file=(".env", ".env.local"),
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


settings = Settings()  # pyright: ignore[reportCallIssue]