<script module lang="ts">
  export type StatsTranslationOptions = {
    nbHits: number;
    processingTimeMS: number;
    nbSortedHits?: number;
    areHitsSorted?: boolean;
  };
</script>

<script lang="ts">
  import { untrack } from "svelte";
  import { connectStats } from "instantsearch.js/es/connectors";
  import type { StatsConnectorParams } from "instantsearch.js/es/connectors/stats/connectStats";

  import connect from "../connect.js";
  import { cx } from "../utils/index.js";

  type StatsClasses = {
    root: string;
  };

  type StatsTranslations = {
    rootElementText(options: StatsTranslationOptions): string;
  };

  type Props = StatsConnectorParams & {
    classes?: Partial<StatsClasses>;
    translations?: Partial<StatsTranslations>;
  };

  let { classes = {}, translations = {} }: Props = $props();

  const store = untrack(() => connect(connectStats, undefined, { $$widgetType: "svelte-instantsearch.stats" }));

  let { nbHits, processingTimeMS, nbSortedHits, areHitsSorted } = $derived($store);

  let translationOptions = $derived({
    nbHits,
    processingTimeMS,
    nbSortedHits,
    areHitsSorted,
  });

  const labels = untrack(() => ({
    rootElementText(options: StatsTranslationOptions) {
      return options.areHitsSorted
        ? `${options.nbSortedHits!.toLocaleString()} relevant results sorted out of ${options.nbHits.toLocaleString()} found in ${options.processingTimeMS.toLocaleString()}ms`
        : `${options.nbHits.toLocaleString()} results found in ${options.processingTimeMS.toLocaleString()}ms`;
    },
    ...translations,
  }));
</script>

<div class={cx("ais-Stats", classes.root)}>
  <span class="ais-Stats-text">
    {labels.rootElementText(translationOptions)}
  </span>
</div>
