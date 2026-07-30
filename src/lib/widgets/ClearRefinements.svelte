<script lang="ts">
  import { untrack } from "svelte";
  import { connectClearRefinements } from "instantsearch.js/es/connectors";
  import type { ClearRefinementsConnectorParams } from "instantsearch.js/es/connectors/clear-refinements/connectClearRefinements";

  import connect from "../connect.js";
  import { cx } from "../utils/index.js";

  type ClearRefinementsClasses = {
    root: string;
    button: string;
    disabledButton: string;
  };

  type ClearRefinementsTranslations = {
    resetButtonText: string;
  };

  type Props = ClearRefinementsConnectorParams & {
    classes?: Partial<ClearRefinementsClasses>;
    translations?: Partial<ClearRefinementsTranslations>;
  };

  let {
    includedAttributes = undefined,
    excludedAttributes = undefined,
    transformItems = undefined,
    translations = {},
    classes = {},
  }: Props = $props();

  const labels = untrack(() => ({
    resetButtonText: "Clear refinements",
    ...translations,
  }));

  const store = untrack(() => connect(
    connectClearRefinements,
    {
      includedAttributes,
      excludedAttributes,
      transformItems,
    },
    { $$widgetType: "svelte-instantsearch.ClearRefinements" },
  ));
  let { canRefine, refine } = $derived($store);
  let disabled = $derived(!canRefine);
</script>

<div class={cx("ais-ClearRefinements", classes.root)}>
  <button
    class={cx(
      "ais-ClearRefinements-button",
      classes.button,
      disabled && cx("ais-ClearRefinements-button--disabled", classes.disabledButton),
    )}
    {disabled}
    onclick={refine}
  >
    {labels.resetButtonText}
  </button>
</div>
