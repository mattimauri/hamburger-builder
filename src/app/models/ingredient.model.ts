export interface Ingredient {
  id: string;
  name: string;
  price: number;
  calories: number;
  category: IngredientCategory;
  image?: string;
  maxQuantity?: number;
}

export enum IngredientCategory {
  BREAD = 'bread',
  MEAT = 'meat', 
  CHEESE = 'cheese',
  VEGETABLE = 'vegetable',
  SAUCE = 'sauce',
  EXTRA = 'extra'
}

export interface SelectedIngredient {
  ingredient: Ingredient;
  quantity: number;
}