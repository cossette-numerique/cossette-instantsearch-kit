<script lang="ts">
  import { untrack } from "svelte";
  import { connectToggleRefinement } from "instantsearch.js/es/connectors";
  import type { ToggleRefinementConnectorParams } from "instantsearch.js/es/connectors/toggle-refinement/connectToggleRefinement";

  import connect from "../connect.js";
  import { cx } from "../utils/index.js";

  type ToggleRefinementClassNames = {
    root: string;
    label: string;
    checkbox: string;
    labelText: string;
  };

  type Props = ToggleRefinementConnectorParams & {
    classes?: Partial<ToggleRefinementClassNames>;
    label?: string;
  };

  let {
    attribute,
    on: onValue = undefined,
    off = undefined,
    label = undefined,
    classes = {},
  }: Props = $props();

  const store = untrack(() => connect(
    connectToggleRefinement,
    { attribute, on: onValue, off },
    { $$widgetType: "svelte-instantsearch.toggleRefinement" },
  ));
  let { refine, canRefine, value } = $derived($store);
  let labelToDisplay = $derived(label || value.name);
</script>

<div class={cx("ais-ToggleRefinement", classes.root)}>
  <label class={cx("ais-ToggleRefinement-label", classes.label)}>
    <input
      disabled={!canRefine}
      class={cx("ais-ToggleRefinement-checkbox", classes.checkbox)}
      type="checkbox"
      checked={value.isRefined}
      onchange={({ currentTarget: { checked } }) => refine({ isRefined: !checked })}
    />

    <span class={cx("ais-ToggleRefinement-labelText", classes.labelText)}>
      {labelToDisplay}
    </span>
  </label>
</div>
