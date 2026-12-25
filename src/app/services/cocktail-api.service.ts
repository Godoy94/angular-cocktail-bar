import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  Cocktail,
  CocktailDbRawDrink,
  CocktailDbResponse,
  CocktailIngredient,
} from '../models/cocktail.models';

export const COCKTAIL_DB_BASE = 'https://www.thecocktaildb.com/api/json/v1/1';

@Injectable({
  providedIn: 'root',
})
export class CocktailApiService {
  private readonly http = inject(HttpClient);

  searchByName(query: string): Observable<Cocktail[]> {
    const params = new HttpParams().set('s', query.trim());
    return this.http
      .get<CocktailDbResponse>(`${COCKTAIL_DB_BASE}/search.php`, { params })
      .pipe(map((res) => (res.drinks ?? []).map((raw) => this.normalizeDrink(raw, false))));
  }

  getNonAlcoholic(): Observable<Cocktail[]> {
    const params = new HttpParams().set('a', 'Non_Alcoholic');
    return this.http
      .get<CocktailDbResponse>(`${COCKTAIL_DB_BASE}/filter.php`, { params })
      .pipe(map((res) => (res.drinks ?? []).map((raw) => this.normalizeDrink(raw, true))));
  }

  getRandomCocktail(): Observable<Cocktail | null> {
    return this.http
      .get<CocktailDbResponse>(`${COCKTAIL_DB_BASE}/random.php`)
      .pipe(
        map((res) => {
          const first = res.drinks?.[0];
          return first ? this.normalizeDrink(first, false) : null;
        })
      );
  }

  lookupById(id: string): Observable<Cocktail | null> {
    const params = new HttpParams().set('i', id.trim());
    return this.http
      .get<CocktailDbResponse>(`${COCKTAIL_DB_BASE}/lookup.php`, { params })
      .pipe(
        map((res) => {
          const first = res.drinks?.[0];
          return first ? this.normalizeDrink(first, false) : null;
        })
      );
  }

  private normalizeDrink(raw: CocktailDbRawDrink, isSummaryOnly: boolean): Cocktail {
    const ingredients: CocktailIngredient[] = [];
    for (let i = 1; i <= 15; i++) {
      const ing = (raw[`strIngredient${i}`] ?? '').trim();
      if (!ing) continue;
      const measure = (raw[`strMeasure${i}`] ?? '').trim() || 'A gosto';
      ingredients.push({ name: ing, measure });
    }

    const tags = (raw.strTags ?? '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    return {
      id: raw.idDrink,
      name: (raw.strDrink || '').trim(),
      thumbnail: (raw.strDrinkThumb ?? '').trim(),
      category: (raw.strCategory ?? '').trim() || (isSummaryOnly ? 'Sem Álcool' : 'Coquetel'),
      alcoholic: (raw.strAlcoholic ?? '').trim() || (isSummaryOnly ? 'Non alcoholic' : 'Alcoholic'),
      glass: (raw.strGlass ?? '').trim() || 'Taça clássica',
      instructions: (raw.strInstructions ?? '').trim(),
      iba: raw.strIBA?.trim() || null,
      tags,
      ingredients,
      isSummaryOnly,
    };
  }
}
