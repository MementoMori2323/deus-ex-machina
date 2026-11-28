# Hey Anthropic, I made Claude Code a mood ring 🔥

**The thing:** [Deus Ex Machina](https://github.com/MementoMori2323/deus-ex-machina), a Claude Code plugin
**Video:** _[link coming soon]_
**From:** Abe

---

## So what is this?

Honestly? No big reason. I made it for fun.

I wondered what Claude Code would look like if you could *see* it work instead of reading it, so I built a little scene. Particles, rings, colors. When Claude thinks, the rings breathe. When it runs tools, energy flows across the screen and the actual calls float by. When it needs you, everything goes amber. When it's done, there's a little pulse. And when it's on Ultracode, the whole thing catches fire, because why not.

It's a plugin, it works, and it's built only on the public hooks. I'm sharing it because it turned out pretty, and maybe someone on the team will enjoy it too. 🙂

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

The Ultracode one is my favorite. It throws a ton of subagents at a problem, so it seemed only fair that it should look like the machine is going full throttle.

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

## Little things I noticed along the way

No asks, really. Just some fun-to-have things I bumped into while playing with the hooks, in case they're useful:

- **Context usage and effort level in the hook payload.** Right now I dig through the transcript to guess the context %, and I have to hunt for `/effort ultracode` in the prompt to know when to set things on fire. If you launch with `claude --effort ultracode`, I can't see it at all.
- **An event for "started writing the reply."** Then "thinking" and "writing" could look different.
- **Some kind of official status feed** that tools like this could just subscribe to. Then people could hook it up to anything: a menu-bar icon, a smart lamp, whatever.
- And just for fun: **a built-in ambient mode** in the desktop app would be a delight. Even a glowing dot that goes amber when Claude is waiting on you.

## Try it

```
/plugin marketplace add MementoMori2323/deus-ex-machina
/plugin install deus-ex-machina@deus-ex-machina
/deus
```

Then use Claude Code like normal and watch it go. Press `U` on the page to see the fire without turning Ultracode on.

## That's it!

That's the whole story: a weekend-style toy that got a little out of hand. Thanks for making Claude Code hackable enough that I could build it on a whim. If anyone wants to see it in action, I'd be happy to show it off. ✨

— Abe
