# cossette-instantsearch-kit

Svelte 5 InstantSearch widgets and a SvelteKit SSR adapter — a port of [`react-instantsearch`](https://github.com/algolia/instantsearch/tree/master/packages/react-instantsearch) + [`react-instantsearch-nextjs`](https://github.com/algolia/instantsearch/tree/master/packages/react-instantsearch-nextjs).

Not affiliated with Algolia.

## Install

```sh
npm install cossette-instantsearch-kit algoliasearch instantsearch.css
```

Peer deps: `svelte` ^5, `@sveltejs/kit` ^2.

## Quick start (SvelteKit + SSR)

```svelte
<!-- src/routes/search/Search.svelte -->
<script lang="ts">
  import { liteClient as algoliasearch } from 'algoliasearch/lite';
  import {
    InstantSearchKit,
    SearchBox,
    Hits,
    Highlight,
    Pagination
  } from 'cossette-instantsearch-kit';

  const searchClient = algoliasearch('APP_ID', 'SEARCH_API_KEY');
</script>

<InstantSearchKit indexName="your_index" routing {searchClient}>
  <SearchBox placeholder="Search" />

  <Hits>
    {#snippet hit({ hit })}
      <Highlight attribute="name" {hit} />
    {/snippet}
  </Hits>

  <Pagination />
</InstantSearchKit>
```

```ts
// src/routes/search/+page.server.ts
import { getServerState } from 'cossette-instantsearch-kit';
// Important: pass a regular component, not `+page.svelte`
import Search from './Search.svelte';

export const load = ({ url }) => getServerState(Search, url);
```

```svelte
<!-- src/routes/search/+page.svelte -->
<script lang="ts">
  import Search from './Search.svelte';
</script>

<Search />
```

`InstantSearchKit` is the SvelteKit equivalent of `InstantSearchNext`:

- hydrates `initialResults` from `getServerState` / `page.data`
- wires routing to SvelteKit `replaceState` + history

## Without the Kit helper

```svelte
<script lang="ts">
  import { InstantSearch, SearchBox, Hits } from 'cossette-instantsearch-kit';
</script>

<InstantSearch indexName="your_index" {searchClient} routing>
  <SearchBox />
  <Hits />
</InstantSearch>
```

## Custom connectors

```svelte
<script lang="ts">
  import { connect } from 'cossette-instantsearch-kit';
  import { connectStats } from 'instantsearch.js/es/connectors';

  const state = connect(connectStats, {}, { $$widgetType: 'svelte-instantsearch.stats' });
  let { nbHits } = $derived($state);
</script>

<p>{nbHits} results</p>
```

## Widgets

`SearchBox`, `Hits`, `InfiniteHits`, `Highlight`, `Snippet`, `Pagination`, `RefinementList`, `Menu`, `HierarchicalMenu`, `Breadcrumb`, `CurrentRefinements`, `ClearRefinements`, `ToggleRefinement`, `RangeInput`, `SortBy`, `HitsPerPage`, `Stats`, `PoweredBy`, `Configure`, `Index`.

## Develop

```sh
nvm use   # Node 22+
npm install
npm run dev
```

## License

MIT
