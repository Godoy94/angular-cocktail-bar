import { TestBed } from '@angular/core/testing';
import {
  BAR_MENU_STORAGE_KEY,
  BarStorageService,
  SHOPPING_STORAGE_KEY,
} from './bar-storage.service';
import { Cocktail } from '../models/cocktail.models';

const drink: Cocktail = {
  id: '11007',
  name: 'Margarita',
  thumbnail: '',
  category: 'Ordinary Drink',
  alcoholic: 'Alcoholic',
  glass: 'Cocktail glass',
  instructions: 'Shake well.',
  iba: 'Contemporary Classics',
  tags: ['Classic'],
  ingredients: [
    { name: 'Tequila', measure: '50 ml' },
    { name: 'Lime juice', measure: '25 ml' },
  ],
  isSummaryOnly: false,
};

describe('BarStorageService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('toggles cocktails in personal bar menu and persists to localStorage', () => {
    const service = TestBed.inject(BarStorageService);
    expect(service.menuCount()).toBe(0);

    expect(service.toggleMenu(drink)).toBe(true);
    expect(service.isInMenu('11007')).toBe(true);
    expect(JSON.parse(localStorage.getItem(BAR_MENU_STORAGE_KEY) ?? '[]').length).toBe(1);

    expect(service.toggleMenu(drink)).toBe(false);
    expect(service.menuCount()).toBe(0);
  });

  it('clears the personal bar menu', () => {
    const service = TestBed.inject(BarStorageService);
    service.toggleMenu(drink);
    service.clearMenu();
    expect(service.menuCount()).toBe(0);
  });

  it('adds unique ingredients to shopping list and deduplicates per drink', () => {
    const service = TestBed.inject(BarStorageService);
    const addedCount = service.addAllIngredients(drink);
    expect(addedCount).toBe(2);
    expect(service.shoppingCount()).toBe(2);
    expect(service.uncheckedCount()).toBe(2);

    const addedAgain = service.addAllIngredients(drink);
    expect(addedAgain).toBe(0);
    expect(service.shoppingCount()).toBe(2);
  });

  it('toggles checked state, removes items, and clears checked items', () => {
    const service = TestBed.inject(BarStorageService);
    service.addAllIngredients(drink);
    const [first, second] = service.shoppingList();

    service.toggleShoppingItem(first.id);
    expect(service.uncheckedCount()).toBe(1);

    service.clearCheckedShopping();
    expect(service.shoppingCount()).toBe(1);

    service.removeShoppingItem(second.id);
    expect(service.shoppingCount()).toBe(0);
  });

  it('hydrates saved menu and shopping list from localStorage', () => {
    localStorage.setItem(BAR_MENU_STORAGE_KEY, JSON.stringify([drink]));
    localStorage.setItem(
      SHOPPING_STORAGE_KEY,
      JSON.stringify([
        { id: 'margarita::tequila', ingredient: 'Tequila', measure: '50 ml', drinkName: 'Margarita', checked: false },
      ])
    );

    const service = TestBed.inject(BarStorageService);
    expect(service.menuCount()).toBe(1);
    expect(service.shoppingCount()).toBe(1);
  });

  it('handles malformed JSON in localStorage safely', () => {
    localStorage.setItem(BAR_MENU_STORAGE_KEY, 'invalid-json');
    localStorage.setItem(SHOPPING_STORAGE_KEY, 'invalid-json');
    const service = TestBed.inject(BarStorageService);
    expect(service.menu()).toEqual([]);
    expect(service.shoppingList()).toEqual([]);
  });
});
