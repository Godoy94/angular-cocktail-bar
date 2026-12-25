export interface CocktailIngredient {
  name: string;
  measure: string;
}

export interface Cocktail {
  id: string;
  name: string;
  thumbnail: string;
  category: string;
  alcoholic: string;
  glass: string;
  instructions: string;
  iba: string | null;
  tags: string[];
  ingredients: CocktailIngredient[];
  isSummaryOnly: boolean;
}

export interface ShoppingItem {
  id: string;
  ingredient: string;
  measure: string;
  drinkName: string;
  checked: boolean;
}

export type AlcoholicFilter = 'all' | 'alcoholic' | 'non_alcoholic';
export type AppTab = 'explore' | 'menu' | 'shopping';

export interface CocktailDbRawDrink {
  idDrink: string;
  strDrink: string;
  strDrinkThumb: string | null;
  strCategory?: string | null;
  strAlcoholic?: string | null;
  strGlass?: string | null;
  strInstructions?: string | null;
  strIBA?: string | null;
  strTags?: string | null;
  [key: string]: string | null | undefined;
}

export interface CocktailDbResponse {
  drinks: CocktailDbRawDrink[] | null;
}

export const QUICK_SEARCHES = ['margarita', 'mojito', 'negroni', 'martini', 'daiquiri'];
