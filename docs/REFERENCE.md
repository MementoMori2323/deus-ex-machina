# Reference

Everything the scene shows and every setting. For a quick start, see the [README](../README.md).

## What maps to what

| Claude Code hook | Scene |
|---|---|
| `SessionStart` | ○ Quiet — idle (◎ after a compaction, Claude keeps working) |
| `UserPromptSubmit` | ◎ Deep focus — thinking |
| `PreToolUse` / `PostToolUse` | ≋ Flow — a bubble shows the real call (`Edit · auth.ts`, `Bash · npm test`…) |
| `PostToolUseFailure` | a red jolt of about a second, over whatever state it is in: the call cracks and stays as a red cross, and the line below says which one failed. Claude goes on by itself |
| `PermissionRequest`, `Notification` | ! Alert — Claude needs you. The scene stays tense, in amber or in the theme's own colour, until you answer |
| `SubagentStart` / `SubagentStop`, `Task`/`Agent` tool | a planet orbiting Claude per subagent: its task name, what it is doing now and its own tool calls as moons. When it ends, it falls back into the core |
| `Stop` | ✓ Clarity — the turn is done, settles to idle after 12 s |
| `PreCompact` / `PostCompact` | ◉ Compacting — everything collapses into a core, then back to work |
| `Interrupt`, `StopFailure` | Esc goes back to idle; an API error shows as an alert |
| `SessionEnd` | session removed |

- **Context ring**: the same percentage Claude Code reports: input tokens of the last reply over the session's auto-compact window. The window comes from the model, your settings and Claude Code's environment (400k by default on current 1M models). The scene shows both numbers (`24% · 95k / 400k · Opus 5.6`), and a dash when there is no reading yet. It turns amber above 75%.
- **Exact context reading (recommended, terminal)**: run `/deus-context` once. Claude Code only hands its own percentage to the status line, so this wraps yours (it keeps looking the same) and forwards the number to the bridge. http://127.0.0.1:7777/#state then shows `"ctxExact": true`. Undo with `/deus-context off`. In the app, which has no status line, type `/context` once in a session: the bridge reads the real window from its output. Otherwise it works the window out as described above.
- **Turn constellation**: every tool call of the turn becomes a star, in order and colored by kind (read, edit, shell, web, agents, other). It pulses while running and stays as a red cross if it failed; the last 48 are shown, with counts and the turn's duration.
- **Turn summary**: when a turn ends, what you need to know on coming back: whether the last test run passed (and whether something changed after it), the files changed with their added and removed lines, and what failed and was not solved. It stays until the next turn starts. Files changed by shell commands aren't counted, and if the outcome of the tests can't be told from the output it says so.
- **Replay and video**: play the last turn again in 7 to 30 seconds, in the theme you like (`R`), or save it as a video ready to share, 16:9 on a computer and 9:16 on a phone. It is recorded in your browser and nothing is uploaded. A video shows the project name, file names, commands and, if you turned Comments on, what Claude wrote, so look at it before you share it. If Claude needs you during a replay, it stops and goes back to live.
- **What each subagent did**: when the turn ends in ambient mode, a box on the left lists them with their tools and time and, with comments on, the first line of their report.
- **A finale made from the turn**: when Claude finishes, every call sends its light to the core, and each theme ends in its own way with the colours of those calls, in order. Cosmos bursts into a galaxy, Cyberpunk brings the city back window by window, Ocean sends a whale carrying them as lights, Samurai cuts the picture in two, in Disco Clawd rides over the crowd, and in Chef the whole turn becomes one giant burger.
- **`/clear`**: everything the conversation left flies off the scene and the context ring empties. Press `7` to see it in the demo.
- **Background subagents**: Claude Code stops while they work and goes on by itself when they report back. The scene treats it all as one turn, so it only says *Done* when everything is.
- **Live comments** (your choice: the page asks the first time, and the *Comments* button changes it): what Claude writes while it works, as in the chat. The latest one shows over the scene (in ambient mode, in the black band below it, like a subtitle), and the whole turn, with the tools in between, below it. Read from the session's local transcript; private reasoning is never shown. The bridge doesn't read any of it until you turn it on.
- **Failed calls**: a jolt, not an alert, because there is nothing for you to do. The full alert is only for a permission or a turn stopped by an API error. Press `8` to see one in the demo.
- **Star details**: hover or tap a star, or use `←` `→`, to see the call, how long it took and whether it failed. Slower calls are bigger.
- **Desktop alerts** (off by default, *Alerts* button): when Claude needs your permission, the turn stops on an API error, or a turn of 30 s or more finishes. Only when the page isn't in front of you. The tab title and icon always show the state.
- **Permission alerts** show at once and clear when you answer. If you say yes, clearing right away needs `/deus-context`; without it, amber lasts until the tool ends. Another call that starts, ends or fails meanwhile doesn't take the alert away. With several waiting at once you see the last one, and answering it can clear the amber with another still open.
- **Light on your machine**: as sharp and as fast as your screen allows (60 fps at rest, and 30 after a minute without anything happening). If a theme can't hold 30 fps on your machine, it loses sharpness step by step until it can or reaches the minimum. The **Saver** button (`S`) caps it at 30 fps, for laptops on battery. Only the theme on screen does any work. Three of the hooks run in the background so Claude doesn't wait for them.
- **Cinema mode**: a camera that drifts, leans in on new subagents and closes in on whatever needs your permission, with depth, letterbox, subtitles and title cards in ambient mode. Turn it off with `C` or the **Cinema** button; it holds still if your system asks for reduced motion.
- **Readable from afar**: in ambient mode the words grow with the monitor, so they take the same share of the screen at 1080p and at 4K.
- **Ultracode variant**: it follows Claude Code by itself. While Ultracode is on in the session, however you turned it on, every state catches fire: a living flame floor, sparks, faster motion, an ULTRACODE badge, a spark burst when the turn finishes and a running count of parallel subagents.
- **Several sessions** at once: the most recently active one drives the main scene; the others show up as ringed planets. To stay on one, choose it with the buttons under the scene, click its planet or press `P`; the badge then says *pinned*. It stays through a `/clear` and until that session ends. If another one needs your permission, its planet turns amber and, with *Alerts* on, you get a notification.
- **Live / Simulated badge**: always honest. With no bridge (or the bridge silent for 60 s) the page falls back to the demo cycle.

