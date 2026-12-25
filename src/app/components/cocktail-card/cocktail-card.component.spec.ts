import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CocktailCardComponent } from './cocktail-card.component';
import { Cocktail } from '../../models/cocktail.models';

const sampleDrink: Cocktail = {
  id: '11000',
  name: 'Mojito',
  thumbnail: '',
  category: 'Cocktail',
  alcoholic: 'Alcoholic',
  glass: 'Highball glass',
  instructions: 'Muddle mint and lime.',
  iba: 'Contemporary Classics',
  tags: [],
  ingredients: [
    { name: 'Light rum', measure: '2 oz' },
    { name: 'Mint', measure: '6 leaves' },
  ],
  isSummaryOnly: false,
};

describe('CocktailCardComponent', () => {
  let fixture: ComponentFixture<CocktailCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CocktailCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CocktailCardComponent);
    fixture.componentRef.setInput('cocktail', sampleDrink);
    fixture.detectChanges();
  });

  it('renders drink name, category, glass and ingredient preview', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Mojito');
    expect(text).toContain('Cocktail');
    expect(text).toContain('Highball glass');
    expect(text).toContain('Light rum, Mint');
    expect(text).toContain('Alcoólico');
  });

  it('shows Sem Álcool badge for non-alcoholic drink', () => {
    fixture.componentRef.setInput('cocktail', {
      ...sampleDrink,
      alcoholic: 'Non alcoholic',
      ingredients: [],
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Sem Álcool');
  });

  it('emits detailsRequested and menuToggled events', () => {
    const details: Cocktail[] = [];
    const toggled: Cocktail[] = [];
    fixture.componentInstance.detailsRequested.subscribe((c) => details.push(c));
    fixture.componentInstance.menuToggled.subscribe((c) => toggled.push(c));

    (fixture.nativeElement.querySelector('.detail-btn') as HTMLButtonElement).click();
    (fixture.nativeElement.querySelector('.save-btn') as HTMLButtonElement).click();

    expect(details).toEqual([sampleDrink]);
    expect(toggled).toEqual([sampleDrink]);
  });

  it('reflects saved state on heart button', () => {
    fixture.componentRef.setInput('isSaved', true);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('.save-btn') as HTMLButtonElement;
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.textContent?.trim()).toBe('♥');
  });
});
