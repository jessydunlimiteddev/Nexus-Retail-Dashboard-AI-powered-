export type Page = 'dashboard' | 'inventory' | 'orders' | 'upgrade' | 'settings';

export interface StockHistoryItem {
  id: string;
  date: string;
  change: number;
  reason: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  description: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  history?: StockHistoryItem[];
}

export interface Order {
  id: string;
  customer: string;
  date: string;
  total: number;
  status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
  items: number;
}

export interface SalesData {
  name: string;
  sales: number;
  visitors: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
}