# Deus Ex Machina

**See what Claude Code is doing without reading the terminal.** A live scene in your browser that thinks, works, asks for permission and celebrates along with Claude, driven by what is really happening in your session.

![Four of the themes following the same Claude Code turn](docs/img/hero.webp)

[**Try the demo**](https://mementomori2323.github.io/deus-ex-machina/) · [Español](#español) · [Reference](docs/REFERENCE.md) · [Privacy](PRIVACY.md) · [Guía completa](docs/GUIA.md)

## Quick start

You need Claude Code and Node 18 or later. Inside Claude Code:

```
/plugin marketplace add MementoMori2323/deus-ex-machina
/plugin install deus-ex-machina@deus-ex-machina
```

Then type **`/deus`**. The live view opens at http://127.0.0.1:7777. Use Claude Code as usual and watch it react.

To update: `/plugin marketplace update deus-ex-machina`.

## Try it

Open the live view with `/deus`, then ask Claude Code:

1. *"Explain how this project is organized."* The scene thinks, then every file Claude reads becomes a star.
2. *"Use three subagents to review the tests, the docs and the dependencies."* Each one orbits Claude with its task and its own tools.
3. *"Run the tests and fix what fails."* Failed calls are marked, the scene turns amber if Claude needs your permission, and the summary at the end says whether the tests passed and which files changed.

When it finishes, press `R` to play the turn again, or save it as a video.

## What you get

- **The state at a glance**: thinking, using tools, waiting for you, compacting, done.
- **Your real context usage**, as a ring around the scene. In the terminal, run `/deus-context` once for Claude Code's exact figure.
- **Claude's comments as it works**, like in the chat, if you say yes when the page asks.
- **Every tool call and every subagent**, by name, with how long it took and whether it failed.
- **A summary of the turn**: tests, files changed and anything left failing.
- **A constellation of the session**: every finished turn leaves a star, and seven make a figure. `/clear` takes them away.
- **Several sessions at once**: the scene follows the latest, or stays on the one you choose.
- **A history of your sessions**: turns, time, tools and failures. Off by default, and only on your computer.
- **Desktop alerts** when Claude needs you and you are looking elsewhere (off by default).
- **Nineteen themes**, each with its own drawing and movement. Hide the ones you don't like, or [make your own](docs/THEMES.md).
- **Replay and video** of the last turn, recorded in your browser.

![The nineteen themes](docs/img/themes.jpg)

The [reference](docs/REFERENCE.md) covers each part of the scene, the themes, the settings and the keyboard.

## What it runs, reads and sends

```
Claude Code ──hooks──▶ hooks/send.js ──▶ bridge/server.js (127.0.0.1) ──▶ your browser
```

- **Runs**: a small script on Claude Code's hook events, and one local Node process, the bridge, which starts by itself and stays running in the background until you stop it or restart the computer. No dependencies.
- **Reads**: the hook events, and from Claude Code's local files the figures it needs, such as token counts, the model and the auto-compact setting. What Claude writes is read only if you turn on **Comments**. The page asks you the first time.
- **Sends**: nothing. There are no analytics and no accounts, and the page loads nothing from other servers.
- **Changes**: nothing, unless you ask. `/deus-context` wraps your status line in Claude Code's `settings.json`, and `/deus-context off` puts it back. **History** saves one small file of figures, and a button deletes it.
- **Can't get in Claude's way**: the hook gives up in a few seconds at most, always succeeds and never answers a permission for you.

The details, including what stays in memory, are in [PRIVACY.md](PRIVACY.md).

## Help

Questions and bugs: [open an issue](https://github.com/MementoMori2323/deus-ex-machina/issues). Common problems are in the [reference](docs/REFERENCE.md#troubleshooting). What changed in each version is in the [changelog](CHANGELOG.md), and [CONTRIBUTING.md](CONTRIBUTING.md) explains how to help.

This is an independent project. It is not made or endorsed by Anthropic. Claude and Claude Code belong to Anthropic.

---

## Español

**Deus Ex Machina** convierte los hooks de Claude Code en una escena viva: piensa (anillos que respiran), usa herramientas (líneas de energía y burbujas con la llamada real), lanza subagentes (planetas en órbita con su tarea y sus herramientas), pide permiso (todo se tensa en ámbar), compacta (todo colapsa a un núcleo) y termina (un pulso de cierre). El anillo exterior es el uso real de contexto.

**[Pruébalo en el navegador](https://mementomori2323.github.io/deus-ex-machina/)**, sin instalar nada.

1. Instala el plugin: `/plugin marketplace add MementoMori2323/deus-ex-machina` y `/plugin install deus-ex-machina@deus-ex-machina`.
2. Escribe **`/deus`** en Claude Code: abre la escena en tu navegador (http://127.0.0.1:7777).
3. Trabaja con Claude Code. La insignia pasa a **En vivo**.
4. Para actualizar tras cambios en `main`: `/plugin marketplace update deus-ex-machina`.

**Ultracode:** con `/effort ultracode on` todos los estados se encienden en fuego. Para comprobar que se detecta, abre http://127.0.0.1:7777/state y busca `"ultra":true`. Se enciende y se apaga solo, según lo que tenga activo Claude. Guía completa: [docs/GUIA.md](docs/GUIA.md).

**Privacidad:** todo se queda en tu equipo. La primera vez, la página te pregunta si quieres ver los comentarios de Claude; hasta que digas que sí, no se leen. El historial está apagado y, si lo activas, guarda solo cifras. Detalles en [PRIVACY.md](PRIVACY.md).

Concepto: Abe · MIT License
