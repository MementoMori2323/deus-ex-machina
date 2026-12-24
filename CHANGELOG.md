# Changelog

Each version published from `main` becomes a [release](https://github.com/MementoMori2323/deus-ex-machina/releases) with the notes below.

## 1.22.0

**After updating, start Claude Code again and type `/deus` once.** Sessions that were open keep the old hook, which the new bridge no longer listens to, and your browser needs its key.

- **The bridge is only yours.** It now talks only to who has your key, a random one it keeps in your user folder. Other users of the computer and programs without it can't see your activity or send events.
- **What the hook sends is sealed** (AES-256-GCM). If another program takes the bridge's port, it can't read your prompts, change them or use them again, and `/deus` tells you.
- **Each client can do only what it needs.** The page sees the scene and chooses the session. Your own scripts get a key that can only look: [how to use it](docs/REFERENCE.md#the-key). `/state` in the browser is now http://127.0.0.1:7777/#state.
- [SECURITY.md](SECURITY.md) explains what all this covers and what it can't.
- Another website, or another program's page on `localhost`, can no longer make the bridge read Claude's comments or change the session on the scene.
- An event with unexpected data no longer stops the bridge.
- A session whose terminal you closed leaves the scene in a few seconds instead of half an hour. One that is still open stays, however long it waits for a permission.
- If the bridge starts in the middle of a turn, it follows it from the next call instead of waiting for your next prompt.
- The scene no longer stays on "done" when the last call reports after the turn ended.
- With several calls at once, or subagents that start apart, it keeps working until the last one ends.
- **A permission you refuse clears the alert.** It used to stay amber, or on the tool, until something else happened; so did a call that a rule blocked. The bridge now sees in the transcript that the call is over: [what it reads](PRIVACY.md). An open question also stays in sight while other calls go on, and with several at once, until you have answered them all.
- Pressing `Esc` with a message waiting no longer stops the turn that starts with it.
- A session you ended no longer comes back because one of its last hooks was slow.
- `/deus` also writes a link in the chat, to open the view in another browser.
- **Lighter.** The bridge reads only what is new in the transcript instead of its last megabyte every time, so each event costs it about 18 times less. The hook takes less than in 1.21.0 even though it now seals what it sends. After a minute at rest the scene draws half the frames, which is 30 to 40% less work, and all of them again as soon as anything happens.
- After compacting, the context no longer takes a model you used before for the one in use.
- Tested on macOS and Linux too, with every change.
- The first call of a turn no longer disappears when it arrives before the prompt.

## 1.21.0

- **Clawd is back**, in its room at night, with a hat for each kind of tool. It had been out since 1.18.0. The labels now keep off its face.
- **Disco, a new theme.** Clawd is at the decks of a club full of little ones. Every call is one more on the dance floor, with the hat of its kind on a tile of its color, and a spotlight on the one that is running. Subagents dance on hanging platforms and the context is the ring around the mirror ball. When it needs you the music stops, everybody looks at you and the screen asks `ALLOW?`. To compact, they all crouch and the ball takes the light in. The turn ends with Clawd riding over the crowd.
- **Chef, a new theme.** Clawd runs the kitchen of a restaurant, and every call is one more layer of a burger: lettuce to read, cheese to edit, a patty for the shell, onion for the web, bacon for an agent, an egg for the rest. It fries in the pan while it is running and jumps to its place when it is done; one that failed is burnt. Subagents are cooks with a stove of their own, and the context is the dial on the hood. When it needs you, an order comes down with `ALLOW?`. To compact, Clawd jumps on a press and squashes the burgers. The turn ends with all of it in one giant burger, first call at the bottom and Clawd on top.
- **Atlas, finished off.** The dividers used to vanish with every call and lost half their body when they measured the top of the coast. They now stay out for the whole turn, in sight, and stand on their last step while Claude works; so does the quill. Ships sail round the island instead of over it. The sea serpent comes out in front of the circle, which used to cross its face. The words on the scene have a cartouche of their own, `HIC SVNT DRACONES` no longer falls off the view, and Ultracode sets the foot of the chart on fire with engraved flames.
- For theme authors: `course`, `burns` and `pixels`, and signs that are not a box, in [the theme guide](docs/THEMES.md).

## 1.20.0

- **Atlas, a new theme**, and the first one on light paper: an old sea chart where every call draws a stretch of an island. Subagents are ships, a sea serpent asks for permission, the map folds to compact, and the end of the turn traces the whole route. It is among the six shown first, and Ink moves to seventh place.
- **Night train, a new theme.** An engine crosses a lagoon at night and every call couples a car behind it, in its color and longer the longer it takes, so the train is the turn. Subagents run on their own tracks, the moon waxes with the context, a giant red signal asks for permission, compacting is a tunnel, and the turn ends at a lit station.
- **Departures, a new theme.** A split-flap board with the state in letters you can read from across the room, and a row for each subagent and each of the last calls with its time and result. When idle it tells the time.
- Themes no longer have to be round: they can place the calls and the subagents wherever they want. [The theme guide](docs/THEMES.md) explains how.
- Themes can now be light: `light` in [the theme guide](docs/THEMES.md).
- **A failed call is no longer an alert.** It gives the scene a red jolt of about a second and leaves its cross. The full alert is now only for what needs you: a permission, or a turn stopped by an API error. Press `8` to see one in the demo.
- **Labels keep out of each other's way.** A subagent's label moves round it to the freest side instead of always hanging below, and the bubbles rise where there is room. They no longer cover Claude, the other labels or the words on screen, except for a moment when it is very crowded.
- **The words grow with the screen.** On a large monitor the status, the names, the bubbles and the summary stayed as small as on a laptop. In ambient mode they now take the same share of the scene on any monitor: half as big again at 1920×1080, twice as big at 2560×1440. The page and small screens look the same.
- **Terminal and Forest tell their states apart.** They used to change little more than color. Terminal now asks `ALLOW?` in giant letters that never blink off, waits at a prompt when idle and explores folders while it thinks. In Forest the spirit sleeps at the foot of the tree, fireflies orbit it while it thinks, the sun comes in while it works, and two huge eyes open when it needs you.
- **Cyberpunk is lighter.** The end of a turn costs about half as much to draw, and waiting or having finished, about a third less. It looks the same.
- A pending permission stays on screen when another call fails at the same time. Before, the failure replaced the alert and then cleared it.
- Without `/deus-context`, the permission alert clears when the approved tool ends, as the guide said.
- Following another session on the same turn number no longer mixes up the stars.

## 1.19.0

- **Stay on one session.** With several open, choose which one the scene follows: with the buttons under it, a click on a ringed planet, or `P`. Another session that needs your permission still alerts you.
- **A demo to try without installing**, and the steps to install it next to the scene.
- The page shows six themes first, with a button for the rest.
- A guide and a template to make your own theme.
- The README animations weigh less than half as much.
- Automatic tests on Windows for every change.

## 1.18.1

- The bridge only answers requests addressed to itself, so a website can't read it by pointing its own domain at your computer.
- A security policy, with private reporting.

## 1.18.0

- The Clawd theme is out until there is permission to use the mascot.

## 1.17.0

- A constellation of the session: every finished turn leaves a star.

## 1.16.0

- Every theme ends a turn in its own way.

## 1.13.0

- `/clear` has its own animation, and the end of a turn shows what each subagent did.

## 1.11.0

- Hide the themes you don't want.

## 1.9.0

- Replay the last turn and save it as a video.

## 1.8.0

- A summary at the end of each turn. Background subagents stay in the same turn.

Earlier versions are in the [commit history](https://github.com/MementoMori2323/deus-ex-machina/commits/main).
