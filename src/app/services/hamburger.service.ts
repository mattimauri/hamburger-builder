// src/app/services/hamburger.service.ts
import { Injectable, signal, computed } from '@angular/core';
import { Ingredient, SelectedIngredient, IngredientCategory } from '../models/ingredient.model';
import { Hamburger, HamburgerSize } from '../models/hamburger.model';

@Injectable({
  providedIn: 'root'
})
export class HamburgerService {
  // Signals per lo stato
  private _availableIngredients = signal<Ingredient[]>(this.getDefaultIngredients());
  private _selectedIngredients = signal<SelectedIngredient[]>([]);
  private _currentSize = signal<HamburgerSize>(this.getDefaultSizes()[0]);
  private _hamburgerName = signal<string>('Il Mio Hamburger');

  // Readonly signals per l'accesso esterno
  availableIngredients = this._availableIngredients.asReadonly();
  selectedIngredients = this._selectedIngredients.asReadonly();
  currentSize = this._currentSize.asReadonly();
  hamburgerName = this._hamburgerName.asReadonly();

  // Computed signals
  totalPrice = computed(() => {
    const basePrice = this._selectedIngredients().reduce(
      (total, item) => total + (item.ingredient.price * item.quantity), 0
    );
    return basePrice * this._currentSize().multiplier;
  });

  totalCalories = computed(() => {
    return this._selectedIngredients().reduce(
      (total, item) => total + (item.ingredient.calories * item.quantity), 0
    );
  });

  ingredientsByCategory = computed(() => {
    const ingredients = this._availableIngredients();
    return {
      [IngredientCategory.BREAD]: ingredients.filter(i => i.category === IngredientCategory.BREAD),
      [IngredientCategory.MEAT]: ingredients.filter(i => i.category === IngredientCategory.MEAT),
      [IngredientCategory.CHEESE]: ingredients.filter(i => i.category === IngredientCategory.CHEESE),
      [IngredientCategory.VEGETABLE]: ingredients.filter(i => i.category === IngredientCategory.VEGETABLE),
      [IngredientCategory.SAUCE]: ingredients.filter(i => i.category === IngredientCategory.SAUCE),
      [IngredientCategory.EXTRA]: ingredients.filter(i => i.category === IngredientCategory.EXTRA)
    };
  });

  currentHamburger = computed<Hamburger>(() => ({
    name: this._hamburgerName(),
    ingredients: this._selectedIngredients(),
    totalPrice: this.totalPrice(),
    totalCalories: this.totalCalories(),
    createdAt: new Date()
  }));

  canAddIngredient = computed(() => (ingredientId: string) => {
    const ingredient = this._availableIngredients().find(i => i.id === ingredientId);
    if (!ingredient) return false;
    
    const selected = this._selectedIngredients().find(s => s.ingredient.id === ingredientId);
    const currentQuantity = selected?.quantity || 0;
    const maxQuantity = ingredient.maxQuantity || 10;
    
    return currentQuantity < maxQuantity;
  });

