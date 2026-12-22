# Deus Ex Machina

A live visual environment that reacts to what **Claude Code is actually doing**: thinking, calling tools, running subagents, waiting for permission, compacting its context, or finishing a turn.

*Un entorno visual en vivo que reacciona a lo que Claude Code está haciendo de verdad.* (Español abajo.)

![Cinema mode: three subagents orbit Claude as planets, finish, and the scene turns amber to ask for permission](docs/img/subagents.gif)

![Machina theme](docs/img/machina.gif)

![The twenty themes](docs/img/themes.jpg)

📖 **Guía completa en español:** [docs/GUIA.md](docs/GUIA.md) — instalación en Windows/macOS/Linux, estados, configuración, solución de problemas, API y guion de demo.

![Deus Ex Machina in ambient mode while Claude Code uses tools](docs/img/ambient-tools.jpg)

| | | |
|---|---|---|
| ![Thinking](docs/img/ambient-thinking.jpg) Thinking | ![Subagents](docs/img/ambient-subagents.jpg) Subagents | ![Needs you](docs/img/ambient-attention.jpg) Needs you |
| ![Done](docs/img/ambient-done.jpg) Done | ![Compacting](docs/img/ambient-compacting.jpg) Compacting | |

```
Claude Code ──hooks──▶ hooks/send.js ──POST /hook──▶ bridge/server.js ──SSE /events──▶ web/index.html
                        (never blocks)                 (127.0.0.1 only)                 (canvas scene)
```

## Quick start

Requires Node 18+ and Claude Code.

**As a plugin (recommended)**

```bash
# inside Claude Code
/plugin marketplace add MementoMori2323/deus-ex-machina
/plugin install deus-ex-machina@deus-ex-machina
```

Or, from a local clone: `claude --plugin-dir /path/to/deus-ex-machina`.

