---
description: Connect the context ring to Claude Code's own percentage (on by default, "off" to undo)
argument-hint: "[on|off]"
allowed-tools: Bash(node:*)
disable-model-invocation: true
---

!`node "${CLAUDE_PLUGIN_ROOT}/scripts/context.js" $ARGUMENTS`

Reply with one short line in the user's language relaying the result printed above. Do nothing else.
