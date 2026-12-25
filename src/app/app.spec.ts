import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { App } from './app';
import { COCKTAIL_DB_BASE } from './services/cocktail-api.service';
import { CocktailDbRawDrink } from './models/cocktail.models';

const sampleDrinks: CocktailDbRawDrink[] = [
  {
    idDrink: '11007',
    strDrink: 'Margarita',
    strDrinkThumb: 'https://example.com/margarita.jpg',
    strCategory: 'Ordinary Drink',
    strAlcoholic: 'Alcoholic',
    strGlass: 'Cocktail glass',
    strInstructions: 'Rub rim with lime and shake.',
    strIngredient1: 'Tequila',
    strMeasure1: '1 1/2 oz',
    strIngredient2: 'Triple sec',
    strMeasure2: '1/2 oz',
  },
  {
    idDrink: '11118',
    strDrink: 'Blue Margarita',
    strDrinkThumb: 'https://example.com/blue.jpg',
    strCategory: 'Ordinary Drink',
    strAlcoholic: 'Alcoholic',
    strGlass: 'Cocktail glass',
    strInstructions: 'Shake with blue curacao.',
    strIngredient1: 'Tequila',
    strMeasure1: '1 1/2 oz',
    strIngredient2: 'Blue Curacao',
    strMeasure2: '1 oz',
  },
];

describe('App (Carta de Drinks)', () => {
  let fixture: ComponentFixture<App>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('loads default margarita search on init and renders cards', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.skeleton-card').length).toBe(6);

    const req = httpMock.expectOne(
      (r) => r.url === `${COCKTAIL_DB_BASE}/search.php` && r.params.get('s') === 'margarita'
    );
    req.flush({ drinks: sampleDrinks });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('app-cocktail-card').length).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('Margarita');
    expect(fixture.nativeElement.textContent).toContain('Blue Margarita');
  });

  it('handles API error and retries cleanly', () => {
    fixture.detectChanges();
    httpMock
      .expectOne((r) => r.url === `${COCKTAIL_DB_BASE}/search.php`)
      .flush('Error', { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Erro ao buscar receitas');

    const retryBtn = fixture.nativeElement.querySelector('.state-box .search-btn') as HTMLButtonElement;
    retryBtn.click();
    fixture.detectChanges();

    httpMock
      .expectOne((r) => r.url === `${COCKTAIL_DB_BASE}/search.php`)
      .flush({ drinks: sampleDrinks });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('app-cocktail-card').length).toBe(2);
  });

  it('shows empty state when no drinks match and allows resetting filters', () => {
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === `${COCKTAIL_DB_BASE}/search.php`).flush({ drinks: null });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Nenhum drink encontrado');

    const resetBtn = fixture.nativeElement.querySelector('.state-box .search-btn') as HTMLButtonElement;
    resetBtn.click();
    fixture.detectChanges();

    httpMock
      .expectOne((r) => r.url === `${COCKTAIL_DB_BASE}/search.php`)
      .flush({ drinks: sampleDrinks });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('app-cocktail-card').length).toBe(2);
  });

  it('switches to Non_Alcoholic endpoint and loads full recipe via lookup on detail click', () => {
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === `${COCKTAIL_DB_BASE}/search.php`).flush({ drinks: sampleDrinks });
    fixture.detectChanges();

    fixture.componentInstance.setAlcoholicFilter('non_alcoholic');
    fixture.detectChanges();

    const filterReq = httpMock.expectOne(
      (r) => r.url === `${COCKTAIL_DB_BASE}/filter.php` && r.params.get('a') === 'Non_Alcoholic'
    );
    filterReq.flush({
      drinks: [{ idDrink: '12560', strDrink: 'Afterglow', strDrinkThumb: 'https://example.com/a.jpg' }],
    });
    fixture.detectChanges();

    const detailBtn = fixture.nativeElement.querySelector('.detail-btn') as HTMLButtonElement;
    detailBtn.click();
    fixture.detectChanges();

    const lookupReq = httpMock.expectOne(
      (r) => r.url === `${COCKTAIL_DB_BASE}/lookup.php` && r.params.get('i') === '12560'
    );
    lookupReq.flush({
      drinks: [
        {
          idDrink: '12560',
          strDrink: 'Afterglow',
          strDrinkThumb: 'https://example.com/a.jpg',
          strCategory: 'Cocktail',
          strAlcoholic: 'Non alcoholic',
          strGlass: 'Highball Glass',
          strInstructions: 'Mix juices over ice.',
          strIngredient1: 'Orange juice',
          strMeasure1: '4 parts',
        },
      ],
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-cocktail-modal')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Orange juice');
  });

  it('opens random cocktail modal when clicking Drink aleatório', () => {
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === `${COCKTAIL_DB_BASE}/search.php`).flush({ drinks: sampleDrinks });
    fixture.detectChanges();

    const randomBtn = fixture.nativeElement.querySelector('.random-btn') as HTMLButtonElement;
    randomBtn.click();
    fixture.detectChanges();

    const randomReq = httpMock.expectOne(`${COCKTAIL_DB_BASE}/random.php`);
    randomReq.flush({ drinks: [sampleDrinks[0]] });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-cocktail-modal')).not.toBeNull();
    expect(fixture.componentInstance.selectedCocktail()?.name).toBe('Margarita');
  });

  it('supports quick search chips and custom form search', () => {
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === `${COCKTAIL_DB_BASE}/search.php`).flush({ drinks: sampleDrinks });
    fixture.detectChanges();

    fixture.componentInstance.applyQuickSearch('negroni');
    const quickReq = httpMock.expectOne(
      (r) => r.url === `${COCKTAIL_DB_BASE}/search.php` && r.params.get('s') === 'negroni'
    );
    quickReq.flush({ drinks: [sampleDrinks[0]] });
    fixture.detectChanges();

    expect(fixture.componentInstance.searchQuery()).toBe('negroni');
  });

  it('saves drinks to Minha Carta and adds ingredients to Lista de Compras', () => {
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === `${COCKTAIL_DB_BASE}/search.php`).flush({ drinks: sampleDrinks });
    fixture.detectChanges();

    const firstDrink = fixture.componentInstance.cocktails()[0];
    fixture.componentInstance.onToggleMenu(firstDrink);
    fixture.componentInstance.onAddAllShopping(firstDrink);
    fixture.detectChanges();

    fixture.componentInstance.setTab('menu');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Minha Carta do Bar (1)');

    fixture.componentInstance.setTab('shopping');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.shopping-item').length).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('Tequila');
  });

  it('shows empty states on Minha Carta and Lista de Compras when empty', () => {
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === `${COCKTAIL_DB_BASE}/search.php`).flush({ drinks: sampleDrinks });
    fixture.detectChanges();

    fixture.componentInstance.setTab('menu');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Sua carta pessoal está vazia');

    fixture.componentInstance.setTab('shopping');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nenhum ingrediente na lista');
  });

  it('closes modal when closeModal is called', () => {
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === `${COCKTAIL_DB_BASE}/search.php`).flush({ drinks: sampleDrinks });
    fixture.detectChanges();

    fixture.componentInstance.openDetails(fixture.componentInstance.cocktails()[0]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-cocktail-modal')).not.toBeNull();

    fixture.componentInstance.closeModal();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-cocktail-modal')).toBeNull();
  });
});
