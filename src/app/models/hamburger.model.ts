import { SelectedIngredient } from './ingredient.model';

export interface Hamburger {
  id?: string;
  name: string;
  ingredients: SelectedIngredient[];
  totalPrice: number;
  totalCalories: number;
  createdAt?: Date;
}

export interface HamburgerSize {
  id: string;
  name: string;
  multiplier: number;
  description: string;
}