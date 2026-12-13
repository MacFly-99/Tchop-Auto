from pydantic import BaseModel
from app.schemas.brand import BrandResponse

class CarModelBase(BaseModel):
    name: str
    slug: str

class CarModelResponse(CarModelBase):
    id: int
    brand_id: int
    model_config = {"from_attributes": True}

# Ce schéma sera utilisé quand on a besoin de la marque à l'intérieur du modèle
class CarModelWithBrandResponse(CarModelResponse):
    brand: BrandResponse