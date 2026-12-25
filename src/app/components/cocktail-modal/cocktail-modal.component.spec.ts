import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CocktailModalComponent } from './cocktail-modal.component';
import { Cocktail } from '../../models/cocktail.models';

const negroni: Cocktail = {
  id: '11003',
  name: 'Negroni',
  thumbnail: 'https://example.com/negroni.jpg',
  category: 'Ordinary Drink',
  alcoholic: 'Alcoholic',
  glass: 'Old-fashioned glass',
  instructions: 'Stir into glass over ice, garnish and serve.',
  iba: 'Unforgettables',
  tags: ['IBA'],
  ingredients: [
    { name: 'Gin', measure: '1 oz' },
    { name: 'Campari', measure: '1 oz' },
    { name: 'Sweet Vermouth', measure: '1 oz' },
  ],
  isSummaryOnly: false,
};

describe('CocktailModalComponent', () => {
  let fixture: ComponentFixture<CocktailModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CocktailModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CocktailModalComponent);
    fixture.componentRef.setInput('cocktail', negroni);
    fixture.detectChanges();
  });

  it('renders structured ingredients table and instructions', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Negroni');
    expect(el.textContent).toContain('Gin');
    expect(el.textContent).toContain('Campari');
    expect(el.textContent).toContain('Sweet Vermouth');
    expect(el.textContent).toContain('Stir into glass over ice');
    expect(el.querySelectorAll('tbody tr').length).toBe(3);
  });

  it('shows loading state while fetching full details', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Buscando ingredientes');
  });

  it('emits addAllShopping, addIngredient, menuToggled and closed', () => {
    let closed = false;
    let savedDrink: Cocktail | undefined;
    let bulkDrink: Cocktail | undefined;
    let singleName = '';

    fixture.componentInstance.closed.subscribe(() => (closed = true));
    fixture.componentInstance.menuToggled.subscribe((d) => (savedDrink = d));
    fixture.componentInstance.addAllShopping.subscribe((d) => (bulkDrink = d));
    fixture.componentInstance.addIngredient.subscribe((p) => (singleName = p.ingredient.name));

    (fixture.nativeElement.querySelector('.primary-btn') as HTMLButtonElement).click();
    (fixture.nativeElement.querySelector('.secondary-btn') as HTMLButtonElement).click();
    (fixture.nativeElement.querySelector('.mini-btn') as HTMLButtonElement).click();
    (fixture.nativeElement.querySelector('.close-btn') as HTMLButtonElement).click();

    expect(savedDrink?.id).toBe('11003');
    expect(bulkDrink?.id).toBe('11003');
    expect(singleName).toBe('Gin');
    expect(closed).toBe(true);
  });
});
