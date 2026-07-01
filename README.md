# Insights URL State

Демо паттерна **URL как source of truth** для listing-страницы: поиск, фильтры по тегам, пагинация, responsive `perPage`.

Извлечено из production-кода **Two Prime** (`useInsightsUrlState.ts`).

## Проблема

На странице Insights нужно:

- shareable URL (поиск и фильтры в query string),
- debounced search без гонок при быстром вводе,
- синхронизация input ↔ URL при back/forward,
- разный `perPage` на определённом breakpoint (8 vs 9 карточек).

## Решение

| Механизм | Зачем |
|----------|-------|
| `history.replaceState` | Обновление URL без перезагрузки |
| `pendingSearchSync` + `lastSubmittedSearch` | Input не затирается своим же debounced update |
| `debounce 300ms` | Меньше лишних replaceState при наборе текста |
| `matchMedia` listener | Автосмена perPage при resize |

## Ключевые файлы

```
js/url-filter-state.js   — переиспользуемый модуль
js/main.js               — UI: grid, tags, pagination
js/mock-posts.js         — mock-данные
```

## API модуля

```js
const api = initUrlFilterState({
  onChange: (state) => { /* search, tag, page, perPage */ },
  onLog: (event, state) => {},
});

api.setSearchInput('query', { debounced: true });
api.updateParams({ tag: 'research', page: null });
api.getState();
```

## Запуск

```bash
npx serve .
```

Откройте страницу, введите поиск, переключите теги — URL обновляется. Скопируйте URL в новую вкладку — состояние восстановится.

## Senior-сигнал

- Race-condition-safe debounced URL sync
- Responsive state driven by media query
- Framework-agnostic — переносится в React/Vue за 1 hook/composable

## Production-источник

Two Prime — Insights list, ~15 коммитов по фильтрации и URL state.
