export type ConditionEnum =
  | "origine"
  | "adaptable"
  | "occasion"
  | "reconditionne";

export interface Brand {
  id: number;
  name: string;
  slug: string;
  is_premium: boolean;
}

export interface CarModel {
  id: number;
  name: string;
  slug: string;
  brand_id: number;
  brand?: Brand;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
}

export interface Part {
  brand_name: string | undefined;
  id: number;
  title: string;
  slug: string;
  description: string;
  price: number;
  condition: ConditionEnum;
  zip_code?: string;
  city?: string;
  region?: string;
  stock: number;
  is_active: boolean;
  created_at: string;
  category: Category;
  car_model: CarModel;
}
