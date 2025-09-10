// src/app/components/hamburger-preview/hamburger-preview.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HamburgerService } from '../../services/hamburger.service';
import { IngredientCategory, SelectedIngredient } from '../../models/ingredient.model';

@Component({
  selector: 'app-hamburger-preview',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="hamburger-preview">
      <h2>🍔 Anteprima: {{ hamburgerService.hamburgerName() }}</h2>
      <div class="hamburger-stack">
        <!-- Top bun -->
        <div 
          *ngIf="getBread()?.ingredient" 
          class="ingredient top-bun"
          [ngStyle]="{'background-image': getBread()?.ingredient?.image ? 'url(' + getBread()?.ingredient?.image + ')' : 'none'}">
          <span *ngIf="!getBread()?.ingredient?.image">{{ getBread()?.ingredient?.name }}</span>
        </div>

        <!-- Ingredienti (in ordine inverso per impilamento visivo) -->
        <div 
          *ngFor="let item of getNonBreadIngredients()"
          class="ingredient"
          [ngStyle]="{'background-image': item.ingredient.image ? 'url(' + item.ingredient.image + ')' : 'none'}">
          <span *ngIf="!item.ingredient.image">{{ item.ingredient.name }} x{{ item.quantity }}</span>
        </div>

        <!-- Bottom bun -->
        <div 
          *ngIf="getBread()?.ingredient" 
          class="ingredient bottom-bun"
          [ngStyle]="{'background-image': getBread()?.ingredient?.image ? 'url(' + getBread()?.ingredient?.image + ')' : 'none'}">
          <span *ngIf="!getBread()?.ingredient?.image">{{ getBread()?.ingredient?.name }}</span>
        </div>
      </div>

      <div class="preview-info">
        <p><strong>Prezzo:</strong> {{ hamburgerService.totalPrice() | currency:'EUR' }}</p>
        <p><strong>Calorie:</strong> {{ hamburgerService.totalCalories() }} kcal</p>
        <p><strong>Dimensione:</strong> {{ hamburgerService.currentSize().name }}</p>
      </div>
    </div>
  `,
  styles: [`
    .hamburger-preview {
      padding: 20px;
      text-align: center;
      height: 100%;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    h2 {
      font-size: 1.5rem;
      color: #333;
      margin-bottom: 15px;
    }

    .hamburger-stack {
      flex-grow: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      background: #f9f9f9;
      border-radius: 10px;
      padding: 20px;
      box-shadow: inset 0 2px 5px rgba(0,0,0,0.1);
    }

    .ingredient {
      width: 200px;
      height: 40px;
      background: #e0e0e0;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      color: #333;
      border: 1px solid #ccc;
      transition: transform 0.3s;
      background-size: cover;
      background-position: center;
    }

    .ingredient:hover {
      transform: scale(1.05);
    }

    .top-bun {
      border-top-left-radius: 50px;
      border-top-right-radius: 50px;
      background-color: #d4a017;
    }

    .bottom-bun {
      border-bottom-left-radius: 50px;
      border-bottom-right-radius: 50px;
      background-color: #d4a017;
    }

    .preview-info {
      padding: 15px;
      background: linear-gradient(135deg, #f8f9fa, #e9ecef);
      border-radius: 8px;
      text-align: left;
    }

    .preview-info p {
      margin: 8px 0;
      font-size: 1rem;
      color: #333;
    }

    .preview-info strong {
      color: #d4af37;
    }
  `]
})
export class HamburgerPreviewComponent {
  hamburgerService = inject(HamburgerService);

  // Pipe personalizzata per invertire l'ordine degli ingredienti (per impilamento visivo)
  reverse = (items: SelectedIngredient[]) => [...items].reverse();

  getBread(): SelectedIngredient | undefined {
    return this.hamburgerService.selectedIngredients().find(
      item => item.ingredient.category === IngredientCategory.BREAD
    );
  }

  getNonBreadIngredients(): SelectedIngredient[] {
    return this.hamburgerService.selectedIngredients().filter(
      item => item.ingredient.category !== IngredientCategory.BREAD
    );
  }
}