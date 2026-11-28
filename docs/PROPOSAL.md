# Feature request: a native ambient status view for Claude Code

**Prototype:** [Deus Ex Machina](https://github.com/MementoMori2323/deus-ex-machina) — a working Claude Code plugin
**Demo video:** _[link to 60–90 s recording]_
**Author:** Abe (Abaham Tardencilla)

---

## Summary

When Claude Code works on a long task, the only way to know what it is doing is to watch the terminal. I built a working prototype that turns Claude Code's lifecycle into a live, glanceable visual scene: thinking, real tool calls, subagents, permission prompts, context usage, compaction and turn completion, each with its own form, color and rhythm.

It runs today as a plugin built only on public hooks. I'd like to propose that Anthropic make this kind of ambient view **native** — in the desktop app, the IDE extensions and the CLI — and expose the status signal it relies on as a first-class API.

## The problem

Agentic sessions are long and mostly unattended. People start a task and switch to something else, and then:

- **They miss permission prompts.** Claude sits blocked for minutes waiting for an approval nobody saw.
- **They can't tell "working" from "stuck"** without reading the scrollback.
- **Context usage is invisible** until compaction happens.
- **Subagents and parallel sessions are hard to follow.** Several things are running, and there is no single place to see them.
- **Long text output is a poor peripheral signal.** You can't read a terminal from across the desk or on a second monitor, but you can notice a color change.

## The proposal

A calm, ambient representation of Claude's state that you can leave open on a second screen, in a corner of the desktop app or full-screen. You know at a glance:

| State | Signal |
|---|---|
| Idle | still, dim |
| Thinking | breathing rings |
| Using tools | flowing energy lines + a bubble with the actual call (`Edit · auth.ts`, `Bash · npm test`) |
| Needs you | everything tightens in amber (permission prompt, tool failure) |
| Compacting | the scene collapses into a core; the context ring empties |
| Done | a single settling pulse |
| Subagents / other sessions | small scenes orbiting the main one |
| Context usage | a ring around the scene, amber above 75 % |
| Ultracode | every state catches fire (flame floor, sparks, faster motion) and a counter shows the parallel subagents |

It is not decoration. **It is a status channel**, and the visual scene is one way to render it.

## What it looks like

Ambient mode (full screen, `A` key). Each frame comes from the plugin's real pipeline — hook relay → local bridge → page — fed with a scripted sequence of hook events.

| | |
|---|---|
| ![Thinking](img/ambient-thinking.jpg) **Thinking** — rings breathe while Claude reasons | ![Using tools](img/ambient-tools.jpg) **Using tools** — each bubble is the actual call |
| ![Subagents](img/ambient-subagents.jpg) **Subagents** — each one orbits the main scene | ![Needs you](img/ambient-attention.jpg) **Needs you** — amber, with the permission message |
| ![Done](img/ambient-done.jpg) **Done** — a single settling pulse | ![Compacting](img/ambient-compacting.jpg) **Compacting** — collapses into a core; the ring shows 85 % context in amber |

## What the prototype proves

Deus Ex Machina works end to end today with nothing but documented extension points:

```
Claude Code ── hooks ──▶ relay (stdin → POST) ──▶ local bridge (127.0.0.1) ── SSE ──▶ browser scene
```

- **11 hook events** (`SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `PostToolUseFailure`, `Notification`, `SubagentStart`, `SubagentStop`, `Stop`, `PreCompact`, `SessionEnd`) are mapped to six visual states.
- **Real context usage** is computed from the token usage in the session transcript.
- **Subagents and parallel sessions** each get their own mini-scene.
- **A `/deus` command** starts the bridge and opens the view.
- **It never interferes with Claude.** The hook writes nothing to stdout, always exits 0 and times out in under a second.
- **It is private by design.** Everything stays on `127.0.0.1`, prompts are never displayed or stored, and posts from foreign web origins are rejected.
- **It has no dependencies** (Node only), works in English and Spanish, honors reduced-motion settings, and has an honest **Live / Simulated** badge.

## Why native

A plugin can prove the idea, but some things only Anthropic can do well:

1. **Reach every surface.** Cloud sessions, the desktop app and the IDE extensions can't easily reach a local bridge. A native view would work wherever Claude Code runs.
2. **Use exact data.** The prototype has to infer context usage by parsing the transcript and guessing the model's context window. Claude Code knows both precisely.
3. **Show what hooks don't expose.** There is no event for "started generating a response" or "streaming text", so "thinking" in the prototype covers everything between tool calls.
4. **Need no setup.** No Node, no ports, no plugin install.
5. **Be consistent.** One visual language for Claude's state across products, the same way a progress bar or a typing indicator is understood everywhere.

## Concrete asks

From smallest to largest:

1. **Richer hook payloads.** Include context usage (tokens used and the window size) and the session's effort level, including Ultracode, in hook input, and add lightweight events for response start and end. Today the prototype has to find `/effort ultracode` in the prompt or transcript, and a session started with `claude --effort ultracode` is invisible to hooks.
2. **An official status stream.** A documented, local, read-only feed of session state (for example SSE or a socket) that any tool can subscribe to: an ambient view, a menu-bar icon, a smart light, an accessibility tool.
3. **A native ambient view.** A built-in "ambient" or "status" mode in the desktop app and IDE extensions, with permission prompts surfaced prominently.

Even step 1 alone would make community tools like this one far more accurate.

## Try it

```
/plugin marketplace add MementoMori2323/deus-ex-machina
/plugin install deus-ex-machina@deus-ex-machina
/deus
```

Then use Claude Code as usual. Full documentation is in the repository's README and `docs/GUIA.md` (Spanish).

## About me

I'm a Claude Code user who wanted to *feel* what Claude was doing without staring at a terminal. I'd be glad to share the code, walk through the design or help in any way if this direction is interesting to the team.

Thank you for building Claude Code — and for making it extensible enough that a prototype like this was possible.
