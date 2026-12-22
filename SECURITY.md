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
- Claude's comments being read or shown while **Comments** is off
- `/deus-context` damaging `settings.json` or running something other than your own status line
- activity being written to disk or sent over the internet

## Known limits

These are how it works today, not vulnerabilities:

- The bridge has no password. Other programs on your computer can read it and send it events.
- `DEUS_HOST` can make the bridge listen beyond `127.0.0.1`. Anyone who can reach that address can then see your activity, so leave it alone unless you trust the network.

For anything that isn't a vulnerability, [open an issue](https://github.com/MementoMori2323/deus-ex-machina/issues). [PRIVACY.md](PRIVACY.md) explains what is read and kept.

---

# Seguridad

**No abras un issue público.** [Repórtalo en privado en GitHub](https://github.com/MementoMori2323/deus-ex-machina/security/advisories/new); solo lo ve quien mantiene el proyecto. Puedes escribir en español.

- **Qué incluir:** la versión, tu sistema operativo, tu versión de Node.js, los pasos para reproducirlo y qué podría hacer alguien con la falla. Quita antes los datos privados.
- **Versiones con soporte:** solo la última.
- **Qué esperar:** lo mantiene una sola persona, así que no hay plazo garantizado. Da tiempo para corregirlo antes de publicar los detalles.
- **Qué cuenta:** por ejemplo, que una web u otro equipo lea los datos del puente o le mande eventos con los ajustes por defecto, que un evento ejecute código, o que se lean los comentarios de Claude con **Comentarios** apagado.
- **Límites conocidos:** el puente no tiene contraseña, así que otros programas de tu equipo pueden leerlo. Si cambias `DEUS_HOST`, también podrá verlo quien alcance esa dirección.
