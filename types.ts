export enum UserRole {
  ADMIN = 'ADMIN',
  OPERATOR = 'OPERATOR',
  VIEWER = 'VIEWER'
}

export enum MovementType {
  IN = 'ENTRADA',
  OUT = 'SAIDA',
  ADJUSTMENT = 'AJUSTE'
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  logo_url?: string;
  primary_color: string;
  secondary_color: string;
  background_color: string;
  header_text?: string;
  footer_text?: string;
}

export interface User {
  id: string;
  tenant_id: string;
  name: string;
  email: string;
  role: UserRole;
  username?: string;
  password?: string;
}

export interface Product {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  category: string;
  description: string;
  supplier: string;
  cost_price: number;
  sell_price: number;
  min_stock: number;
  quantity: number;
  location: string;
  image_url?: string;
  expiration_date?: string;
  last_updated: string;
}

export interface Movement {
  id: string;
  tenant_id: string;
  product_id: string;
  product_name: string;
  type: MovementType;
  quantity: number;
  reason: string;
  date: string;
  user_id: string;
  user_name: string;
}

export interface InventoryStats {
  total_products: number;
  total_stock_value: number;
  low_stock_count: number;
  recent_movements: Movement[];
}
