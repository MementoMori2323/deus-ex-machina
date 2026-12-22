# Privacy

Deus Ex Machina runs entirely on your computer. It has no servers, no accounts and no analytics, and it sends nothing over the internet.

*[Español abajo](#privacidad).*

## What it reads

| Source | What for | What is kept |
|---|---|---|
| Claude Code's hook events: your prompt, tool calls and their results | to know the state and name each tool call | short labels such as `Edit · auth.ts` or `Bash · npm test`, how long each call took, whether it failed, the outcome of test runs and the lines changed per file |
| The session's transcript, a file Claude Code keeps on your computer | the context ring and Ultracode | token counts, the model, the context window, the Claude Code version and whether Ultracode is on |
| The same transcript, **only while a page with Comments on is open** | to show what Claude writes | the comments of the current turn and those in the last recorded turn, and the first line of what each subagent reported |
| Claude Code's settings files | the auto-compact window | nothing else in them is used |
| Names of subagents, from the session's local files | to label each one | the name |

To find those figures the bridge has to go through the end of the transcript, which also contains your conversation. It does not keep or show the rest. Your prompts and Claude's private reasoning are never shown.

## Comments are your choice

**Comments** shows what Claude writes as it works. The page asks you the first time and remembers your answer; the button changes it whenever you want. Until you say yes, the bridge does not extract that text. When you turn it off, and no other page has it on, what it had read is deleted from memory, including from the replay.

## History is your choice

**History** is off until you turn it on in the page. While it is on, the end of each turn adds a line of figures to `deus-ex-machina/history.json`, in Claude Code's own folder (`~/.claude`):

- the name of the project's folder, when the turn ended, how long it took and how it ended
- how many tool calls of each kind, failures, subagents, changed files and lines, and whether the tests passed
- the first characters of the session's id, to group its turns

It never saves prompts, commands, file names or what Claude writes. It keeps the last 2,000 turns. **Stop saving** turns it off and keeps the file, and **Delete the history** erases what was saved.

## Where it stays

- Everything is kept **in memory** by the bridge and disappears when it stops. No activity is written to disk unless you turn on **History**.
- The page saves your preferences (theme, language, buttons) in your browser.
- The bridge listens on `127.0.0.1`, so other computers can't reach it. Other programs on your own computer can.
- A video you save goes wherever you save it. It shows the project name, file names, commands and, if Comments is on, what Claude wrote. Look at it before you share it.

## What it changes

Nothing, unless you turn on History (above) or run `/deus-context`. That command edits `statusLine` in Claude Code's `settings.json` and saves two small files in the `deus-ex-machina` folder next to it: the script and your previous status line. `/deus-context off` puts your status line back.

## Questions

[Open an issue](https://github.com/MementoMori2323/deus-ex-machina/issues). Issues are public, so don't include private data.

---

# Privacidad

Deus Ex Machina funciona por completo en tu equipo. No tiene servidores, cuentas ni analítica, y no envía nada por internet.

- **Qué lee:** los eventos de Claude Code (tu mensaje, las herramientas y sus resultados) y, de los archivos locales de la sesión, las cifras que necesita: tokens, modelo, ventana de contexto y si Ultracode está activo.
- **Qué conserva:** etiquetas cortas como `Edit · auth.ts`, duraciones, fallos, resultado de los tests y líneas cambiadas. Solo en memoria: se borra al cerrar el puente.
- **Historial:** apagado hasta que lo actives en la página. Mientras está activo, al acabar cada turno guarda en `deus-ex-machina/history.json`, dentro de la carpeta de Claude Code (`~/.claude`), el nombre de la carpeta del proyecto, cuándo acabó, cuánto duró y cómo, las cifras de herramientas, fallos, subagentes, archivos y líneas, si pasaron los tests y el principio del identificador de la sesión. Nunca tus mensajes, comandos, nombres de archivos ni lo que escribe Claude. Guarda los últimos 2.000 turnos. **Dejar de guardar** lo apaga y conserva el archivo; **Borrar el historial** borra lo guardado.
- **Comentarios de Claude:** tú decides. La página te pregunta la primera vez y recuerda tu respuesta. Hasta que digas que sí, el puente no extrae ese texto, y al apagarlos borra lo que había leído, también de la repetición. Incluye la primera línea de lo que informó cada subagente.
- **Tus mensajes y el razonamiento privado de Claude** no se muestran nunca.
- **Qué cambia:** nada, salvo que actives el historial o uses `/deus-context`, que envuelve tu línea de estado. `/deus-context off` la deja como estaba.
- **Vídeos:** se graban en tu navegador y no se suben. Muestran el proyecto, archivos y comandos: revísalos antes de compartirlos.
