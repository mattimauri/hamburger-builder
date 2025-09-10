import { Hamburger } from './hamburger.model';

export interface Order {
  id: string;
  hamburgers: OrderItem[];
  customerInfo: CustomerInfo;
  totalPrice: number;
  status: OrderStatus;
  createdAt: Date;
  estimatedDelivery?: Date;
}

export interface OrderItem {
  hamburger: Hamburger;
  quantity: number;
  notes?: string;
}

export interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
  address?: string;
}

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PREPARING = 'preparing',
  READY = 'ready',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled'
}