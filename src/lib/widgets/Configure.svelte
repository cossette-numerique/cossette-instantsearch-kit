<script lang="ts">
  import { connectConfigure } from "instantsearch.js/es/connectors";
  import type { ConfigureConnectorParams } from "instantsearch.js/es/connectors/configure/connectConfigure";

  import connect from "../connect.js";

  type Props = ConfigureConnectorParams["searchParameters"];

  let searchParameters: Props = $props();

  connect(
    connectConfigure,
    { searchParameters },
    { $$widgetType: "svelte-instantsearch.Configure" },
  );
</script>
