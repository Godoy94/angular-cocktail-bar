import { Injectable, computed, signal } from '@angular/core';
import { Cocktail, CocktailIngredient, ShoppingItem } from '../models/cocktail.models';

export const BAR_MENU_STORAGE_KEY = 'cocktail-bar:menu:v1';
export const SHOPPING_STORAGE_KEY = 'cocktail-bar:shopping:v1';

@Injectable({
  providedIn: 'root',
})
export class BarStorageService {
  private readonly menuSignal = signal<Cocktail[]>(this.loadMenu());
  private readonly shoppingSignal = signal<ShoppingItem[]>(this.loadShopping());

  readonly menu = this.menuSignal.asReadonly();
  readonly menuCount = computed(() => this.menuSignal().length);
  readonly menuIds = computed(() => new Set(this.menuSignal().map((c) => c.id)));

  readonly shoppingList = this.shoppingSignal.asReadonly();
  readonly shoppingCount = computed(() => this.shoppingSignal().length);
  readonly uncheckedCount = computed(
    () => this.shoppingSignal().filter((item) => !item.checked).length
  );

  isInMenu(id: string): boolean {
    return this.menuIds().has(id);
  }

  toggleMenu(cocktail: Cocktail): boolean {
    const current = this.menuSignal();
    const exists = current.some((c) => c.id === cocktail.id);
    const updated = exists
      ? current.filter((c) => c.id !== cocktail.id)
      : [cocktail, ...current];

    this.menuSignal.set(updated);
    this.save(BAR_MENU_STORAGE_KEY, updated);
    return !exists;
  }

  clearMenu(): void {
    this.menuSignal.set([]);
    this.save(BAR_MENU_STORAGE_KEY, []);
  }

  addIngredientToShopping(ingredient: CocktailIngredient, drinkName: string): boolean {
    const normalized = ingredient.name.trim().toLowerCase();
    if (!normalized) return false;

    const current = this.shoppingSignal();
    if (
      current.some(
        (item) =>
          item.ingredient.toLowerCase() === normalized &&
          item.drinkName.toLowerCase() === drinkName.toLowerCase()
      )
    ) {
      return false;
    }

    const nextItem: ShoppingItem = {
      id: `${drinkName.toLowerCase()}::${normalized}`,
      ingredient: ingredient.name.trim(),
      measure: ingredient.measure.trim() || 'A gosto',
      drinkName,
      checked: false,
    };

    const updated = [nextItem, ...current];
    this.shoppingSignal.set(updated);
    this.save(SHOPPING_STORAGE_KEY, updated);
    return true;
  }

  addAllIngredients(cocktail: Cocktail): number {
    let added = 0;
    for (const ing of cocktail.ingredients) {
      if (this.addIngredientToShopping(ing, cocktail.name)) {
        added++;
      }
    }
    return added;
  }

  toggleShoppingItem(id: string): void {
    const updated = this.shoppingSignal().map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    this.shoppingSignal.set(updated);
    this.save(SHOPPING_STORAGE_KEY, updated);
  }

  removeShoppingItem(id: string): void {
    const updated = this.shoppingSignal().filter((item) => item.id !== id);
    this.shoppingSignal.set(updated);
    this.save(SHOPPING_STORAGE_KEY, updated);
  }

  clearCheckedShopping(): void {
    const updated = this.shoppingSignal().filter((item) => !item.checked);
    this.shoppingSignal.set(updated);
    this.save(SHOPPING_STORAGE_KEY, updated);
  }

  private loadMenu(): Cocktail[] {
    try {
      const raw = localStorage.getItem(BAR_MENU_STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (c): c is Cocktail =>
          typeof c === 'object' &&
          c !== null &&
          typeof (c as Cocktail).id === 'string' &&
          typeof (c as Cocktail).name === 'string'
      );
    } catch {
      return [];
    }
  }

  private loadShopping(): ShoppingItem[] {
    try {
      const raw = localStorage.getItem(SHOPPING_STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (i): i is ShoppingItem =>
          typeof i === 'object' &&
          i !== null &&
          typeof (i as ShoppingItem).id === 'string' &&
          typeof (i as ShoppingItem).ingredient === 'string'
      );
    } catch {
      return [];
    }
  }

  private save(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage unavailable
    }
  }
}
