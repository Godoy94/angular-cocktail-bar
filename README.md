# Carta de Drinks

Explorador de receitas de coquetéis em **Angular 22.3.4** consumindo a API pública **The Cocktail DB** (sem chave de API), com busca por nome, filtro de drinks alcoólicos e sem álcool, sorteio de drink aleatório, modal estruturado de ingredientes e medidas, carta pessoal de bar e lista de compras persistida em `localStorage`.

![Captura de tela da Carta de Drinks](docs/screenshot.png)

## Funcionalidades

- **Exploração de receitas**: busca por nome (iniciando com `margarita` em destaque) e chips rápidos de clássicos (*Margarita*, *Mojito*, *Negroni*, *Martini*, *Daiquiri*).
- **Filtro Alcoólicos / Sem Álcool**: alternância rápida entre todos os resultados, apenas alcoólicos ou catálogo completo sem álcool via `/filter.php?a=Non_Alcoholic`.
- **Drink aleatório**: botão dedicado que consulta `/random.php` e abre imediatamente a receita sorteada.
- **Modal de receita completa**: foto, categoria, tipo de taça, tabela estruturada de **Ingrediente + Medida** e modo de preparo (com busca automática via `/lookup.php?i=...` para itens resumidos).
- **Minha Carta do Bar + Lista de Compras**: salve seus coquetéis favoritos e envie ingredientes individuais ou completos para um checklist de compras persistido em `localStorage`.
- **Estados completos**: skeleton de carregamento, erro com botão de nova tentativa e estado vazio com limpeza de filtros.

## API pública consumida

- **The Cocktail DB** — `https://www.thecocktaildb.com/api/json/v1/1/` (`search.php`, `filter.php`, `random.php`, `lookup.php`), pública e sem chave.

## Stack técnica

- **Angular 22.3.4** (componentes standalone, Signals, `@if`/`@for`, `HttpClient`)
- **TypeScript 6** (modo estrito)
- **Vitest + jsdom** (`@angular/build:unit-test`) com `provideHttpClientTesting()`
- **ESLint + angular-eslint**
- **GitHub Actions** (CI em Node 22)

## Estrutura de pastas

```text
src/
├── app/
│   ├── components/
│   │   ├── cocktail-card/    # Cartão de coquetel com prévia de ingredientes
│   │   └── cocktail-modal/   # Modal detalhado com tabela de ingredientes e preparo
│   ├── models/               # Interfaces de drinks, ingredientes e lista de compras
│   ├── services/             # CocktailApiService e BarStorageService (localStorage)
│   ├── app.ts                # Componente raiz com Signals, filtros e abas
│   ├── app.html              # Template acessível em pt-BR
│   └── app.scss              # Estilização responsiva
├── styles.scss
└── main.ts
```

## Como executar localmente

```bash
# Instalar dependências
npm install

# Servidor de desenvolvimento
npm start

# Lint
npm run lint

# Testes unitários e de componente (Vitest)
npm test

# Build de produção
npm run build
```
