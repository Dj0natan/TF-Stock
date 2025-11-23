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

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  username?: string;
  password?: string;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  description: string;
  supplier: string;
  costPrice: number;
  sellPrice: number;
  minStock: number;
  quantity: number;
  location: string;
  imageUrl?: string;
  expirationDate?: string;
  lastUpdated: string;
}

export interface Movement {
  id: string;
  productId: string;
  productName: string; // Cached for display convenience
  type: MovementType;
  quantity: number;
  reason: string;
  date: string;
  userId: string;
  userName: string;
}

export interface InventoryStats {
  totalProducts: number;
  totalStockValue: number;
  lowStockCount: number;
  recentMovements: Movement[];
}