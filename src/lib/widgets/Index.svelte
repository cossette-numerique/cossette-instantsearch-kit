<script lang="ts">
  import { untrack, type Snippet } from "svelte";
  import index from "instantsearch.js/es/widgets/index/index";
  import type { IndexWidgetParams } from "instantsearch.js/es/widgets/index/index";

  import { getIndexContext, setIndexContext } from "../context/indexContext.js";
  import { onDestroyClientSide } from "../utils/index.js";

  type Props = IndexWidgetParams & {
    children?: Snippet;
  };

  let { indexName, indexId = undefined, children, ...rest }: Props = $props();

  const parentIndex = getIndexContext();
  const indexWidget = untrack(() => index({ indexName, indexId, ...rest } as IndexWidgetParams));
  parentIndex.addWidgets([indexWidget]);

  setIndexContext(indexWidget);

  onDestroyClientSide(() => {
    parentIndex.removeWidgets([indexWidget]);
  });
</script>

{@render children?.()}
