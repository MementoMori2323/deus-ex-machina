# Security

*[Español abajo](#seguridad).*

## Report a vulnerability

Please **don't open a public issue**. [Report it privately on GitHub](https://github.com/MementoMori2323/deus-ex-machina/security/advisories/new); only the maintainer sees it.

Include what you can of:

- the version, your operating system and your Node.js version
- the steps to reproduce it
- what someone could do with it

Take prompts, code, paths and any other private data out of logs, screenshots and videos first.

One person maintains this project, so there is no guaranteed response time. Please allow time for a fix before you publish the details. If you'd like credit, say so in the report.

## Supported versions

Only the latest version gets security fixes. Update before you report, in case it is already fixed.

## What counts

Deus Ex Machina runs hooks and a small local server, the bridge, on your computer. Examples of what to report:

- a website or another computer reading the bridge's data or sending it events, with the default settings
- a hook event, a file name or a transcript running code on the computer or in the page
- a program without your key reading the bridge, sending it events, or making sense of what the hook sends
- a key doing more than [it is for](docs/REFERENCE.md#the-key)
- Claude's comments being read or shown while **Comments** is off
- `/deus-context` damaging `settings.json` or running something other than your own status line
- activity being written to disk or sent over the internet

## Known limits

These are how it works today, not vulnerabilities:

- **Programs you run yourself can use your key.** It is a file only your user can read, `~/.claude/deus-ex-machina/bridge.key`, so it stops other users and web pages, not a malicious program running as you. That one could already read Claude Code's own transcripts.
- **Another program can take the port, 7777, before the bridge.** What the hook sends is sealed with your key, so it can't read it, change it or use it again. It can still see when there is activity and how much, and keep the bridge from starting. `/deus` checks who is there and tells you; `DEUS_PORT` changes the port.
- **It could also put its own page at that address.** Your browser would take it for the bridge's and give it the page's key, which can see your activity but not send or open events. Open the view with `/deus`, which checks first, rather than from a bookmark, if you share the computer. If you think it happened, delete `bridge.key`, stop the bridge and type `/deus`: the old keys stop working.
- **`DEUS_HOST` can make the bridge listen beyond `127.0.0.1`.** The key is still needed, but that connection is not encrypted: whoever can watch the network can see your activity and take the page's key. Leave it alone unless you trust the network.

For anything that isn't a vulnerability, [open an issue](https://github.com/MementoMori2323/deus-ex-machina/issues). [PRIVACY.md](PRIVACY.md) explains what is read and kept.

---

# Seguridad

**No abras un issue público.** [Repórtalo en privado en GitHub](https://github.com/MementoMori2323/deus-ex-machina/security/advisories/new); solo lo ve quien mantiene el proyecto. Puedes escribir en español.

- **Qué incluir:** la versión, tu sistema operativo, tu versión de Node.js, los pasos para reproducirlo y qué podría hacer alguien con la falla. Quita antes los datos privados.
- **Versiones con soporte:** solo la última.
- **Qué esperar:** lo mantiene una sola persona, así que no hay plazo garantizado. Da tiempo para corregirlo antes de publicar los detalles.
- **Qué cuenta:** por ejemplo, que una web u otro equipo lea los datos del puente o le mande eventos con los ajustes por defecto, que un evento ejecute código, que un programa sin tu clave lea el puente o le mande eventos, que una clave haga más de lo que le toca, o que se lean los comentarios de Claude con **Comentarios** apagado.

**Límites conocidos.** Así funciona hoy; no son vulnerabilidades:

- **Los programas que ejecutas tú pueden usar tu clave.** Es un archivo que solo tu usuario puede leer, `~/.claude/deus-ex-machina/bridge.key`: frena a otros usuarios y a las webs, no a un programa malicioso que corra con tu cuenta. Ese ya podría leer los transcripts de Claude Code.
- **Otro programa puede ocupar el puerto, el 7777, antes que el puente.** Lo que envía el hook va cifrado con tu clave, así que no puede leerlo, cambiarlo ni reutilizarlo. Sí puede ver cuándo hay actividad y cuánta, e impedir que el puente arranque. `/deus` comprueba quién está ahí y te avisa; con `DEUS_PORT` cambias el puerto.
- **También podría poner su propia página en esa dirección.** Tu navegador la tomaría por la del puente y le daría la clave de la página, que permite ver tu actividad, pero no enviar ni descifrar eventos. Si compartes el equipo, abre la escena con `/deus`, que lo comprueba antes, y no desde un marcador. Si crees que ha pasado, borra `bridge.key`, cierra el puente y escribe `/deus`: las claves anteriores dejan de servir.
- **`DEUS_HOST` puede hacer que el puente escuche fuera de `127.0.0.1`.** La clave sigue haciendo falta, pero esa conexión no va cifrada: quien pueda espiar la red puede ver tu actividad y quedarse con la clave de la página. No lo cambies si no confías en la red.
