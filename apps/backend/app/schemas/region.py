from pydantic import BaseModel


class RegionBase(BaseModel):
    name: str
    slug: str
    code: str


class RegionResponse(RegionBase):
    id: int
    model_config = {"from_attributes": True}