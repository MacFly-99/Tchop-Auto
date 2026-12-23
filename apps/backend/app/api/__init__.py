from .admin import router as admin_router
from .auth import router as auth_router
from .brands import router as brands_router
from .car_models import router as car_models_router
from .cart import router as cart_router
from .categories import router as categories_router
from .conversations import router as conversations_router
from .dashboard import router as dashboard_router
from .parts import router as parts_router
from .regions import router as regions_router
from .stats import router as stats_router
from .users import router as users_router

__all__ = [
    "admin_router",
    "auth_router",
    "brands_router",
    "car_models_router",
    "cart_router",
    "categories_router",
    "conversations_router",
    "dashboard_router",
    "parts_router",
    "regions_router",
    "stats_router",
    "users_router",
]