![Three subagents orbit Claude, finish, and the scene turns amber to ask for permission](img/subagents.webp)

## The twenty-five themes

Pick one from the pictures under **Theme** (**Show all** brings up the rest), press `T`, or add its name to the URL. **Choose which to show** hides the ones you don't want: they leave the list and `T` skips them.

![The Machina theme](img/machina.webp)

| Theme | Claude | A tool call | Subagents | Needs you |
|---|---|---|---|---|
| **Cosmos** (default) | a star with rings | a star | planets | amber rings |
| **Cyberpunk** `#cyberpunk` | a hexagonal core over a neon city | a pulse in a circuit | drones | a glitch |
| **Ocean** `#ocean` | a jellyfish | currents and shoals | lantern fish | sonar |
| **Atlas** `#atlas`, on light paper | the compass rose of an old sea chart | a stretch of an island's coast, with a drawing of its kind; a pair of dividers measures the coast while it thinks | ships that sail round the island | a sea serpent comes up |
| **Ink** `#ink` | a drop on dark paper | a brush stroke | drops | a red seal |
| **Terminal** `#terminal` | a spinning ASCII torus | lines of code | little windows | `ALLOW?` in giant letters |
| **Machina** `#machina` | an eye in a gear train that really meshes | a medal | winged automata | the rings become an eye |
| **Night train** `#train` | a steam engine crossing a lagoon; the moon waxes with the context | a car behind the engine, longer the longer it takes | railcars on their own tracks | it brakes before a giant red signal |
| **Departures** `#board` | a split-flap board with the state in giant letters, or the time when idle | a row with its time and result, and a small flap of its color | a row each | the board turns red and asks `ALLOW?` |
| **Clawd** `#clawd` | the Claude Code mascot in its room at night, with a hat for each kind of tool | it flies from its hands to the ring | small Clawds | it hops with a sign |
| **Disco** `#disco` | Clawd at the decks of a club; the context is the ring around the mirror ball | one more little one on the dance floor, with the hat of its kind; the one that is running has the spotlight and one that failed is on its back | they dance on hanging platforms | the music stops, everybody looks at you and the screen asks `ALLOW?` |
| **Chef** `#chef` | Clawd in the kitchen of a restaurant; the context is the dial on the hood, and each jar on the shelf fills with one kind of call | one more layer of a burger, twelve to each: lettuce to read, cheese to edit, a patty for the shell, onion for the web, bacon for an agent and an egg for the rest. It fries in the pan while it is running, and one that failed is burnt | cooks with a stove of their own | an order comes down from the hood and asks `ALLOW?` |
| **Stained glass** `#glass` | the sun of a rose window | a pane lights up | small windows | the whole rose turns red |
| **Forest** `#forest` | a spirit in a tree that grows during the turn | a leaf | fireflies | two huge eyes open behind the tree |
| **Arcade** `#arcade` | a pixel ship | an invader to shoot down | allied ships | INSERT COIN |
| **Storm** `#storm` | a charged core in a hurricane | a bolt | weather balloons | frozen lightning |
| **Origami** `#origami` | a crane that folds and unfolds | paper planes | small cranes | it opens into a note |
| **Wizardry** `#magic` | a spellbook among floating candles | a spell | owls | a sealed letter |
| **Silk** `#silk` | a masked moth weaving in a cavern of bells | a throw of the needle | little bugs | every thread goes taut |
| **Samurai** `#samurai` | a ronin before the moon, whose scarf carries the state | a cut | paper lanterns | the katana, half drawn |
| **Egypt** `#egypt` | an eye of gold in a sealed tomb | carvings light up | scarabs | the sarcophagus opens |
| **Laboratory** `#lab` | something alive in a flask | a drop that colors the mix | microbes | it boils over |
| **Vinyl** `#vinyl` | a record on a turntable | a colored track, so the disc is the turn | singles | the needle lifts off with a scratch |
| **Dragon** `#dragon` | a dragon asleep on its hoard | a breath of fire | hatchlings | it spreads its wings and looks at you |
| **Swarm** `#swarm` | a giant face made of thousands of small machines | a column of them flies out | sentries | the face closes in, eyes red |

