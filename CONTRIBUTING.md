# Contributing

Ideas, bug reports and themes are welcome, in English or Spanish.

- **A bug**: [open an issue](https://github.com/MementoMori2323/deus-ex-machina/issues) with your system, `claude --version`, `node --version` and what you expected to see. Issues are public: `http://127.0.0.1:7777/#state` helps, but it names your project, files and commands, so take out what you don't want to share.
- **A security problem**: report it privately, as [SECURITY.md](SECURITY.md) explains.
- **A theme**: [docs/THEMES.md](docs/THEMES.md) has a template and what to look after.
- **Code**: for anything big, open an issue first so we can agree on it.

## Working on it

You need Node 18 or later. There is nothing to install.

```bash
npm start     # the bridge, with a log of every event
npm test      # all the tests
npm run build # the page as one file, dist/deus-ex-machina.html
```

What every change has to keep:

- **No dependencies**, and nothing loaded from other servers.
- **Claude Code never waits for it**: the hook always succeeds, quickly, and prints nothing.
- **Nothing is read, kept or shown beyond what [PRIVACY.md](PRIVACY.md) says.** If a change needs more, it has to be off by default and explained there.
- **Every text in English and Spanish.**

Tests run on Windows for each pull request. If you work on macOS or Linux, run `npm test` there too.
