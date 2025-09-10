// src/app/components/checkout/checkout.component.ts
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { OrderService } from '../../services/order.service';
import { CustomerInfo } from '../../models/order.model';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="checkout-container" *ngIf="orderService.currentOrderItems().length > 0">
      <div class="checkout-header">
        <h2>🛒 Checkout</h2>
        <p>Completa il tuo ordine</p>
      </div>

      <div class="checkout-content">
        <!-- Riepilogo ordine -->
        <div class="order-summary-section">
          <h3>📋 Il tuo ordine</h3>
          <div class="order-items">
            <div 
              *ngFor="let item of orderService.currentOrderItems(); let i = index" 
              class="order-item">
              <div class="item-info">
                <h4>{{ item.hamburger.name }}</h4>
                <div class="item-details">
                  <span class="quantity">x{{ item.quantity }}</span>
                  <span class="price">€{{ (item.hamburger.totalPrice * item.quantity).toFixed(2) }}</span>
                </div>
                <div class="ingredients-preview">
                  {{ getIngredientsText(item.hamburger) }}
                </div>
                <div class="item-notes" *ngIf="item.notes">
                  <strong>Note:</strong> {{ item.notes }}
                </div>
              </div>
              <div class="item-actions">
                <button 
                  class="quantity-btn"
                  (click)="decreaseQuantity(i)">−</button>
                <span class="current-quantity">{{ item.quantity }}</span>
                <button 
                  class="quantity-btn"
                  (click)="increaseQuantity(i)">+</button>
                <button 
                  class="remove-btn"
                  (click)="removeItem(i)">🗑️</button>
              </div>
            </div>
          </div>
          
          <div class="order-total">
            <div class="total-line">
              <span>Totale articoli:</span>
              <span>{{ orderService.totalOrderItems() }}</span>
            </div>
            <div class="total-line final-total">
              <span>Totale ordine:</span>
              <span class="total-price">€{{ orderService.totalOrderPrice().toFixed(2) }}</span>
            </div>
          </div>
        </div>

        <!-- Form dati cliente -->
        <div class="customer-form-section">
          <h3>👤 I tuoi dati</h3>
          <form [formGroup]="customerForm" (ngSubmit)="onSubmit()">
            <div class="form-row">
              <div class="form-group">
                <label for="name">Nome completo *</label>
                <input 
                  id="name"
                  type="text" 
                  formControlName="name"
                  placeholder="Es. Mario Rossi"
                  [class.error]="customerForm.get('name')?.invalid && customerForm.get('name')?.touched">
                <div class="error-message" *ngIf="customerForm.get('name')?.invalid && customerForm.get('name')?.touched">
                  Il nome è obbligatorio
                </div>
              </div>

              <div class="form-group">
                <label for="email">Email *</label>
                <input 
                  id="email"
                  type="email" 
                  formControlName="email"
                  placeholder="mario.rossi@email.com"
                  [class.error]="customerForm.get('email')?.invalid && customerForm.get('email')?.touched">
                <div class="error-message" *ngIf="customerForm.get('email')?.invalid && customerForm.get('email')?.touched">
                  <span *ngIf="customerForm.get('email')?.errors?.['required']">L'email è obbligatoria</span>
                  <span *ngIf="customerForm.get('email')?.errors?.['email']">Email non valida</span>
                </div>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="phone">Telefono *</label>
                <input 
                  id="phone"
                  type="tel" 
                  formControlName="phone"
                  placeholder="Es. +39 123 456 7890"
                  [class.error]="customerForm.get('phone')?.invalid && customerForm.get('phone')?.touched">
                <div class="error-message" *ngIf="customerForm.get('phone')?.invalid && customerForm.get('phone')?.touched">
                  Il telefono è obbligatorio
                </div>
              </div>

              <div class="form-group">
                <label for="address">Indirizzo (opzionale)</label>
                <input 
                  id="address"
                  type="text" 
                  formControlName="address"
                  placeholder="Via Roma 123, Milano">
              </div>
            </div>

            <div class="form-actions">
              <button 
                type="button" 
                class="btn btn-secondary"
                (click)="clearOrder()">
                Svuota Carrello
              </button>
              <button 
                type="submit" 
                class="btn btn-primary"
                [disabled]="customerForm.invalid || isProcessing()">
                <span *ngIf="!isProcessing()">🚀 Conferma Ordine</span>
                <span *ngIf="isProcessing()">⏳ Elaborazione...</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Modal conferma ordine -->
      <div class="modal-overlay" *ngIf="showOrderConfirmation()" (click)="closeConfirmation()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="success-icon">✅</div>
          <h2>Ordine Confermato!</h2>
          <p>Il tuo ordine <strong>{{ confirmedOrderId() }}</strong> è stato ricevuto.</p>
          <p>Tempo stimato di consegna: <strong>{{ estimatedDelivery() }}</strong></p>
          <div class="modal-actions">
            <button class="btn btn-primary" (click)="closeConfirmation()">
              Perfetto!
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Carrello vuoto -->
    <div class="empty-cart" *ngIf="orderService.currentOrderItems().length === 0">
      <div class="empty-icon">🛒</div>
      <h2>Il carrello è vuoto</h2>
      <p>Aggiungi alcuni hamburger per continuare con l'ordine!</p>
    </div>
  `,
  styles: [`
    .checkout-container {
      max-width: 1000px;
      margin: 0 auto;
      padding: 20px;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    .checkout-header {
      text-align: center;
      margin-bottom: 30px;
    }

    .checkout-header h2 {
      color: #333;
      font-size: 2rem;
      margin-bottom: 10px;
    }

    .checkout-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
    }

    @media (max-width: 768px) {
      .checkout-content {
        grid-template-columns: 1fr;
      }
    }

    .order-summary-section,
    .customer-form-section {
      background: white;
      padding: 25px;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }

    .order-summary-section h3,
    .customer-form-section h3 {
      color: #333;
      margin-bottom: 20px;
      font-size: 1.3rem;
      border-bottom: 2px solid #f0f0f0;
      padding-bottom: 10px;
    }

    .order-item {
      display: flex;
      justify-content: space-between;
      align-items: start;
      padding: 15px;
      margin-bottom: 15px;
      background: #f8f9fa;
      border-radius: 8px;
      border-left: 4px solid #d4af37;
    }

    .item-info {
      flex: 1;
    }

    .item-info h4 {
      color: #333;
      margin-bottom: 8px;
      font-size: 1.1rem;
    }

    .item-details {
      display: flex;
      gap: 15px;
      margin-bottom: 8px;
    }

    .quantity {
      background: #e9ecef;
      color: #495057;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 0.9rem;
      font-weight: 600;
    }

    .price {
      color: #28a745;
      font-weight: 600;
      font-size: 1.1rem;
    }

    .ingredients-preview {
      font-size: 0.9rem;
      color: #666;
      line-height: 1.4;
    }

    .item-notes {
      margin-top: 8px;
      font-size: 0.9rem;
      color: #6c757d;
      font-style: italic;
    }

    .item-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .quantity-btn {
      width: 32px;
      height: 32px;
      border: none;
      border-radius: 6px;
      background: #007bff;
      color: white;
      cursor: pointer;
      font-weight: bold;
      transition: all 0.2s;
    }

    .quantity-btn:hover {
      background: #0056b3;
      transform: scale(1.1);
    }

    .current-quantity {
      min-width: 30px;
      text-align: center;
      font-weight: bold;
      font-size: 1.1rem;
    }

    .remove-btn {
      background: none;
      border: none;
      cursor: pointer;
      font-size: 1.2rem;
      padding: 4px;
      border-radius: 4px;
      transition: background 0.2s;
    }

    .remove-btn:hover {
      background: #ffebee;
    }

    .order-total {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 2px solid #dee2e6;
    }

    .total-line {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
      font-size: 1rem;
    }

    .final-total {
      font-size: 1.2rem;
      font-weight: bold;
      color: #333;
      padding-top: 10px;
      border-top: 1px solid #dee2e6;
    }

    .total-price {
      color: #28a745;
    }

    .form-row {
      display: flex;
      gap: 20px;
      margin-bottom: 20px;
    }

    @media (max-width: 600px) {
      .form-row {
        flex-direction: column;
        gap: 0;
      }
    }

    .form-group {
      flex: 1;
      margin-bottom: 20px;
    }

    .form-group label {
      display: block;
      margin-bottom: 8px;
      font-weight: 600;
      color: #333;
    }

    .form-group input {
      width: 100%;
      padding: 12px;
      border: 2px solid #e9ecef;
      border-radius: 6px;
      font-size: 16px;
      transition: border-color 0.3s;
    }

    .form-group input:focus {
      outline: none;
      border-color: #007bff;
    }

    .form-group input.error {
      border-color: #dc3545;
    }

    .error-message {
      color: #dc3545;
      font-size: 0.875rem;
      margin-top: 5px;
    }

    .form-actions {
      display: flex;
      gap: 15px;
      justify-content: flex-end;
      margin-top: 30px;
    }

    @media (max-width: 600px) {
      .form-actions {
        flex-direction: column;
      }
    }

    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 6px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      min-width: 150px;
    }

    .btn-primary {
      background: #28a745;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #218838;
      transform: translateY(-2px);
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .btn-secondary:hover {
      background: #545b62;
    }

    .btn:disabled {
      background: #ccc;
      cursor: not-allowed;
      transform: none;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      padding: 40px;
      border-radius: 12px;
      text-align: center;
      max-width: 400px;
      margin: 20px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
    }

    .success-icon {
      font-size: 4rem;
      margin-bottom: 20px;
    }

    .modal-content h2 {
      color: #333;
      margin-bottom: 15px;
    }

    .modal-content p {
      color: #666;
      margin-bottom: 15px;
      line-height: 1.6;
    }

    .modal-actions {
      margin-top: 25px;
    }

    .empty-cart {
      text-align: center;
      padding: 60px 20px;
      color: #666;
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: 20px;
      opacity: 0.5;
    }

    .empty-cart h2 {
      margin-bottom: 15px;
      color: #999;
    }
  `]
})
export class CheckoutComponent {
  public orderService = inject(OrderService);
  public fb = inject(FormBuilder);

  // Signals
  isProcessing = signal(false);
  showOrderConfirmation = signal(false);
  confirmedOrderId = signal('');
  estimatedDelivery = signal('');

  // Form reattivo
  customerForm: FormGroup;

  constructor() {
    this.customerForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.minLength(10)]],
      address: ['']
    });

    // Carica dati salvati se esistenti
    this.loadSavedCustomerInfo();
  }

  getIngredientsText(hamburger: any): string {
    return hamburger.ingredients
      .map((item: any) => `${item.ingredient.name}${item.quantity > 1 ? ` x${item.quantity}` : ''}`)
      .join(', ');
  }

  increaseQuantity(index: number): void {
    const currentQuantity = this.orderService.currentOrderItems()[index].quantity;
    this.orderService.updateOrderItemQuantity(index, currentQuantity + 1);
  }

  decreaseQuantity(index: number): void {
    const currentQuantity = this.orderService.currentOrderItems()[index].quantity;
    if (currentQuantity > 1) {
      this.orderService.updateOrderItemQuantity(index, currentQuantity - 1);
    }
  }

  removeItem(index: number): void {
    this.orderService.removeHamburgerFromOrder(index);
  }

  clearOrder(): void {
    this.orderService.clearOrder();
  }

  onSubmit(): void {
    if (this.customerForm.valid && !this.isProcessing()) {
      this.isProcessing.set(true);

      const customerInfo: CustomerInfo = {
        name: this.customerForm.get('name')?.value,
        email: this.customerForm.get('email')?.value,
        phone: this.customerForm.get('phone')?.value,
        address: this.customerForm.get('address')?.value || undefined
      };

      // Salva le info cliente
      this.orderService.setCustomerInfo(customerInfo);
      this.saveCustomerInfo(customerInfo);

      // Simula processo di ordine
      setTimeout(() => {
        const orderId = this.orderService.placeOrder();
        
        if (orderId) {
          this.confirmedOrderId.set(orderId);
          const deliveryTime = new Date(Date.now() + 25 * 60 * 1000); // 25 minuti
          this.estimatedDelivery.set(deliveryTime.toLocaleTimeString('it-IT', { 
            hour: '2-digit', 
            minute: '2-digit' 
          }));
          
          this.showOrderConfirmation.set(true);
          this.isProcessing.set(false);
          
          // Reset form
          this.customerForm.reset();
        } else {
          this.isProcessing.set(false);
          alert('Errore durante il processamento dell\'ordine');
        }
      }, 2000);
    }
  }

  closeConfirmation(): void {
    this.showOrderConfirmation.set(false);
  }

  private saveCustomerInfo(info: CustomerInfo): void {
    try {
      localStorage.setItem('customerInfo', JSON.stringify(info));
    } catch (error) {
      console.warn('Impossibile salvare i dati cliente:', error);
    }
  }

  private loadSavedCustomerInfo(): void {
    try {
      const saved = localStorage.getItem('customerInfo');
      if (saved) {
        const customerInfo = JSON.parse(saved);
        this.customerForm.patchValue(customerInfo);
      }
    } catch (error) {
      console.warn('Impossibile caricare i dati cliente salvati:', error);
    }
  }
}