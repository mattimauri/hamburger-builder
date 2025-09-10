// src/app/components/ingredient-controls/ingredient-controls.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HamburgerService } from '../../services/hamburger.service';
import { IngredientCategory } from '../../models/ingredient.model';

@Component({
  selector: 'app-ingredient-controls',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="ingredient-controls">
      <div class="controls-header">
        <h3>🥬 Scegli gli Ingredienti</h3>
        <button 
          class="clear-all-btn"
          (click)="hamburgerService.clearAll()"
          [disabled]="hamburgerService.selectedIngredients().length === 0">
          Svuota Tutto
        </button>
      </div>

      <div class="categories">
        <div 
          *ngFor="let category of getCategories()" 
          class="category-section">
          <h4 class="category-title">
            <span class="category-icon">{{ getCategoryIcon(category) }}</span>
            {{ getCategoryName(category) }}
          </h4>
          
          <div class="ingredients-grid">
            <div 
              *ngFor="let ingredient of ingredientsByCategory()[category]"
              class="ingredient-item">
              <div class="ingredient-info">
                <div class="ingredient-name">{{ ingredient.name }}</div>
                <div class="ingredient-details">
                  <span class="price">€{{ ingredient.price }}</span>
                  <span class="calories">{{ ingredient.calories }}cal</span>
                </div>
              </div>
              
              <div class="ingredient-controls-group">
                <button 
                  class="control-btn minus"
                  (click)="hamburgerService.removeIngredient(ingredient.id)"
                  [disabled]="getIngredientQuantity(ingredient.id) === 0">
                  −
                </button>
                
                <span class="quantity">{{ getIngredientQuantity(ingredient.id) }}</span>
                
                <button 
                  class="control-btn plus"
                  (click)="hamburgerService.addIngredient(ingredient.id)"
                  [disabled]="!canAddIngredient(ingredient.id)">
                  +
                </button>
              </div>
              
              <div 
                *ngIf="getIngredientQuantity(ingredient.id) > 0"
                class="clear-ingredient">
                <button 
                  class="clear-btn"
                  (click)="hamburgerService.clearIngredient(ingredient.id)"
                  title="Rimuovi tutto">
                  🗑️
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .ingredient-controls {
      padding: 20px;
      height: 100%;
      overflow-y: auto;
      max-height: 70vh;
    }

    .controls-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      padding-bottom: 15px;
      border-bottom: 2px solid #f0f0f0;
    }

    .controls-header h3 {
      color: #333;
      margin: 0;
      font-size: 1.4rem;
    }

    .clear-all-btn {
      padding: 8px 16px;
      background: #ff6b6b;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.9rem;
      transition: all 0.3s;
    }

    .clear-all-btn:hover:not(:disabled) {
      background: #ff5252;
      transform: translateY(-1px);
    }

    .clear-all-btn:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .category-section {
      margin-bottom: 25px;
    }

    .category-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 1.2rem;
      color: #555;
      margin-bottom: 15px;
      padding: 10px;
      background: linear-gradient(135deg, #f8f9fa, #e9ecef);
      border-radius: 8px;
      border-left: 4px solid #d4af37;
    }

    .category-icon {
      font-size: 1.3rem;
    }

    .ingredients-grid {
      display: grid;
      gap: 10px;
    }

    .ingredient-item {
      display: grid;
      grid-template-columns: 1fr auto auto;
      gap: 10px;
      align-items: center;
      padding: 12px;
      background: #f9f9f9;
      border-radius: 8px;
      transition: all 0.3s;
      border: 1px solid transparent;
    }

    .ingredient-item:hover {
      background: #f0f0f0;
      border-color: #d4af37;
    }

    .ingredient-info {
      min-width: 0;
    }

    .ingredient-name {
      font-weight: 600;
      color: #333;
      margin-bottom: 4px;
    }

    .ingredient-details {
      display: flex;
      gap: 12px;
      font-size: 0.9rem;
    }

    .price {
      color: #28a745;
      font-weight: 600;
    }

    .calories {
      color: #6c757d;
    }

    .ingredient-controls-group {
      display: flex;
      align-items: center;
      gap: 8px;
      background: white;
      border-radius: 6px;
      padding: 4px;
      border: 1px solid #ddd;
    }

    .control-btn {
      width: 32px;
      height: 32px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-weight: bold;
      font-size: 1.2rem;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .control-btn.minus {
      background: #ff6b6b;
      color: white;
    }

    .control-btn.plus {
      background: #28a745;
      color: white;
    }

    .control-btn:hover:not(:disabled) {
      transform: scale(1.1);
    }

    .control-btn:disabled {
      background: #ccc;
      cursor: not-allowed;
      transform: none;
    }

    .quantity {
      min-width: 24px;
      text-align: center;
      font-weight: bold;
      color: #333;
    }

    .clear-ingredient {
      opacity: 0.7;
      transition: opacity 0.3s;
    }

    .clear-ingredient:hover {
      opacity: 1;
    }

    .clear-btn {
      background: none;
      border: none;
      font-size: 1.1rem;
      cursor: pointer;
      padding: 4px;
      border-radius: 4px;
      transition: background 0.3s;
    }

    .clear-btn:hover {
      background: #ffebee;
    }

    /* Scrollbar personalizzata */
    .ingredient-controls::-webkit-scrollbar {
      width: 8px;
    }

    .ingredient-controls::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 4px;
    }

    .ingredient-controls::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 4px;
    }

    .ingredient-controls::-webkit-scrollbar-thumb:hover {
      background: #a8a8a8;
    }
  `]
})
export class IngredientControlsComponent {
  hamburgerService = inject(HamburgerService);
  
  ingredientsByCategory = this.hamburgerService.ingredientsByCategory;

  getCategories(): IngredientCategory[] {
    return Object.values(IngredientCategory);
  }

  getCategoryName(category: IngredientCategory): string {
    const names = {
      [IngredientCategory.BREAD]: 'Pane',
      [IngredientCategory.MEAT]: 'Carne',
      [IngredientCategory.CHEESE]: 'Formaggi',
      [IngredientCategory.VEGETABLE]: 'Verdure',
      [IngredientCategory.SAUCE]: 'Salse',
      [IngredientCategory.EXTRA]: 'Extra'
    };
    return names[category];
  }

  getCategoryIcon(category: IngredientCategory): string {
    const icons = {
      [IngredientCategory.BREAD]: '🍞',
      [IngredientCategory.MEAT]: '🥩',
      [IngredientCategory.CHEESE]: '🧀',
      [IngredientCategory.VEGETABLE]: '🥬',
      [IngredientCategory.SAUCE]: '🍅',
      [IngredientCategory.EXTRA]: '🥓'
    };
    return icons[category];
  }

  getIngredientQuantity(ingredientId: string): number {
    const selected = this.hamburgerService.selectedIngredients()
      .find(item => item.ingredient.id === ingredientId);
    return selected?.quantity || 0;
  }

  canAddIngredient(ingredientId: string): boolean {
    return this.hamburgerService.canAddIngredient()(ingredientId);
  }
}