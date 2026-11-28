# Hey Anthropic, I made Claude Code a mood ring 🔥

**The thing:** [Deus Ex Machina](https://github.com/MementoMori2323/deus-ex-machina), a Claude Code plugin
**Video:** _[link coming soon]_
**From:** Abe

---

## So what is this?

I kept staring at my terminal waiting to see what Claude was up to. Is it thinking? Is it stuck? Is it waiting for me to approve something and I just didn't notice for ten minutes? (Yes. Usually that one.)

So I built a little scene that shows it instead. Particles, rings, colors. When Claude thinks, the rings breathe. When it runs tools, energy flows across the screen and you see the actual calls float by. When it needs you, everything goes amber. When it's done, there's a little pulse. I leave it on my second monitor and just glance at it.

It's a plugin, it works today, and it's built only on the public hooks. I made it mostly for fun, but I think it'd be really cool as a built-in thing, so here I am. 🙂

## What it looks like

These are in ambient mode (full screen). Every frame went through the real plugin (hooks → local bridge → page), but I scripted the events for the screenshots so they'd look nice.

| | |
|---|---|
| ![Thinking](img/ambient-thinking.jpg) **Thinking:** the rings breathe | ![Using tools](img/ambient-tools.jpg) **Using tools:** the bubbles are the real calls |
| ![Subagents](img/ambient-subagents.jpg) **Subagents:** little scenes orbiting the big one | ![Needs you](img/ambient-attention.jpg) **Needs you:** amber, with the permission message |
| ![Done](img/ambient-done.jpg) **Done:** one calm pulse | ![Compacting](img/ambient-compacting.jpg) **Compacting:** everything collapses into a core |

## The full cheat sheet

| Claude is… | You see… |
|---|---|
| Idle | not much, it's chilling |
| Thinking | purple breathing rings |
| Using tools | orange energy lines, plus bubbles like `Edit · auth.ts` and `Bash · npm test` |
| Waiting for you | everything tightens in amber |
| Compacting | the whole scene gets sucked into a glowing core |
| Done | a settling pulse |
| Running subagents | mini scenes orbiting the main one |
| Using context | a ring around everything that fills up (turns amber past 75 %) |
| On **Ultracode** | **everything catches fire** 🔥 flames, sparks, faster motion, and a counter for all the parallel agents |

The Ultracode one is my favorite. Since it throws a ton of subagents at a problem, it felt like it should look like the machine is going full throttle.

## How it works (the short version)

```
Claude Code ── hooks ──▶ tiny relay ──▶ local bridge (127.0.0.1) ── SSE ──▶ browser
```

- It listens to 11 hook events and turns them into the states above.
- It reads token usage from the transcript to fill the context ring.
- `/deus` opens it.
- It stays out of Claude's way: the hook prints nothing, always exits cleanly and gives up in under a second.
- Everything stays on your machine. Prompts are never shown or saved.
- No dependencies, just Node.

## Stuff I'd love to see (a wishlist, not demands!)

Building this, I bumped into a few things the hooks don't tell me yet:

- **Context usage and effort level in the hook payload.** Right now I dig through the transcript to guess the context %, and I have to hunt for `/effort ultracode` in the prompt to know when to set things on fire. If you launch with `claude --effort ultracode`, I can't see it at all.
- **An event for "started writing the reply."** Then "thinking" and "writing" could look different.
- **Some kind of official status feed** that tools like this could just subscribe to. Then people could hook it up to anything: a menu-bar icon, a smart lamp, whatever.
- And the dream: **a built-in ambient mode** in the desktop app. Even just a glowing dot that goes amber when Claude is waiting on you would save me a lot of "oh, it's been waiting this whole time" moments.

## Try it

```
/plugin marketplace add MementoMori2323/deus-ex-machina
/plugin install deus-ex-machina@deus-ex-machina
/deus
```

Then use Claude Code like normal and watch it go. Press `U` on the page to see the fire without turning Ultracode on.

## That's it!

Thanks for making Claude Code hackable enough that I could build this on a whim. If anyone on the team wants to see it in action or chat about it, I'd be super happy to. ✨

— Abe