  // Metodi per modificare lo stato
  addIngredient(ingredientId: string): void {
    const ingredient = this._availableIngredients().find(i => i.id === ingredientId);
    if (!ingredient) return;

    this._selectedIngredients.update(ingredients => {
      const existingIndex = ingredients.findIndex(i => i.ingredient.id === ingredientId);
      
      if (existingIndex >= 0) {
        const maxQuantity = ingredient.maxQuantity || 10;
        if (ingredients[existingIndex].quantity < maxQuantity) {
          const updated = [...ingredients];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + 1
          };
          return updated;
        }
        return ingredients;
      } else {
        return [...ingredients, { ingredient, quantity: 1 }];
      }
    });
  }

  removeIngredient(ingredientId: string): void {
    this._selectedIngredients.update(ingredients => {
      const existingIndex = ingredients.findIndex(i => i.ingredient.id === ingredientId);
      
      if (existingIndex >= 0) {
        const updated = [...ingredients];
        if (updated[existingIndex].quantity > 1) {
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity - 1
          };
        } else {
          updated.splice(existingIndex, 1);
        }
        return updated;
      }
      return ingredients;
    });
  }

  clearIngredient(ingredientId: string): void {
    this._selectedIngredients.update(ingredients => 
      ingredients.filter(i => i.ingredient.id !== ingredientId)
    );
  }

  clearAll(): void {
    this._selectedIngredients.set([]);
  }

  setHamburgerName(name: string): void {
    this._hamburgerName.set(name);
  }

  setSize(size: HamburgerSize): void {
    this._currentSize.set(size);
  }

  getAvailableSizes(): HamburgerSize[] {
    return this.getDefaultSizes();
  }

  // Dati di default
  private getDefaultIngredients(): Ingredient[] {
    return [
      // Pane
      { id: 'bun-classic', name: 'Panino Classico', price: 1.5, calories: 150, category: IngredientCategory.BREAD, maxQuantity: 1 },
      { id: 'bun-sesame', name: 'Panino con Sesamo', price: 2.0, calories: 180, category: IngredientCategory.BREAD, maxQuantity: 1 },
      { id: 'bun-brioche', name: 'Brioche', price: 2.5, calories: 200, category: IngredientCategory.BREAD, maxQuantity: 1 },
      
      // Carne
      { id: 'beef-patty', name: 'Hamburger di Manzo', price: 4.0, calories: 250, category: IngredientCategory.MEAT, maxQuantity: 3 },
      { id: 'chicken-breast', name: 'Petto di Pollo', price: 3.5, calories: 180, category: IngredientCategory.MEAT, maxQuantity: 2 },
      { id: 'veggie-patty', name: 'Hamburger Vegetariano', price: 3.0, calories: 120, category: IngredientCategory.MEAT, maxQuantity: 2 },
      
      // Formaggi
      { id: 'cheddar', name: 'Cheddar', price: 1.0, calories: 80, category: IngredientCategory.CHEESE, maxQuantity: 3 },
      { id: 'mozzarella', name: 'Mozzarella', price: 1.2, calories: 70, category: IngredientCategory.CHEESE, maxQuantity: 3 },
      { id: 'swiss', name: 'Emmental', price: 1.5, calories: 90, category: IngredientCategory.CHEESE, maxQuantity: 2 },
      
      // Verdure
      { id: 'lettuce', name: 'Lattuga', price: 0.5, calories: 5, category: IngredientCategory.VEGETABLE, maxQuantity: 5 },
      { id: 'tomato', name: 'Pomodoro', price: 0.8, calories: 15, category: IngredientCategory.VEGETABLE, maxQuantity: 4 },
      { id: 'onion', name: 'Cipolla', price: 0.6, calories: 10, category: IngredientCategory.VEGETABLE, maxQuantity: 3 },
      { id: 'pickle', name: 'Cetriolini', price: 0.7, calories: 5, category: IngredientCategory.VEGETABLE, maxQuantity: 5 },
      
      // Salse
      { id: 'mayo', name: 'Maionese', price: 0.3, calories: 50, category: IngredientCategory.SAUCE, maxQuantity: 2 },
      { id: 'ketchup', name: 'Ketchup', price: 0.3, calories: 30, category: IngredientCategory.SAUCE, maxQuantity: 2 },
      { id: 'mustard', name: 'Senape', price: 0.3, calories: 20, category: IngredientCategory.SAUCE, maxQuantity: 2 },
      { id: 'bbq', name: 'Salsa BBQ', price: 0.5, calories: 40, category: IngredientCategory.SAUCE, maxQuantity: 2 },
      
      // Extra
      { id: 'bacon', name: 'Bacon', price: 2.0, calories: 150, category: IngredientCategory.EXTRA, maxQuantity: 3 },
      { id: 'avocado', name: 'Avocado', price: 1.8, calories: 120, category: IngredientCategory.EXTRA, maxQuantity: 1 },
      { id: 'fried-onion', name: 'Cipolla Fritta', price: 1.0, calories: 80, category: IngredientCategory.EXTRA, maxQuantity: 2 }
    ];
  }

  private getDefaultSizes(): HamburgerSize[] {
    return [
      { id: 'small', name: 'Small', multiplier: 0.8, description: 'Perfetto per uno spuntino' },
      { id: 'medium', name: 'Medium', multiplier: 1.0, description: 'La dimensione classica' },
      { id: 'large', name: 'Large', multiplier: 1.3, description: 'Per i più affamati' },
      { id: 'xlarge', name: 'X-Large', multiplier: 1.6, description: 'La sfida definitiva!' }
    ];
  }
}