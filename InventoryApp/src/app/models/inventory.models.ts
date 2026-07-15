export interface Role {
  id: number;
  name: string;
}

export interface User {
  id: number;
  username: string;
  roleId: number;
  roleName: string;
}

export interface UserLoginResponse {
  token: string;
  user: User;
}

export interface Product {
  id: number;
  productCode: string;
  productName: string;
  unit: string;
  category: string;
  mrp: number;
  productImage: string;
}

export interface StockTransaction {
  id?: number;
  productId: number;
  quantity: number;
  type: 'IN' | 'OUT';
  transactionDate?: string;
  remarks?: string;
}

export interface TransactionHistory {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  type: 'IN' | 'OUT';
  transactionDate: string;
  remarks: string;
}

export interface StockReportItem {
  productId: number;
  productCode: string;
  productName: string;
  unit: string;
  category: string;
  mrp: number;
  productImage: string;
  totalIn: number;
  totalOut: number;
  netStock: number;
}
