import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, Order } from '../types';

interface StoreContextType {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
}

const initialProducts: Product[] = [
  { 
    id: '1', 
    name: 'Premium Leather Bag', 
    price: 129.99, 
    stock: 45, 
    category: 'Accessories', 
    description: 'High quality handcrafted leather bag.', 
    status: 'In Stock',
    history: [
      { id: 'h1', date: '2023-10-26', change: -1, reason: 'Order #ORD-7355' },
      { id: 'h2', date: '2023-10-24', change: -3, reason: 'Order #ORD-7352' },
      { id: 'h3', date: '2023-10-20', change: 50, reason: 'Restock Shipment' },
    ]
  },
  { 
    id: '2', 
    name: 'Wireless Headphones', 
    price: 199.99, 
    stock: 8, 
    category: 'Electronics', 
    description: 'Noise cancelling headphones.', 
    status: 'Low Stock',
    history: [
      { id: 'h1', date: '2023-10-25', change: -2, reason: 'Order #ORD-7350' },
      { id: 'h2', date: '2023-10-22', change: -5, reason: 'Order #ORD-7341' },
      { id: 'h3', date: '2023-10-15', change: 20, reason: 'Quarterly Restock' },
    ]
  },
  { 
    id: '3', 
    name: 'Running Shoes', 
    price: 89.99, 
    stock: 0, 
    category: 'Footwear', 
    description: 'Lightweight running shoes.', 
    status: 'Out of Stock',
    history: [
      { id: 'h1', date: '2023-10-24', change: -12, reason: 'Bulk Order #ORD-9921' },
      { id: 'h2', date: '2023-10-10', change: -5, reason: 'Order #ORD-7200' },
    ]
  },
];

const initialOrders: Order[] = [
  { id: '#ORD-7352', customer: 'Alex Thompson', date: 'Oct 24, 2023', total: 342.50, status: 'Pending', items: 3 },
  { id: '#ORD-7351', customer: 'Sarah Parker', date: 'Oct 24, 2023', total: 129.99, status: 'Shipped', items: 1 },
  { id: '#ORD-7350', customer: 'Michael Chen', date: 'Oct 23, 2023', total: 54.00, status: 'Delivered', items: 2 },
  { id: '#ORD-7349', customer: 'Jessica West', date: 'Oct 23, 2023', total: 825.00, status: 'Pending', items: 5 },
  { id: '#ORD-7348', customer: 'David Miller', date: 'Oct 22, 2023', total: 45.90, status: 'Cancelled', items: 1 },
];

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('nexus_products');
    return saved ? JSON.parse(saved) : initialProducts;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('nexus_orders');
    return saved ? JSON.parse(saved) : initialOrders;
  });

  useEffect(() => {
    localStorage.setItem('nexus_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('nexus_orders', JSON.stringify(orders));
  }, [orders]);

  return (
    <StoreContext.Provider value={{ products, setProducts, orders, setOrders }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
