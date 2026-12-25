import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import {
  AlcoholicFilter,
  AppTab,
  Cocktail,
  CocktailIngredient,
  QUICK_SEARCHES,
} from './models/cocktail.models';
import { CocktailApiService } from './services/cocktail-api.service';
import { BarStorageService } from './services/bar-storage.service';
import { CocktailCardComponent } from './components/cocktail-card/cocktail-card.component';
import { CocktailModalComponent } from './components/cocktail-modal/cocktail-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CocktailCardComponent, CocktailModalComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit, OnDestroy {
  private readonly api = inject(CocktailApiService);
  readonly storage = inject(BarStorageService);

  readonly quickSearches = QUICK_SEARCHES;

  readonly searchQuery = signal('margarita');
  readonly alcoholicFilter = signal<AlcoholicFilter>('all');
  readonly activeTab = signal<AppTab>('explore');

  readonly cocktails = signal<Cocktail[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly modalOpen = signal(false);
  readonly modalLoading = signal(false);
  readonly selectedCocktail = signal<Cocktail | null>(null);
  readonly toastMessage = signal<string | null>(null);

  readonly filteredCocktails = computed(() => {
    const list = this.cocktails();
    const filter = this.alcoholicFilter();
    const query = this.searchQuery().trim().toLowerCase();

    if (filter === 'alcoholic') {
      return list.filter((c) => !c.alcoholic.toLowerCase().includes('non'));
    }
    if (filter === 'non_alcoholic' && query) {
      return list.filter((c) => c.name.toLowerCase().includes(query));
    }
    return list;
  });

  private listSub?: Subscription;
  private detailSub?: Subscription;

  ngOnInit(): void {
    this.loadCocktails();
  }

  ngOnDestroy(): void {
    this.listSub?.unsubscribe();
    this.detailSub?.unsubscribe();
  }

  loadCocktails(): void {
    this.listSub?.unsubscribe();
    this.loading.set(true);
    this.errorMessage.set(null);

    const request$ =
      this.alcoholicFilter() === 'non_alcoholic'
        ? this.api.getNonAlcoholic()
        : this.api.searchByName(this.searchQuery().trim() || 'margarita');

    this.listSub = request$.subscribe({
      next: (drinks) => {
        this.cocktails.set(drinks);
        this.loading.set(false);
      },
      error: () => {
        this.cocktails.set([]);
        this.loading.set(false);
        this.errorMessage.set(
          'Não foi possível consultar a API The Cocktail DB. Verifique sua conexão e tente novamente.'
        );
      },
    });
  }

  onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  onSearchSubmit(event: Event): void {
    event.preventDefault();
    this.activeTab.set('explore');
    if (this.alcoholicFilter() === 'non_alcoholic') {
      return;
    }
    this.loadCocktails();
  }

  applyQuickSearch(term: string): void {
    this.activeTab.set('explore');
    this.alcoholicFilter.set('all');
    this.searchQuery.set(term);
    this.loadCocktails();
  }

  setAlcoholicFilter(filter: AlcoholicFilter): void {
    this.activeTab.set('explore');
    const prev = this.alcoholicFilter();
    this.alcoholicFilter.set(filter);

    if (filter === 'non_alcoholic') {
      this.searchQuery.set('');
      this.loadCocktails();
    } else if (prev === 'non_alcoholic') {
      if (!this.searchQuery().trim()) {
        this.searchQuery.set('margarita');
      }
      this.loadCocktails();
    }
  }

  resetFilters(): void {
    this.activeTab.set('explore');
    this.alcoholicFilter.set('all');
    this.searchQuery.set('margarita');
    this.loadCocktails();
  }

  setTab(tab: AppTab): void {
    this.activeTab.set(tab);
  }

  openRandomCocktail(): void {
    this.detailSub?.unsubscribe();
    this.modalOpen.set(true);
    this.modalLoading.set(true);
    this.selectedCocktail.set(null);

    this.detailSub = this.api.getRandomCocktail().subscribe({
      next: (drink) => {
        this.selectedCocktail.set(drink);
        this.modalLoading.set(false);
      },
      error: () => {
        this.modalLoading.set(false);
        this.modalOpen.set(false);
        this.errorMessage.set('Não foi possível sortear um drink aleatório agora.');
      },
    });
  }

  openDetails(cocktail: Cocktail): void {
    this.detailSub?.unsubscribe();
    this.modalOpen.set(true);

    if (!cocktail.isSummaryOnly && cocktail.ingredients.length > 0) {
      this.selectedCocktail.set(cocktail);
      this.modalLoading.set(false);
      return;
    }

    this.modalLoading.set(true);
    this.selectedCocktail.set(cocktail);

    this.detailSub = this.api.lookupById(cocktail.id).subscribe({
      next: (fullDrink) => {
        if (fullDrink) {
          this.selectedCocktail.set(fullDrink);
        }
        this.modalLoading.set(false);
      },
      error: () => {
        this.modalLoading.set(false);
        this.showToast('Falha ao carregar os detalhes completos deste drink.');
      },
    });
  }

  closeModal(): void {
    this.modalOpen.set(false);
    this.selectedCocktail.set(null);
  }

  onToggleMenu(cocktail: Cocktail): void {
    const added = this.storage.toggleMenu(cocktail);
    this.showToast(
      added
        ? `"${cocktail.name}" salvo na sua Carta do Bar.`
        : `"${cocktail.name}" removido da sua Carta do Bar.`
    );
  }

  onAddIngredient(payload: { ingredient: CocktailIngredient; drinkName: string }): void {
    const added = this.storage.addIngredientToShopping(
      payload.ingredient,
      payload.drinkName
    );
    this.showToast(
      added
        ? `Ingrediente "${payload.ingredient.name}" adicionado à lista de compras.`
        : `"${payload.ingredient.name}" já está na lista para este drink.`
    );
  }

  onAddAllShopping(cocktail: Cocktail): void {
    const count = this.storage.addAllIngredients(cocktail);
    this.showToast(
      count > 0
        ? `${count} ingrediente(s) de "${cocktail.name}" adicionados à lista de compras.`
        : 'Todos os ingredientes deste drink já estão na sua lista.'
    );
  }

  private showToast(message: string): void {
    this.toastMessage.set(message);
  }
}
