<script lang="ts">
  import { untrack } from "svelte";
  import { connectRange } from "instantsearch.js/es/connectors";
  import type {
    RangeConnectorParams,
    RangeMax,
    RangeMin,
  } from "instantsearch.js/es/connectors/range/connectRange";

  import connect from "../connect.js";
  import { cx } from "../utils/index.js";

  type RangeInputClassNames = {
    root: string;
    noRefinementRoot: string;
    form: string;
    label: string;
    input: string;
    inputMin: string;
    inputMax: string;
    separator: string;
    submit: string;
  };

  type RangeInputTranslations = {
    separatorElementText: string;
    submitButtonText: string;
  };

  type Props = RangeConnectorParams & {
    classes?: Partial<RangeInputClassNames>;
    translations?: Partial<RangeInputTranslations>;
  };

  let {
    attribute,
    min = undefined,
    max = undefined,
    precision = undefined,
    classes = {},
    translations = {},
  }: Props = $props();

  const labels = untrack(() => ({
    separatorElementText: "to",
    submitButtonText: "Go",
    ...translations,
  }));

  const store = untrack(() => connect(
    connectRange,
    {
      attribute,
      min,
      max,
      precision,
    },
    { $$widgetType: "svelte-instantsearch.rangeInput" },
  ));
  let { refine, range, start, canRefine } = $derived($store);
  let step = $derived(1 / Math.pow(10, precision || 0));

  let from = $state<RangeMin>();
  let to = $state<RangeMax>();

  $effect(() => {
    from = start[0] === -Infinity ? undefined : start[0];
    to = start[1] === Infinity ? undefined : start[1];
  });
</script>

<div
  class={cx(
    cx("ais-RangeInput", classes.root),
    !canRefine && cx("ais-RangeInput--noRefinement", classes.noRefinementRoot),
  )}
>
  <form
    class={cx("ais-RangeInput-form", classes.form)}
    onsubmit={(event) => {
      event.preventDefault();
      refine([from, to]);
    }}
  >
    <label class={cx("ais-RangeInput-label", classes.label)}>
      <input
        class={cx(
          "ais-RangeInput-input",
          classes.input,
          "ais-RangeInput-input--min",
          classes.inputMin,
        )}
        type="number"
        placeholder={range.min?.toString()}
        min={range.min}
        max={range.max}
        {step}
        bind:value={from}
      />
    </label>
    <span class={cx("ais-RangeInput-separator", classes.separator)}>
      {labels.separatorElementText}
    </span>
    <label class={cx("ais-RangeInput-label", classes.label)}>
      <input
        class={cx(
          "ais-RangeInput-input",
          classes.input,
          "ais-RangeInput-input--max",
          classes.inputMax,
        )}
        type="number"
        placeholder={range.max?.toString()}
        min={range.min}
        max={range.max}
        {step}
        bind:value={to}
      />
    </label>
    <button class={cx("ais-RangeInput-submit", classes.submit)} type="submit">
      {labels.submitButtonText}
    </button>
  </form>
</div>
