export type UserRole = "user" | "admin" | "super_admin";

export type ConditionEnum =
  | "origine"
  | "adaptable"
  | "occasion"
  | "reconditionne";

export interface User {
  id: number;
  email: string;
  full_name: string | null;
  address: string | null;
  postal_code: string | null;
  city: string | null;
  country: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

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

export interface PartImage {
  id: number;
  part_id: number;
  filename: string;
  url: string;
  is_primary: boolean;
  created_at: string;
}

export interface Part {
  id: number;
  title: string;
  slug: string;
  description: string;
  price: number;
  condition: ConditionEnum;
  zip_code: string;
  city: string;
  region: string;
  stock: number;
  is_active: boolean;
  created_at: string;
  category: Category;
  car_model: CarModel;
  images: PartImage[];
}

export interface SellerSummary {
  id: number;
  full_name: string | null;
  email: string;
  role: UserRole;
}

export interface PartAdmin extends Part {
  deleted_at: string | null;
  seller: SellerSummary | null;
}

export interface CartItem {
  id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  part: Part;
}

export interface CartResponse {
  items: CartItem[];
  total_items: number;
  total_amount: number;
}
