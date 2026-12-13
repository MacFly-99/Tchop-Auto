from fastapi import FastAPI, Response, status
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings

# Initialisation de l'application FastAPI
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    description="API de la plateforme e-commerce Car Palace",
)

# --- SÉCURITÉ : CONFIGURATION DU CORS STRICT ---
if settings.BACKEND_CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[str(origin) for origin in settings.BACKEND_CORS_ORIGINS],
        allow_credentials=True,
        # On limite aux méthodes HTTP réellement utilisées par notre API REST
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        # On limite aux headers indispensables pour l'authentification et le format JSON
        allow_headers=[
            "Authorization",
            "Content-Type",
            "Accept",
            "Origin",
            "X-Requested-With",
        ],
    )

# --- ROUTES DE BASE ---

@app.get("/")
def root():
    return {
        "message": f"Bienvenue sur l'API {settings.PROJECT_NAME}",
        "status": "En ligne",
        "documentation": "Rendez-vous sur /docs pour voir la documentation interactive"
    }

@app.get("/health")
def health_check():
    return {"status": "ok"}

# Route pour éviter l'erreur 404 du navigateur sur le favicon
@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    return Response(status_code=status.HTTP_204_NO_CONTENT)