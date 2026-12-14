from .brands import router as brands_router
from .categories import router as categories_router
from .parts import router as parts_router
from .car_models import router as car_models_router
from .auth import router as auth_router
from .users import router as users_router

__all__ = [
    "brands_router", "categories_router", "parts_router", 
    "car_models_router", "auth_router", "users_router"
]