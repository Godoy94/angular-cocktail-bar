import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {
  COCKTAIL_DB_BASE,
  CocktailApiService,
} from './cocktail-api.service';
import { Cocktail, CocktailDbRawDrink } from '../models/cocktail.models';

const rawMargarita: CocktailDbRawDrink = {
  idDrink: '11007',
  strDrink: 'Margarita',
  strDrinkThumb: 'https://example.com/margarita.jpg',
  strCategory: 'Ordinary Drink',
  strAlcoholic: 'Alcoholic',
  strGlass: 'Cocktail glass',
  strInstructions: 'Shake with ice and strain.',
  strIBA: 'Contemporary Classics',
  strTags: 'IBA, Classic',
  strIngredient1: 'Tequila',
  strMeasure1: '1 1/2 oz',
  strIngredient2: 'Triple sec',
  strMeasure2: '1/2 oz',
  strIngredient3: 'Lime juice',
  strMeasure3: '',
  strIngredient4: null,
};

describe('CocktailApiService', () => {
  let service: CocktailApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CocktailApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('searches cocktails by name and normalizes ingredients and measures', () => {
    let result: Cocktail[] = [];
    service.searchByName('margarita').subscribe((d) => (result = d));

    const req = httpMock.expectOne(
      (r) => r.url === `${COCKTAIL_DB_BASE}/search.php` && r.params.get('s') === 'margarita'
    );
    req.flush({ drinks: [rawMargarita] });

    expect(result.length).toBe(1);
    expect(result[0].name).toBe('Margarita');
    expect(result[0].ingredients).toEqual([
      { name: 'Tequila', measure: '1 1/2 oz' },
      { name: 'Triple sec', measure: '1/2 oz' },
      { name: 'Lime juice', measure: 'A gosto' },
    ]);
    expect(result[0].tags).toEqual(['IBA', 'Classic']);
    expect(result[0].isSummaryOnly).toBe(false);
  });

  it('returns empty array when search returns null drinks', () => {
    let result: Cocktail[] = [];
    service.searchByName('zzzz').subscribe((d) => (result = d));

    const req = httpMock.expectOne((r) => r.url === `${COCKTAIL_DB_BASE}/search.php`);
    req.flush({ drinks: null });
    expect(result).toEqual([]);
  });

  it('fetches non-alcoholic drinks marked as summary only', () => {
    let result: Cocktail[] = [];
    service.getNonAlcoholic().subscribe((d) => (result = d));

    const req = httpMock.expectOne(
      (r) => r.url === `${COCKTAIL_DB_BASE}/filter.php` && r.params.get('a') === 'Non_Alcoholic'
    );
    req.flush({
      drinks: [{ idDrink: '12560', strDrink: 'Afterglow', strDrinkThumb: 'https://example.com/a.jpg' }],
    });

    expect(result.length).toBe(1);
    expect(result[0].isSummaryOnly).toBe(true);
    expect(result[0].alcoholic).toBe('Non alcoholic');
  });

  it('fetches a random cocktail', () => {
    const received: (Cocktail | null)[] = [];
    service.getRandomCocktail().subscribe((d) => received.push(d));

    const req = httpMock.expectOne(`${COCKTAIL_DB_BASE}/random.php`);
    req.flush({ drinks: [rawMargarita] });

    expect(received[0]?.id).toBe('11007');
  });

  it('returns null when random endpoint returns empty response', () => {
    const received: (Cocktail | null)[] = [];
    service.getRandomCocktail().subscribe((d) => received.push(d));

    const req = httpMock.expectOne(`${COCKTAIL_DB_BASE}/random.php`);
    req.flush({ drinks: null });

    expect(received[0]).toBeNull();
  });

  it('looks up full cocktail details by id', () => {
    const received: (Cocktail | null)[] = [];
    service.lookupById('11007').subscribe((d) => received.push(d));

    const req = httpMock.expectOne(
      (r) => r.url === `${COCKTAIL_DB_BASE}/lookup.php` && r.params.get('i') === '11007'
    );
    req.flush({ drinks: [rawMargarita] });

    expect(received[0]?.name).toBe('Margarita');
    expect(received[0]?.isSummaryOnly).toBe(false);
  });

  it('returns null when lookup finds no drink', () => {
    const received: (Cocktail | null)[] = [];
    service.lookupById('999999').subscribe((d) => received.push(d));

    const req = httpMock.expectOne((r) => r.url === `${COCKTAIL_DB_BASE}/lookup.php`);
    req.flush({ drinks: null });

    expect(received[0]).toBeNull();
  });

  it('propagates HTTP error', () => {
    let failed = false;
    service.searchByName('mojito').subscribe({ error: () => (failed = true) });

    const req = httpMock.expectOne((r) => r.url === `${COCKTAIL_DB_BASE}/search.php`);
    req.flush('Error', { status: 500, statusText: 'Server Error' });
    expect(failed).toBe(true);
  });
});