## Configuration

| Variable | Default | |
|---|---|---|
| `DEUS_PORT` | `7777` | bridge port (hook and server) |
| `DEUS_CONTEXT_WINDOW` | auto | force the tokens that count as 100% (e.g. `1M`, `400k`); only needed if you use `--autocompact` without `/deus-context` |
| `DEUS_HOST` | `127.0.0.1` | where the bridge listens. Leave it alone unless you have read [what it exposes](../SECURITY.md#known-limits) |
| `DEUS_NO_AUTOSTART` | — | don't let the hook launch the bridge |
| `DEUS_QUIET` | — | silence the bridge log |

## The key

The bridge only talks to who has your key, a random one kept in `~/.claude/deus-ex-machina/bridge.key` that other users of the computer can't read. The hook, the status line and `/deus` create it and use it by themselves. Each client can do only what it needs:

| Client | Has | Can | Can't |
|---|---|---|---|
| Hook and status line | the key | send events, sealed with AES-256-GCM | |
| The page | a key worked out from it, `page` | see the state and the replay, ask for comments, choose the session on the scene | send or open events |
| Your own scripts | another one, `read` | see the state and the replay, without comments | anything else |

No route of the bridge runs anything or reaches Claude. For a script or a gadget of yours, `node scripts/open.js key` prints the `read` key; send it in a header, never in the address:

```bash
curl -H "x-deus-key: $(node scripts/open.js key)" http://127.0.0.1:7777/state
```

To change the key, delete the file and type `/deus`. What it protects from, and what it can't, is in [SECURITY.md](../SECURITY.md).

## Install without the plugin system

Add the hooks to `~/.claude/settings.json` (replace the path):

```json
{
  "hooks": {
    "UserPromptSubmit": [{ "hooks": [{ "type": "command", "command": "node /path/to/deus-ex-machina/hooks/send.js" }] }],
    "PreToolUse":       [{ "matcher": "*", "hooks": [{ "type": "command", "command": "node /path/to/deus-ex-machina/hooks/send.js" }] }]
  }
}
```

…and the same entry for every event listed in [`hooks/hooks.json`](../hooks/hooks.json).

## Troubleshooting

**Check that Ultracode is detected** — with Ultracode on in Claude Code, send a prompt and open http://127.0.0.1:7777/#state. You should see `"ultra": true`. If you don't, open an issue with what it shows and your `claude --version`.

**"This browser does not have the key of your bridge yet"** — type `/deus`. It opens the page with a link that gives your browser the key, and from then on http://127.0.0.1:7777 is enough. The link works once, for ten minutes. `/deus` also writes another one in the chat, for when you want the view in a different browser.

**After an update** — start Claude Code again and type `/deus` once. It replaces the bridge that was still running from before.

**The scene stays amber after you answer a permission** — if you said no, it clears by itself: at once, or when a subagent was asking, with the next thing it does. If you said yes, Claude Code doesn't tell until the tool ends, so run `/deus-context` in the terminal to have it clear right away.

**A session you closed is still there** — it leaves a few seconds after its process ends. Versions of Claude Code that don't say which process is theirs take 30 minutes.

**Port taken** — if `/deus` says another program has the port, set `DEUS_PORT` to a free one and start Claude Code again.

If a new command (like `/deus`) doesn't show up, reinstall with `/plugin install deus-ex-machina@deus-ex-machina` and restart Claude Code.

To see every event the bridge gets, stop it and run `npm start` in the plugin folder.

## Development

```bash
npm test      # bridge + hook tests (node:test, zero dependencies)
npm start     # run the bridge in the foreground with a log of every event
npm run open  # same as /deus: start the bridge if needed and open the page
npm run build # write the whole page as one file, dist/deus-ex-machina.html
              # the online demo is that same file, published from main
```

The page lives in `web/`: `js/` holds the scene in parts, `css/` the styles, and `build.js` puts them together each time the page is opened, so a reload shows your changes.

**Themes** are one file each in `web/js/themes`. [THEMES.md](THEMES.md) explains how to make one, with a template. A new one shows up last. Delete a file and that theme is gone, though updating the plugin brings it back.

Keyboard on the page: `1`–`6` force a state · `7` `/clear` · `8` a failed call · `Space` demo cycle · `A` ambient (full screen) · `C` cinema · `S` saver · `T` theme · `R` replay · `P` pin the session · `←` `→` browse the turn's stars.