Then type **`/deus`** in Claude Code: it starts the bridge if needed and opens the live view in your browser (**http://127.0.0.1:7777**). Use Claude Code as usual. The bridge also starts on its own with the first hook event; `npm start` runs it in the foreground with an event log.

**Without the plugin system** — add the hooks to `~/.claude/settings.json` (replace the path):

```json
{
  "hooks": {
    "UserPromptSubmit": [{ "hooks": [{ "type": "command", "command": "node /path/to/deus-ex-machina/hooks/send.js" }] }],
    "PreToolUse":       [{ "matcher": "*", "hooks": [{ "type": "command", "command": "node /path/to/deus-ex-machina/hooks/send.js" }] }]
  }
}
```

…and the same entry for every event listed in [`hooks/hooks.json`](hooks/hooks.json).

**Updating** — after new changes land on `main`, run inside Claude Code:

```
/plugin marketplace update deus-ex-machina
```

The next `/deus` replaces a bridge left running from an older version.

If a new command (like `/deus`) doesn't show up, reinstall with `/plugin install deus-ex-machina@deus-ex-machina` and restart Claude Code.

**Check that Ultracode is detected** — with Ultracode on in Claude Code, send a prompt and open http://127.0.0.1:7777/state. You should see `"ultra":true`. If you don't, open an issue with what `/state` shows and your `claude --version`.

## What maps to what

| Claude Code hook | Scene |
|---|---|
| `SessionStart` | ○ Quiet — idle (◎ after a compaction, Claude keeps working) |
| `UserPromptSubmit` | ◎ Deep focus — thinking |
| `PreToolUse` / `PostToolUse` | ≋ Flow — a bubble shows the real call (`Edit · auth.ts`, `Bash · npm test`…) |
| `PostToolUseFailure`, `PermissionRequest`, `Notification` | ! Alert — amber, with the message |
| `SubagentStart` / `SubagentStop`, `Task`/`Agent` tool | a planet orbiting Claude per subagent: its task name, what it is doing now and its own tool calls as moons. When it ends, it falls back into the core |
| `Stop` | ✓ Clarity — the turn is done, settles to idle after 12 s |
| `PreCompact` / `PostCompact` | ◉ Compacting — everything collapses into a core, then back to work |
| `Interrupt`, `StopFailure` | Esc goes back to idle; an API error shows as an alert |
| `SessionEnd` | session removed |

- **Context ring**: the same percentage Claude Code reports: input tokens of the last reply over the session's auto-compact window. The window comes from the model, your settings and Claude Code's environment (400k by default on current 1M models). The scene shows both numbers (`24% · 95k / 400k · Opus 5.6`), and a dash when there is no reading yet. It turns amber above 75%.
- **Exact context reading (recommended, terminal)**: run `/deus-context` once. Claude Code only hands its own percentage to the status line, so this wraps yours (it keeps looking the same) and forwards the number to the bridge. `/state` then shows `"ctxExact":true`. Undo with `/deus-context off`. In the app, which has no status line, type `/context` once in a session: the bridge reads the real window from its output. Otherwise it works the window out as described above.
- **Turn constellation**: every tool call of the turn becomes a star, in order and colored by kind (read, edit, shell, web, agents, other). It pulses while running and stays as a red cross if it failed; the last 48 are shown, with counts and the turn's duration.
- **Turn summary**: when a turn ends, what you need to know on coming back: whether the last test run passed (and whether something changed after it), the files changed with their added and removed lines, and what failed and was not solved. It stays until the next turn starts. Files changed by shell commands aren't counted, and if the outcome of the tests can't be told from the output it says so.
- **Replay and video**: play the last turn again in 7 to 30 seconds, in the theme you like (`R`), or save it as a video ready to share, 16:9 on a computer and 9:16 on a phone. It is recorded in your browser and nothing is uploaded. A video shows the project name, file names, commands and Claude's comments (turn Comments off to leave those out), so look at it before you share it. If Claude needs you during a replay, it stops and goes back to live.
- **Background subagents**: Claude Code stops while they work and goes on by itself when they report back. The scene treats it all as one turn, so it only says *Done* when everything is.
- **Live comments**: what Claude writes while it works, as in the chat. The latest one shows over the scene, and the whole turn, with the tools in between, below it. Read from the session's local transcript; private reasoning is never shown. Turn it off with the *Comments* button, for example when sharing your screen.
- **Star details**: hover or tap a star, or use `←` `→`, to see the call, how long it took and whether it failed. Slower calls are bigger.
- **Desktop alerts** (off by default, *Alerts* button): when Claude needs your permission, the turn stops on an API error, or a turn of 30 s or more finishes. Only when the page isn't in front of you. The tab title and icon always show the state.
- **Permission alerts** show at once and clear when you answer. Clearing right away needs `/deus-context`; without it, amber lasts until the tool ends.
- **Light on your machine**: as sharp and as fast as your screen allows (60 fps at rest). If a theme can't hold 30 fps on your machine, it loses sharpness step by step until it can or reaches the minimum. The **Saver** button (`S`) caps it at 30 fps, for laptops on battery. Only the theme on screen does any work. Three of the hooks run in the background so Claude doesn't wait for them.
- **Twenty themes**, each with its own drawing and movement, not just colors. Pick one from the pictures under **Theme**, press `T`, or add its name to the URL:

  | Theme | Claude | A tool call | Subagents | Needs you |
  |---|---|---|---|---|
  | **Cosmos** (default) | a star with rings | a star | planets | amber rings |
  | **Cyberpunk** `#cyberpunk` | a hexagonal core over a neon city | a pulse in a circuit | drones | a glitch |
  | **Ocean** `#ocean` | a jellyfish | currents and shoals | lantern fish | sonar |
  | **Ink** `#ink` | a drop on dark paper | a brush stroke | drops | a red seal |
  | **Terminal** `#terminal` | a spinning ASCII torus | lines of code | little windows | a frame of `!!` |
  | **Machina** `#machina` | an eye in a gear train that really meshes | a medal | winged automata | the rings become an eye |
  | **Stained glass** `#glass` | the sun of a rose window | a pane lights up | small windows | the whole rose turns red |
  | **Forest** `#forest` | a spirit in a tree that grows during the turn | a leaf | fireflies | eyes open in the dark |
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
  | **Clawd** `#clawd` | the Claude Code mascot in its room at night, with a hat for each kind of tool | it flies from its hands to the ring | small Clawds | it hops with a sign |

- **Cinema mode**: a camera that drifts, leans in on new subagents and closes in on whatever needs your permission, with depth, letterbox, subtitles and title cards in ambient mode. Turn it off with `C` or the **Cinema** button; it holds still if your system asks for reduced motion.
- **Ultracode variant**: it follows Claude Code by itself. While Ultracode is on in the session, however you turned it on, every state catches fire: a living flame floor, sparks, faster motion, an ULTRACODE badge, a spark burst when the turn finishes and a running count of parallel subagents.
- **Several sessions** at once: the most recently active one drives the main scene; the others show up as ringed planets.
- **Live / Simulated badge**: always honest. With no bridge (or the bridge silent for 60 s) the page falls back to the demo cycle.

## Configuration

| Variable | Default | |
|---|---|---|
| `DEUS_PORT` | `7777` | bridge port (hook and server) |
| `DEUS_CONTEXT_WINDOW` | auto | force the tokens that count as 100% (e.g. `1M`, `400k`); only needed if you use `--autocompact` without `/deus-context` |
| `DEUS_NO_AUTOSTART` | — | don't let the hook launch the bridge |
| `DEUS_QUIET` | — | silence the bridge log |

## Privacy & safety

- The bridge binds to `127.0.0.1` and rejects hook posts from foreign web origins.
- Nothing leaves your machine; prompts are never displayed or stored.
- The hook never writes to stdout, times out in under a second and always exits 0, so it can't block or alter Claude.

## Development

```bash
npm test      # bridge + hook tests (node:test, zero dependencies)
npm start     # run the bridge in the foreground with a log of every event
npm run open  # same as /deus: start the bridge if needed and open the page
```

Keyboard on the page: `1`–`6` force a state · `Space` demo cycle · `A` ambient (full screen) · `C` cinema · `S` saver · `T` theme · `R` replay · `←` `→` browse the turn's stars.

---

## Español

**Deus Ex Machina** convierte los hooks de Claude Code en una escena viva: piensa (anillos que respiran), usa herramientas (líneas de energía y burbujas con la llamada real), lanza subagentes (planetas en órbita con su tarea y sus herramientas), pide permiso (todo se tensa en ámbar), compacta (todo colapsa a un núcleo) y termina (un pulso de cierre). El anillo exterior es el uso real de contexto.

1. Instala el plugin: `/plugin marketplace add MementoMori2323/deus-ex-machina` y `/plugin install deus-ex-machina@deus-ex-machina`.
2. Escribe **`/deus`** en Claude Code: abre la escena en tu navegador (http://127.0.0.1:7777).
3. Trabaja con Claude Code. La insignia pasa a **En vivo**.
4. Para actualizar tras cambios en `main`: `/plugin marketplace update deus-ex-machina`.

**Ultracode:** con `/effort ultracode on` todos los estados se encienden en fuego. Para comprobar que se detecta, abre http://127.0.0.1:7777/state y busca `"ultra":true`. Se enciende y se apaga solo, según lo que tenga activo Claude. Guía completa: [docs/GUIA.md](docs/GUIA.md).

Todo corre en tu máquina; el puente solo escucha en `127.0.0.1`.

Concepto: Abe · MIT License
