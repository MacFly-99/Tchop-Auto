export type UserRole = "user" | "admin" | "super_admin";

export type ConditionEnum =
  | "origine"
  | "adaptable"
  | "occasion"
  | "reconditionne";

export interface Region {
  id: number;
  name: string;
  slug: string;
  code: string;
}

export interface User {
  id: number;
  email: string;
  full_name: string | null;
  address: string | null;
  postal_code: string | null;
  city: string | null;
  country: string | null;
  region?: Region | null;
  admin_region?: Region | null;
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
  seller_id: number | null;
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

// ============================================================
// Stats
// ============================================================

export interface PeriodStats {
  start: string;
  end: string;
  new_users: number;
  new_parts: number;
  transactions_count: number | null;
}

export interface ConditionBreakdownItem {
  condition: string;
  count: number;
}

export interface CategoryBreakdownItem {
  category_id: number;
  category_name: string;
  count: number;
}

export interface RegionCountItem {
  region_name: string;
  count: number;
}

export interface CoverageAdminBrief {
  id: number;
  full_name: string | null;
  email: string;
}

export interface RegionCoverageItem {
  region_id: number;
  region_name: string;
  admin: CoverageAdminBrief | null;
  parts_count: number;
}

export interface StatsSectorResponse {
  region: Region;
  total_users: number;
  total_parts: number;
  transactions_count: number | null;
  last_24h: PeriodStats;
  last_week: PeriodStats;
  last_month: PeriodStats;
  by_condition: ConditionBreakdownItem[];
  by_category: CategoryBreakdownItem[];
}

export interface StatsGlobalResponse {
  total_users: number;
  total_parts: number;
  transactions_count: number | null;
  last_24h: PeriodStats;
  last_week: PeriodStats;
  last_month: PeriodStats;
  by_condition: ConditionBreakdownItem[];
  by_category: CategoryBreakdownItem[];
  top_regions: RegionCountItem[];
  region_coverage: RegionCoverageItem[];
}

// ============================================================
// Dashboard
// ============================================================

export interface DashboardPartSummary {
  id: number;
  title: string;
  slug: string;
  price: number;
  is_active: boolean;
  created_at: string;
  primary_image_url: string | null;
}

export interface DashboardResponse {
  user_id: number;
  full_name: string | null;
  email: string;
  role: UserRole;
  region: Region | null;
  member_since: string;
  total_parts: number;
  active_parts: number;
  cart_items_count: number;
  cart_total_amount: number;
  stock_value: number;
  recent_parts: DashboardPartSummary[];
}

// ============================================================
// Messagerie
// ============================================================

export interface ConversationParticipant {
  id: number;
  full_name: string | null;
  email: string;
  region: Region | null;
}

export interface ConversationPartSummary {
  id: number;
  title: string;
  slug: string;
  price: number;
  is_active: boolean;
  primary_image_url: string | null;
}

export interface ConversationLastMessage {
  content: string;
  created_at: string;
  is_mine: boolean;
}

export interface ConversationListItem {
  id: number;
  other_user: ConversationParticipant;
  part: ConversationPartSummary | null;
  last_message: ConversationLastMessage | null;
  unread_count: number;
  last_message_at: string;
}

export interface ConversationListResponse {
  conversations: ConversationListItem[];
  total_unread: number;
}

export interface Message {
  id: number;
  conversation_id: number;
  sender_id: number;
  content: string;
  read_at: string | null;
  created_at: string;
  is_mine: boolean;
}

export interface ConversationDetail {
  id: number;
  other_user: ConversationParticipant;
  part: ConversationPartSummary | null;
  messages: Message[];
  has_more: boolean;
}
