# Privacy

Deus Ex Machina runs entirely on your computer. It has no servers, no accounts and no analytics, and it sends nothing over the internet.

*[Español abajo](#privacidad).*

## What it reads

| Source | What for | What is kept |
|---|---|---|
| Claude Code's hook events: your prompt, tool calls and their results | to know the state and name each tool call | short labels such as `Edit · auth.ts` or `Bash · npm test`, how long each call took, whether it failed, the outcome of test runs and the lines changed per file |
| The session's transcript, a file Claude Code keeps on your computer | the context ring and Ultracode | token counts, the model, the context window, the Claude Code version and whether Ultracode is on |
| The last lines of the same transcript, while a tool call is going | to know that a call is over when no hook says so, as when you say no to a permission | that it is over |
| The same transcript, **only while a page with Comments on is open** | to show what Claude writes | the comments of the current turn and those in the last recorded turn, and the first line of what each subagent reported |
| The number of Claude Code's process, which it gives its hooks | to know when you closed a session | the number, while the session is open |
| Claude Code's settings files | the auto-compact window | nothing else in them is used |
| Names of subagents, from the session's local files | to label each one | the name |
| The size of a subagent's own transcript, while it waits for a permission. The file is not opened | to know that you have said no | nothing |

To find those things the bridge has to go through the end of the transcript, which also contains your conversation. It does not keep or show the rest. Your prompts and Claude's private reasoning are never shown.

## Comments are your choice

**Comments** shows what Claude writes as it works. The page asks you the first time and remembers your answer; the button changes it whenever you want. Until you say yes, the bridge does not extract that text. When you turn it off, and no other page has it on, what it had read is deleted from memory, including from the replay.

## Where it stays

- Everything is kept **in memory** by the bridge and disappears when it stops. No activity is written to disk.
- One small file is: `~/.claude/deus-ex-machina/bridge.key`, a random key that keeps other users and programs that don't have it out of the bridge. It says nothing about you or your work and is never sent anywhere.
- The page saves your preferences (theme, language, buttons) and its own key, which can't send or open events, in your browser.
- The bridge listens on `127.0.0.1`, so other computers can't reach it, and only answers to who has your key. [SECURITY.md](SECURITY.md) says what that covers and what it doesn't.
- A video you save goes wherever you save it. It shows the project name, file names, commands and, if Comments is on, what Claude wrote. Look at it before you share it.

## What it changes

Nothing, unless you run `/deus-context`. That command edits `statusLine` in Claude Code's `settings.json` and saves three small files in the `deus-ex-machina` folder next to it: the script, the part of it that uses the key, and your previous status line. After an update of the plugin the bridge renews the first two. `/deus-context off` puts your status line back.

## Questions

[Open an issue](https://github.com/MementoMori2323/deus-ex-machina/issues). Issues are public, so don't include private data.

---

# Privacidad

Deus Ex Machina funciona por completo en tu equipo. No tiene servidores, cuentas ni analítica, y no envía nada por internet.

- **Qué lee:** los eventos de Claude Code (tu mensaje, las herramientas y sus resultados) y, de los archivos locales de la sesión, las cifras que necesita: tokens, modelo, ventana de contexto y si Ultracode está activo. Mientras hay una herramienta en marcha, mira además si su resultado ya está ahí, sin quedarse con él: así sabe que terminó cuando ningún hook lo dice, como al negar un permiso. Si lo pide un subagente, le basta con ver que su transcripción crece: no la abre. También el número del proceso de Claude Code, para saber cuándo cerraste una sesión.
- **Qué conserva:** etiquetas cortas como `Edit · auth.ts`, duraciones, fallos, resultado de los tests y líneas cambiadas. Solo en memoria: se borra al cerrar el puente.
- **Tu clave:** lo único que guarda en disco es `~/.claude/deus-ex-machina/bridge.key`, una clave al azar para que el puente solo hable contigo. No dice nada de ti y no se envía a ningún sitio.
- **Comentarios de Claude:** tú decides. La página te pregunta la primera vez y recuerda tu respuesta. Hasta que digas que sí, el puente no extrae ese texto, y al apagarlos borra lo que había leído, también de la repetición. Incluye la primera línea de lo que informó cada subagente.
- **Tus mensajes y el razonamiento privado de Claude** no se muestran nunca.
- **Qué cambia:** nada, salvo que uses `/deus-context`, que envuelve tu línea de estado. `/deus-context off` la deja como estaba.
- **Vídeos:** se graban en tu navegador y no se suben. Muestran el proyecto, archivos y comandos: revísalos antes de compartirlos.
