import { Component, input, output } from '@angular/core';
import { Cocktail } from '../../models/cocktail.models';

@Component({
  selector: 'app-cocktail-card',
  standalone: true,
  template: `
    <article class="drink-card" [attr.aria-label]="'Drink ' + cocktail().name">
      <div class="drink-card__media">
        @if (cocktail().thumbnail) {
          <img
            [src]="cocktail().thumbnail"
            [alt]="'Foto do drink ' + cocktail().name"
            loading="lazy"
          />
        } @else {
          <div class="drink-card__placeholder" aria-hidden="true">🍸</div>
        }
        <span
          class="drink-card__pill"
          [class.drink-card__pill--zero]="isNonAlcoholic()"
        >
          {{ isNonAlcoholic() ? 'Sem Álcool' : 'Alcoólico' }}
        </span>
      </div>

      <div class="drink-card__body">
        <div class="drink-card__header">
          <h3>{{ cocktail().name }}</h3>
          <button
            type="button"
            class="save-btn"
            [class.save-btn--saved]="isSaved()"
            [attr.aria-label]="isSaved() ? 'Remover da carta pessoal' : 'Salvar na carta pessoal'"
            [attr.aria-pressed]="isSaved()"
            (click)="menuToggled.emit(cocktail())"
          >
            {{ isSaved() ? '♥' : '♡' }}
          </button>
        </div>

        <p class="drink-card__meta">
          {{ cocktail().category }} • {{ cocktail().glass }}
        </p>

        @if (cocktail().ingredients.length > 0) {
          <p class="drink-card__ingredients">
            {{ cocktail().ingredients.length }} ingredientes:
            {{ previewIngredients() }}
          </p>
        } @else {
          <p class="drink-card__ingredients">
            Clique em ver receita para conferir ingredientes e medidas.
          </p>
        }

        <button
          type="button"
          class="detail-btn"
          (click)="detailsRequested.emit(cocktail())"
        >
          Ver receita completa
        </button>
      </div>
    </article>
  `,
  styles: `
    .drink-card {
      background: rgba(29, 23, 28, 0.92);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: transform 0.16s ease, border-color 0.16s ease;
    }

    .drink-card:hover {
      transform: translateY(-2px);
      border-color: rgba(229, 122, 85, 0.6);
    }

    .drink-card__media {
      position: relative;
      aspect-ratio: 16 / 10;
      background: #231b21;
      overflow: hidden;
    }

    .drink-card__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .drink-card__placeholder {
      width: 100%;
      height: 100%;
      display: grid;
      place-items: center;
      font-size: 2.5rem;
    }

    .drink-card__pill {
      position: absolute;
      top: 0.7rem;
      left: 0.7rem;
      padding: 0.22rem 0.6rem;
      border-radius: 999px;
      font-size: 0.73rem;
      font-weight: 700;
      background: rgba(20, 16, 19, 0.85);
      color: var(--accent-hover);
      border: 1px solid rgba(229, 122, 85, 0.45);
    }

    .drink-card__pill--zero {
      color: var(--mint);
      border-color: rgba(52, 211, 153, 0.45);
    }

    .drink-card__body {
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
      flex: 1;
    }

    .drink-card__header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.5rem;
    }

    .drink-card__header h3 {
      margin: 0;
      font-size: 1.04rem;
      line-height: 1.3;
    }

    .save-btn {
      background: transparent;
      border: 1px solid var(--border);
      color: var(--text-muted);
      width: 34px;
      height: 34px;
      border-radius: 9px;
      cursor: pointer;
      font-size: 1.05rem;
      flex-shrink: 0;
    }

    .save-btn--saved {
      background: var(--accent-soft);
      border-color: var(--accent);
      color: var(--accent-hover);
    }

    .drink-card__meta {
      margin: 0;
      font-size: 0.82rem;
      color: var(--text-muted);
    }

    .drink-card__ingredients {
      margin: 0;
      font-size: 0.84rem;
      color: #d9ced6;
      line-height: 1.45;
    }

    .detail-btn {
      margin-top: auto;
      width: 100%;
      padding: 0.62rem 0.9rem;
      border-radius: 10px;
      border: 1px solid rgba(229, 122, 85, 0.45);
      background: var(--accent-soft);
      color: var(--accent-hover);
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease;
    }

    .detail-btn:hover {
      background: var(--accent);
      color: #141013;
    }
  `,
})
export class CocktailCardComponent {
  readonly cocktail = input.required<Cocktail>();
  readonly isSaved = input(false);

  readonly detailsRequested = output<Cocktail>();
  readonly menuToggled = output<Cocktail>();

  isNonAlcoholic(): boolean {
    return this.cocktail().alcoholic.toLowerCase().includes('non');
  }

  previewIngredients(): string {
    return this.cocktail()
      .ingredients.slice(0, 3)
      .map((i) => i.name)
      .join(', ');
  }
}
