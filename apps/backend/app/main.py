from fastapi import FastAPI, Response, status
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api import brands_router, categories_router, parts_router, car_models_router, auth_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    description="API de la plateforme e-commerce Car Palace",
)

# Configuration CORS stricte
if settings.BACKEND_CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[str(origin) for origin in settings.BACKEND_CORS_ORIGINS],
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "Accept", "Origin", "X-Requested-With"],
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

@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    return Response(status_code=status.HTTP_204_NO_CONTENT)

# --- INCLUSION DES ROUTES API ---
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(brands_router, prefix=settings.API_V1_STR)
app.include_router(categories_router, prefix=settings.API_V1_STR)
app.include_router(parts_router, prefix=settings.API_V1_STR)
app.include_router(car_models_router, prefix=settings.API_V1_STR)