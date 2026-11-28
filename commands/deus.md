---
description: Open the Deus Ex Machina live view in your browser (starts the local bridge if needed)
allowed-tools: Bash(node:*)
disable-model-invocation: true
---

!`node "${CLAUDE_PLUGIN_ROOT}/scripts/open.js"`

Reply with one short line in the user's language saying the Deus Ex Machina live view is open, including the URL printed above. If the output above reports an error instead, show it and suggest running `npm start` in the plugin folder. Do nothing else.
