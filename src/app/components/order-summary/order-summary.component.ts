// src/app/components/order-summary/order-summary.component.ts
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HamburgerService } from '../../services/hamburger.service';

@Component({
  selector: 'app-order-summary',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="order-summary">
      <div class="summary-header">
        <h3>📋 Riepilogo</h3>
        <div class="hamburger-name">{{ hamburgerService.hamburgerName() }}</div>
      </div>

      <div class="summary-content">
        <!-- Informazioni dimensione -->
        <div class="size-info">
          <div class="size-details">
            <strong>Dimensione:</strong> {{ hamburgerService.currentSize().name }}
            <span class="multiplier">({{ hamburgerService.currentSize().multiplier }}x)</span>
          </div>
          <div class="size-description">{{ hamburgerService.currentSize().description }}</div>
        </div>

        <!-- Lista ingredienti con prezzi -->
        <div class="ingredients-breakdown" *ngIf="hamburgerService.selectedIngredients().length > 0">
          <h4>Ingredienti:</h4>
          <div class="ingredients-list">
            <div 
              *ngFor="let item of hamburgerService.selectedIngredients()"
              class="ingredient-line">
              <span class="ingredient-info">
                <span class="ingredient-name">{{ item.ingredient.name }}</span>
                <span class="quantity" *ngIf="item.quantity > 1">x{{ item.quantity }}</span>
              </span>
              <span class="ingredient-price">
                €{{ (item.ingredient.price * item.quantity).toFixed(2) }}
              </span>
            </div>
          </div>
          
          <div class="subtotal">
            <strong>Subtotale: €{{ getSubtotal().toFixed(2) }}</strong>
          </div>
          
          <div class="size-multiplier" *ngIf="hamburgerService.currentSize().multiplier !== 1">
            <span>Moltiplicatore dimensione ({{ hamburgerService.currentSize().multiplier }}x):</span>
            <span>+€{{ getSizeAdjustment().toFixed(2) }}</span>
          </div>
        </div>

        <!-- Totali -->
        <div class="totals-section">
          <div class="total-row price-row">
            <span class="total-label">💰 Prezzo Totale:</span>
            <span class="total-value price">€{{ hamburgerService.totalPrice().toFixed(2) }}</span>
          </div>
          <div class="total-row calories-row">
            <span class="total-label">🔥 Calorie Totali:</span>
            <span class="total-value calories">{{ hamburgerService.totalCalories() }} cal</span>
          </div>
        </div>

        <!-- Informazioni nutrizionali indicative -->
        <div class="nutrition-info">
          <h4>Informazioni indicative:</h4>
          <div class="nutrition-grid">
            <div class="nutrition-item">
              <span class="nutrition-label">Proteine:</span>
              <span class="nutrition-value">{{ getEstimatedProtein() }}g</span>
            </div>
            <div class="nutrition-item">
              <span class="nutrition-label">Carboidrati:</span>
              <span class="nutrition-value">{{ getEstimatedCarbs() }}g</span>
            </div>
            <div class="nutrition-item">
              <span class="nutrition-label">Grassi:</span>
              <span class="nutrition-value">{{ getEstimatedFats() }}g</span>
            </div>
          </div>
        </div>

        <!-- Azioni -->
        <div class="actions-section">
          <button 
            class="action-btn save-btn"
            (click)="saveHamburger()"
            [disabled]="hamburgerService.selectedIngredients().length === 0">
            💾 Salva Hamburger
          </button>
          
          <button 
            class="action-btn order-btn"
            (click)="addToOrder()"
            [disabled]="hamburgerService.selectedIngredients().length === 0">
            🛒 Aggiungi all'Ordine
          </button>
          
          <button 
            class="action-btn share-btn"
            (click)="shareHamburger()"
            [disabled]="hamburgerService.selectedIngredients().length === 0">
            📤 Condividi
          </button>
        </div>

        <!-- Messaggio di stato -->
        <div *ngIf="statusMessage()" class="status-message" [class]="statusType()">
          {{ statusMessage() }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .order-summary {
      padding: 20px;
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .summary-header {
      margin-bottom: 20px;
      text-align: center;
      padding-bottom: 15px;
      border-bottom: 2px solid #f0f0f0;
    }

    .summary-header h3 {
      color: #333;
      margin: 0 0 10px 0;
      font-size: 1.4rem;
    }

    .hamburger-name {
      font-size: 1.1rem;
      font-weight: 600;
      color: #d4af37;
      background: #fff8dc;
      padding: 8px 16px;
      border-radius: 20px;
      display: inline-block;
    }

    .summary-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .size-info {
      background: #f8f9fa;
      padding: 15px;
      border-radius: 10px;
      border-left: 4px solid #d4af37;
    }

    .size-details {
      font-size: 1rem;
      margin-bottom: 5px;
    }

    .multiplier {
      color: #666;
      font-size: 0.9rem;
    }

    .size-description {
      font-size: 0.9rem;
      color: #666;
      font-style: italic;
    }

    .ingredients-breakdown h4 {
      color: #333;
      margin-bottom: 10px;
      font-size: 1.1rem;
    }

    .ingredients-list {
      background: #fafafa;
      border-radius: 8px;
      padding: 15px;
      margin-bottom: 10px;
    }

    .ingredient-line {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 5px 0;
      border-bottom: 1px solid #eee;
    }

    .ingredient-line:last-child {
      border-bottom: none;
    }

    .ingredient-info {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .ingredient-name {
      color: #333;
    }

    .quantity {
      background: #e9ecef;
      color: #495057;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .ingredient-price {
      color: #28a745;
      font-weight: 600;
    }

    .subtotal {
      text-align: right;
      padding: 10px 0;
      border-top: 2px solid #dee2e6;
      color: #495057;
    }

    .size-multiplier {
      display: flex;
      justify-content: space-between;
      font-size: 0.9rem;
      color: #666;
      padding: 5px 0;
    }

    .totals-section {
      background: linear-gradient(135deg, #fff8dc, #f5f5dc);
      padding: 20px;
      border-radius: 12px;
      border: 2px solid #d4af37;
    }

    .total-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }

    .total-row:last-child {
      margin-bottom: 0;
    }

    .total-label {
      font-size: 1.1rem;
      font-weight: 600;
    }

    .total-value {
      font-size: 1.2rem;
      font-weight: bold;
    }

    .price {
      color: #28a745;
    }

    .calories {
      color: #fd7e14;
    }

    .nutrition-info {
      background: #f8f9fa;
      padding: 15px;
      border-radius: 10px;
    }

    .nutrition-info h4 {
      color: #333;
      margin-bottom: 15px;
      font-size: 1rem;
    }

    .nutrition-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 8px;
    }

    .nutrition-item {
      display: flex;
      justify-content: space-between;
      padding: 5px 0;
    }

    .nutrition-label {
      color: #666;
    }

    .nutrition-value {
      font-weight: 600;
      color: #333;
    }

    .actions-section {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: auto;
    }

    .action-btn {
      padding: 12px;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .save-btn {
      background: #17a2b8;
      color: white;
    }

    .order-btn {
      background: #28a745;
      color: white;
    }

    .share-btn {
      background: #6f42c1;
      color: white;
    }

    .action-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }

    .action-btn:disabled {
      background: #ccc;
      cursor: not-allowed;
      transform: none;
    }

    .status-message {
      padding: 12px;
      border-radius: 8px;
      text-align: center;
      font-weight: 500;
      animation: slideIn 0.3s ease;
    }

    .status-message.success {
      background: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
    }

    .status-message.error {
      background: #f8d7da;
      color: #721c24;
      border: 1px solid #f1b0b7;
    }

    .status-message.info {
      background: #cce7ff;
      color: #004085;
      border: 1px solid #99d6ff;
    }

    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `]
})
export class OrderSummaryComponent {
  hamburgerService = inject(HamburgerService);
  
  statusMessage = signal<string>('');
  statusType = signal<'success' | 'error' | 'info'>('info');

  getSubtotal(): number {
    return this.hamburgerService.selectedIngredients().reduce(
      (total, item) => total + (item.ingredient.price * item.quantity), 0
    );
  }

  getSizeAdjustment(): number {
    const subtotal = this.getSubtotal();
    const multiplier = this.hamburgerService.currentSize().multiplier;
    return subtotal * multiplier - subtotal;
  }

  getEstimatedProtein(): number {
    const meatCalories = this.hamburgerService.selectedIngredients()
      .filter(item => item.ingredient.category === 'meat')
      .reduce((total, item) => total + (item.ingredient.calories * item.quantity), 0);
    
    // Stima approssimativa: 4 cal per grammo di proteine, carne ~25% proteine
    return Math.round(meatCalories * 0.25 / 4);
  }

  getEstimatedCarbs(): number {
    const breadCalories = this.hamburgerService.selectedIngredients()
      .filter(item => item.ingredient.category === 'bread')
      .reduce((total, item) => total + (item.ingredient.calories * item.quantity), 0);
    
    // Stima approssimativa: 4 cal per grammo di carboidrati, pane ~60% carboidrati
    return Math.round(breadCalories * 0.6 / 4);
  }

  getEstimatedFats(): number {
    const totalCalories = this.hamburgerService.totalCalories();
    // Stima approssimativa: 9 cal per grammo di grassi, ~30% delle calorie totali
    return Math.round(totalCalories * 0.3 / 9);
  }

  saveHamburger(): void {
    const hamburger = this.hamburgerService.currentHamburger();
    
    // Simula il salvataggio
    try {
      const savedHamburgers = JSON.parse(localStorage.getItem('savedHamburgers') || '[]');
      const hamburgerWithId = {
        ...hamburger,
        id: Date.now().toString()
      };
      savedHamburgers.push(hamburgerWithId);
      localStorage.setItem('savedHamburgers', JSON.stringify(savedHamburgers));
      
      this.showStatus('Hamburger salvato con successo! 💾', 'success');
    } catch (error) {
      this.showStatus('Errore durante il salvataggio', 'error');
    }
  }

  addToOrder(): void {
    const hamburger = this.hamburgerService.currentHamburger();
    
    // Simula l'aggiunta all'ordine
    try {
      const currentOrder = JSON.parse(localStorage.getItem('currentOrder') || '[]');
      currentOrder.push({
        hamburger,
        quantity: 1,
        addedAt: new Date().toISOString()
      });
      localStorage.setItem('currentOrder', JSON.stringify(currentOrder));
      
      this.showStatus('Hamburger aggiunto all\'ordine! 🛒', 'success');
    } catch (error) {
      this.showStatus('Errore durante l\'aggiunta all\'ordine', 'error');
    }
  }

  shareHamburger(): void {
    const hamburger = this.hamburgerService.currentHamburger();
    
    // Crea un URL condivisibile (simulato)
    const shareData = {
      name: hamburger.name,
      ingredients: hamburger.ingredients.map(item => 
        `${item.ingredient.name} x${item.quantity}`
      ).join(', '),
      price: hamburger.totalPrice.toFixed(2),
      calories: hamburger.totalCalories.toString()
    };
    
    const shareText = `🍔 ${shareData.name}\n\nIngredienti: ${shareData.ingredients}\nPrezzo: €${shareData.price}\nCalorie: ${shareData.calories} cal\n\nCreato con Hamburger Builder!`;
    
    if (navigator.share) {
      navigator.share({
        title: `🍔 ${hamburger.name}`,
        text: shareText,
        url: window.location.href
      }).then(() => {
        this.showStatus('Hamburger condiviso! 📤', 'success');
      }).catch(() => {
        this.fallbackShare(shareText);
      });
    } else {
      this.fallbackShare(shareText);
    }
  }

  private fallbackShare(text: string): void {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        this.showStatus('Link copiato negli appunti! 📋', 'success');
      }).catch(() => {
        this.showStatus('Impossibile condividere', 'error');
      });
    } else {
      this.showStatus('Condivisione non supportata', 'error');
    }
  }

  private showStatus(message: string, type: 'success' | 'error' | 'info'): void {
    this.statusMessage.set(message);
    this.statusType.set(type);
    
    // Nasconde il messaggio dopo 3 secondi
    setTimeout(() => {
      this.statusMessage.set('');
    }, 3000);
  }
}