import { Component, input, output } from '@angular/core';
import { Cocktail, CocktailIngredient } from '../../models/cocktail.models';

@Component({
  selector: 'app-cocktail-modal',
  standalone: true,
  template: `
    <div
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      [attr.aria-label]="'Receita do drink ' + (cocktail()?.name ?? '')"
    >
      <div class="modal-panel">
        <div class="modal-header">
          <div>
            <span class="modal-kicker">RECEITA OFICIAL • THE COCKTAIL DB</span>
            <h2>{{ cocktail()?.name ?? 'Carregando receita...' }}</h2>
          </div>
          <button
            type="button"
            class="close-btn"
            aria-label="Fechar detalhes da receita"
            (click)="closed.emit()"
          >
            ✕
          </button>
        </div>

        @if (loading()) {
          <p class="modal-loading" aria-live="polite">
            Buscando ingredientes e modo de preparo...
          </p>
        } @else if (cocktail(); as drink) {
          <div class="modal-content">
            <div class="modal-hero">
              @if (drink.thumbnail) {
                <img [src]="drink.thumbnail" [alt]="'Foto do drink ' + drink.name" />
              }
              <div class="modal-meta">
                <div class="badges">
                  <span class="badge">{{ drink.category }}</span>
                  <span class="badge badge--accent">{{ drink.alcoholic }}</span>
                  <span class="badge">Taça: {{ drink.glass }}</span>
                  @if (drink.iba) {
                    <span class="badge badge--mint">IBA: {{ drink.iba }}</span>
                  }
                </div>

                <div class="modal-actions">
                  <button
                    type="button"
                    class="primary-btn"
                    (click)="menuToggled.emit(drink)"
                  >
                    {{ isSaved() ? '♥ Remover da minha Carta' : '♡ Salvar na minha Carta' }}
                  </button>
                  <button
                    type="button"
                    class="secondary-btn"
                    (click)="addAllShopping.emit(drink)"
                  >
                    + Adicionar todos à lista de compras
                  </button>
                </div>
              </div>
            </div>

            <section aria-label="Tabela de ingredientes e medidas">
              <h3>Ingredientes e Medidas</h3>
              <table class="ingredients-table">
                <thead>
                  <tr>
                    <th scope="col">Ingrediente</th>
                    <th scope="col">Medida</th>
                    <th scope="col">Lista</th>
                  </tr>
                </thead>
                <tbody>
                  @for (item of drink.ingredients; track item.name) {
                    <tr>
                      <td>{{ item.name }}</td>
                      <td>{{ item.measure }}</td>
                      <td>
                        <button
                          type="button"
                          class="mini-btn"
                          (click)="addIngredient.emit({ ingredient: item, drinkName: drink.name })"
                        >
                          + Compras
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </section>

            <section aria-label="Modo de preparo">
              <h3>Modo de Preparo</h3>
              <p class="instructions">
                {{ drink.instructions || 'Instruções não informadas pela API.' }}
              </p>
            </section>
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    .modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 50;
      background: rgba(8, 6, 8, 0.78);
      backdrop-filter: blur(6px);
      display: grid;
      place-items: center;
      padding: 1rem;
      overflow-y: auto;
    }

    .modal-panel {
      width: min(760px, 100%);
      max-height: 90vh;
      overflow-y: auto;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 1.35rem;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      border-bottom: 1px solid var(--border);
      padding-bottom: 0.9rem;
      margin-bottom: 1.1rem;
    }

    .modal-kicker {
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: var(--accent);
    }

    .modal-header h2 {
      margin: 0.25rem 0 0;
      font-size: 1.45rem;
    }

    .close-btn {
      background: var(--surface-elevated);
      border: 1px solid var(--border);
      color: var(--text);
      width: 36px;
      height: 36px;
      border-radius: 10px;
      cursor: pointer;
    }

    .modal-loading {
      color: var(--text-muted);
      padding: 1.5rem 0;
      text-align: center;
    }

    .modal-content {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .modal-hero {
      display: grid;
      grid-template-columns: 180px 1fr;
      gap: 1.1rem;
      align-items: start;
    }

    @media (max-width: 600px) {
      .modal-hero {
        grid-template-columns: 1fr;
      }
    }

    .modal-hero img {
      width: 100%;
      border-radius: 12px;
      border: 1px solid var(--border);
      object-fit: cover;
      aspect-ratio: 1 / 1;
    }

    .badges {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
      margin-bottom: 1rem;
    }

    .badge {
      font-size: 0.78rem;
      padding: 0.25rem 0.65rem;
      border-radius: 999px;
      background: var(--surface-elevated);
      border: 1px solid var(--border);
      color: var(--text-muted);
    }

    .badge--accent {
      color: var(--accent-hover);
      background: var(--accent-soft);
      border-color: rgba(229, 122, 85, 0.4);
    }

    .badge--mint {
      color: var(--mint);
      background: var(--mint-soft);
      border-color: rgba(52, 211, 153, 0.4);
    }

    .modal-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
    }

    .primary-btn {
      background: var(--accent);
      color: #141013;
      border: none;
      border-radius: 10px;
      padding: 0.6rem 1rem;
      font-weight: 700;
      cursor: pointer;
    }

    .secondary-btn {
      background: var(--surface-elevated);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 0.6rem 1rem;
      font-weight: 600;
      cursor: pointer;
    }

    h3 {
      margin: 0 0 0.65rem;
      font-size: 1.05rem;
    }

    .ingredients-table {
      width: 100%;
      border-collapse: collapse;
      background: rgba(20, 16, 19, 0.55);
      border: 1px solid var(--border);
      border-radius: 10px;
      overflow: hidden;
    }

    .ingredients-table th,
    .ingredients-table td {
      text-align: left;
      padding: 0.6rem 0.75rem;
      border-bottom: 1px solid var(--border);
      font-size: 0.9rem;
    }

    .ingredients-table th {
      color: var(--text-muted);
      font-weight: 600;
      background: var(--surface-elevated);
    }

    .mini-btn {
      background: var(--mint-soft);
      border: 1px solid rgba(52, 211, 153, 0.4);
      color: var(--mint);
      border-radius: 7px;
      padding: 0.25rem 0.55rem;
      font-size: 0.78rem;
      font-weight: 600;
      cursor: pointer;
    }

    .instructions {
      margin: 0;
      line-height: 1.65;
      color: #e5dce3;
      background: rgba(20, 16, 19, 0.55);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 0.95rem;
    }
  `,
})
export class CocktailModalComponent {
  readonly cocktail = input<Cocktail | null>(null);
  readonly loading = input(false);
  readonly isSaved = input(false);

  readonly closed = output<void>();
  readonly menuToggled = output<Cocktail>();
  readonly addAllShopping = output<Cocktail>();
  readonly addIngredient = output<{
    ingredient: CocktailIngredient;
    drinkName: string;
  }>();
}
