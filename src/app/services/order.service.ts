// src/app/services/order.service.ts
import { Injectable, signal, computed } from '@angular/core';
import { Order, OrderItem, OrderStatus, CustomerInfo } from '../models/order.model';
import { Hamburger } from '../models/hamburger.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  // Signals privati
  public _currentOrderItems = signal<OrderItem[]>([]);
  public _customerInfo = signal<CustomerInfo | null>(null);
  public _orders = signal<Order[]>([]);

  // Signals readonly
  currentOrderItems = this._currentOrderItems.asReadonly();
  customerInfo = this._customerInfo.asReadonly();
  orders = this._orders.asReadonly();

  // Computed signals
  totalOrderPrice = computed(() => {
    return this._currentOrderItems().reduce(
      (total, item) => total + (item.hamburger.totalPrice * item.quantity), 0
    );
  });

  totalOrderItems = computed(() => {
    return this._currentOrderItems().reduce(
      (total, item) => total + item.quantity, 0
    );
  });

  canPlaceOrder = computed(() => {
    return this._currentOrderItems().length > 0 && this._customerInfo() !== null;
  });

  // Metodi per gestire l'ordine corrente
  addHamburgerToOrder(hamburger: Hamburger, quantity: number = 1): void {
    this._currentOrderItems.update(items => {
      const existingIndex = items.findIndex(item => 
        this.hamburgerEquals(item.hamburger, hamburger)
      );

      if (existingIndex >= 0) {
        const updated = [...items];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity
        };
        return updated;
      } else {
        return [...items, { hamburger, quantity, notes: '' }];
      }
    });
  }

  removeHamburgerFromOrder(index: number): void {
    this._currentOrderItems.update(items => {
      const updated = [...items];
      updated.splice(index, 1);
      return updated;
    });
  }

  updateOrderItemQuantity(index: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeHamburgerFromOrder(index);
      return;
    }

    this._currentOrderItems.update(items => {
      const updated = [...items];
      if (updated[index]) {
        updated[index] = { ...updated[index], quantity };
      }
      return updated;
    });
  }

  updateOrderItemNotes(index: number, notes: string): void {
    this._currentOrderItems.update(items => {
      const updated = [...items];
      if (updated[index]) {
        updated[index] = { ...updated[index], notes };
      }
      return updated;
    });
  }

  clearOrder(): void {
    this._currentOrderItems.set([]);
  }

  // Gestione informazioni cliente
  setCustomerInfo(info: CustomerInfo): void {
    this._customerInfo.set(info);
  }

  clearCustomerInfo(): void {
    this._customerInfo.set(null);
  }

  // Gestione ordini
  placeOrder(): string | null {
    const items = this._currentOrderItems();
    const customer = this._customerInfo();

    if (items.length === 0 || !customer) {
      return null;
    }

    const orderId = this.generateOrderId();
    const order: Order = {
      id: orderId,
      hamburgers: [...items],
      customerInfo: { ...customer },
      totalPrice: this.totalOrderPrice(),
      status: OrderStatus.PENDING,
      createdAt: new Date(),
      estimatedDelivery: this.calculateEstimatedDelivery()
    };

    this._orders.update(orders => [...orders, order]);
    
    // Svuota l'ordine corrente dopo averlo piazzato
    this.clearOrder();

    // Simula la conferma dell'ordine dopo 2 secondi
    setTimeout(() => {
      this.updateOrderStatus(orderId, OrderStatus.CONFIRMED);
    }, 2000);

    return orderId;
  }

  updateOrderStatus(orderId: string, status: OrderStatus): void {
    this._orders.update(orders => 
      orders.map(order => 
        order.id === orderId ? { ...order, status } : order
      )
    );
  }

  getOrderById(orderId: string): Order | undefined {
    return this._orders().find(order => order.id === orderId);
  }

  cancelOrder(orderId: string): boolean {
    const order = this.getOrderById(orderId);
    if (!order) return false;

    if (order.status === OrderStatus.PENDING || order.status === OrderStatus.CONFIRMED) {
      this.updateOrderStatus(orderId, OrderStatus.CANCELLED);
      return true;
    }

    return false;
  }

  // Metodi di utilità
  private hamburgerEquals(h1: Hamburger, h2: Hamburger): boolean {
    if (h1.name !== h2.name) return false;
    if (h1.ingredients.length !== h2.ingredients.length) return false;

    // Ordina gli ingredienti per confronto
    const ingredients1 = [...h1.ingredients].sort((a, b) => 
      a.ingredient.id.localeCompare(b.ingredient.id)
    );
    const ingredients2 = [...h2.ingredients].sort((a, b) => 
      a.ingredient.id.localeCompare(b.ingredient.id)
    );

    return ingredients1.every((ing1, index) => {
      const ing2 = ingredients2[index];
      return ing1.ingredient.id === ing2.ingredient.id && 
             ing1.quantity === ing2.quantity;
    });
  }

  private generateOrderId(): string {
    return `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private calculateEstimatedDelivery(): Date {
    const now = new Date();
    const estimatedMinutes = 15 + (this.totalOrderItems() * 5); // 15 min base + 5 min per item
    return new Date(now.getTime() + estimatedMinutes * 60000);
  }

  // Metodi per persistenza locale (simulazione)
  saveOrdersToLocalStorage(): void {
    try {
      localStorage.setItem('hamburger_orders', JSON.stringify(this._orders()));
    } catch (error) {
      console.error('Errore nel salvataggio ordini:', error);
    }
  }

  loadOrdersFromLocalStorage(): void {
    try {
      const stored = localStorage.getItem('hamburger_orders');
      if (stored) {
        const orders = JSON.parse(stored);
        this._orders.set(orders);
      }
    } catch (error) {
      console.error('Errore nel caricamento ordini:', error);
    }
  }

  getOrderStatusText(status: OrderStatus): string {
    const statusTexts = {
      [OrderStatus.PENDING]: 'In attesa',
      [OrderStatus.CONFIRMED]: 'Confermato',
      [OrderStatus.PREPARING]: 'In preparazione',
      [OrderStatus.READY]: 'Pronto',
      [OrderStatus.DELIVERED]: 'Consegnato',
      [OrderStatus.CANCELLED]: 'Annullato'
    };
    return statusTexts[status];
  }

  getOrderStatusColor(status: OrderStatus): string {
    const statusColors = {
      [OrderStatus.PENDING]: '#ffc107',
      [OrderStatus.CONFIRMED]: '#17a2b8',
      [OrderStatus.PREPARING]: '#fd7e14',
      [OrderStatus.READY]: '#28a745',
      [OrderStatus.DELIVERED]: '#6f42c1',
      [OrderStatus.CANCELLED]: '#dc3545'
    };
    return statusColors[status];
  }
}