// src/app/components/hamburger-builder/hamburger-builder.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HamburgerService } from '../../services/hamburger.service';
import { IngredientControlsComponent } from '../ingredient-controls/ingredient-controls.components';
import { HamburgerPreviewComponent } from '../hamburger-preview/hamburger-preview.component';
import { OrderSummaryComponent } from '../order-summary/order-summary.component';

@Component({
  selector: 'app-hamburger-builder',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    IngredientControlsComponent,
    HamburgerPreviewComponent,
    OrderSummaryComponent
  ],
  template: `
    <div class="hamburger-builder">
      <header class="builder-header">
        <h1>🍔 Hamburger Builder</h1>
        <p>Crea il tuo hamburger perfetto!</p>
      </header>

      <div class="builder-container">
        <!-- Nome hamburger -->
        <section class="hamburger-name-section">
          <label for="hamburger-name">Nome del tuo hamburger:</label>
          <input 
            id="hamburger-name"
            type="text" 
            [value]="hamburgerService.hamburgerName()"
            (input)="updateHamburgerName($event)"
            placeholder="Il Mio Hamburger"
            class="name-input">
        </section>

        <!-- Selezione dimensione -->
        <section class="size-section">
          <h3>Scegli la dimensione:</h3>
          <div class="size-options">
            <div 
              *ngFor="let size of availableSizes"
              class="size-option"
              [class.selected]="hamburgerService.currentSize().id === size.id"
              (click)="hamburgerService.setSize(size)">
              <div class="size-name">{{ size.name }}</div>
              <div class="size-multiplier">{{ size.multiplier }}x</div>
              <div class="size-description">{{ size.description }}</div>
            </div>
          </div>
        </section>

        <div class="main-content">
          <!-- Preview hamburger -->
          <div class="preview-section">
            <app-hamburger-preview></app-hamburger-preview>
          </div>

          <!-- Controlli ingredienti -->
          <div class="controls-section">
            <app-ingredient-controls></app-ingredient-controls>
          </div>

          <!-- Riepilogo ordine -->
          <div class="summary-section">
            <app-order-summary></app-order-summary>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .hamburger-builder {
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    .builder-header {
      text-align: center;
      margin-bottom: 30px;
    }

    .builder-header h1 {
      font-size: 2.5rem;
      color: #d4af37;
      margin-bottom: 10px;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
    }

    .builder-header p {
      font-size: 1.2rem;
      color: #666;
    }

    .builder-container {
      background: #fff;
      border-radius: 15px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
      overflow: hidden;
    }

    .hamburger-name-section {
      padding: 20px;
      background: linear-gradient(135deg, #f5f5f5, #e8e8e8);
      border-bottom: 1px solid #ddd;
    }

    .hamburger-name-section label {
      display: block;
      font-weight: 600;
      margin-bottom: 10px;
      color: #333;
    }

    .name-input {
      width: 100%;
      max-width: 400px;
      padding: 12px;
      font-size: 16px;
      border: 2px solid #ddd;
      border-radius: 8px;
      transition: border-color 0.3s;
    }

    .name-input:focus {
      outline: none;
      border-color: #d4af37;
    }

    .size-section {
      padding: 20px;
      background: #fafafa;
      border-bottom: 1px solid #ddd;
    }

    .size-section h3 {
      margin-bottom: 15px;
      color: #333;
    }

    .size-options {
      display: flex;
      gap: 15px;
      flex-wrap: wrap;
    }

    .size-option {
      padding: 15px;
      border: 2px solid #ddd;
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.3s;
      min-width: 120px;
      text-align: center;
      background: white;
    }

    .size-option:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    }

    .size-option.selected {
      border-color: #d4af37;
      background: #fff8dc;
    }

    .size-name {
      font-weight: bold;
      color: #333;
    }

    .size-multiplier {
      color: #d4af37;
      font-weight: 600;
    }

    .size-description {
      font-size: 0.9rem;
      color: #666;
      margin-top: 5px;
    }

    .main-content {
      display: grid;
      grid-template-columns: 1fr 2fr 1fr;
      gap: 20px;
      padding: 20px;
    }

    @media (max-width: 1200px) {
      .main-content {
        grid-template-columns: 1fr;
      }
      
      .preview-section {
        order: 1;
      }
      
      .controls-section {
        order: 2;
      }
      
      .summary-section {
        order: 3;
      }
    }

    .preview-section,
    .controls-section,
    .summary-section {
      background: white;
      border-radius: 10px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    }
  `]
})
export class HamburgerBuilderComponent {
  hamburgerService = inject(HamburgerService);
  availableSizes = this.hamburgerService.getAvailableSizes();

  updateHamburgerName(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.hamburgerService.setHamburgerName(target.value);
  }
}