# Make a theme

A theme draws Claude, the tool calls, the subagents and the end of the turn in its own way. It is one JavaScript file, drawn on Canvas 2D, with no libraries. *[En español](GUIA.md#añadir-o-quitar-un-tema).*

## Start from the template

```bash
git clone https://github.com/MementoMori2323/deus-ex-machina
cd deus-ex-machina
cp docs/theme-template.js web/js/themes/lighthouse.js
npm run build
```

Open `dist/deus-ex-machina.html#lighthouse`. The template is a complete theme, a small lighthouse, running on the demo. Press `1`–`6` to force each state and `Space` to pause the cycle. After each change, run `npm run build` again and reload.

To see it with a real session, run `npm start` in this folder instead, open the link it prints once, and then http://127.0.0.1:7777/#lighthouse. If the plugin's own bridge is already running, stop it first: `pkill -f bridge/server.js` on macOS and Linux, or end its `node` process on Windows.

## Make it yours

1. Name the file after your theme's id, in lowercase, and use the same id in `theme('id', …)`.
2. Give every function and variable a prefix of its own. All the files share one scope, and a repeated name breaks the page.
3. Fill in `theme()`:

| Field | What it is |
|---|---|
| `es`, `en` | the name in Spanish and in English |
| `states` | six colors as `[r, g, b]`: idle, thinking, tools, done, needs you, compacting |
| `calls` | a color as `'r,g,b'` for each kind of call: `r` read, `e` edit, `b` shell, `w` web, `a` agent, `o` other |
| `main(o, tt, dt)` | draws the background and Claude, on every frame |
| `chip(c, x, y, h, rgb, dim, s)` | draws a tool call |
| `body(c, x, y, R, k, col, d, tt, ph, a)` | draws a subagent. When `d.ses` is true it is another session: give it a ring |
| `fin(c, cx, cy, mn, age, tt)` | draws the finale, for up to 8 seconds |
| `ring` | the context ring: `[dash, gap, width, rounded]`, `null` for a brushed one, or a function |
| `light` | only for a theme on light paper: the color of that paper, as `'#rrggbb'`. The words and the edges of the scene turn to dark ink. Use dark, strong colors in `states` and `calls` |
| `core` | how much of the scene your Claude takes, as a circle `[x, y, radius]` measured from the centre in short sides (`mn`), so that the labels keep clear of it. `[0, 0, 0.16]` if you leave it out |
| `spot(s, cx, cy, mn, tt)` | only if your calls don't go on the circle: where call `s` is, as `[x, y, radius]`. The line to Claude, the entrance and the cross of a failed one are then yours to draw |
| `seat(j, n, cx, cy, mn, tt, p)` | only if your subagents don't orbit: where number `j` of `n` goes, as `[x, y, R, reach]`. `reach` is how many times `R` its drawing takes, so that the label keeps clear |
| `course(cx, cy, mn)` | only if your scene is seen from above: the half width and half height of the way your subagents go round, as `[x, y]`, in place of the orbit in perspective |
| `side`, `zoom` | for a scene that fills the view: how far it goes to each side in short sides (`0.5` if you leave it out), which moves the constellation outwards, and how much the camera leans in, from `1` to `0` for not at all |
| `halo`, `hot` | how much subagents glow, and how much Ultracode warms the colors |
| `pixels` | `true` if your theme is made of big pixels: each one then takes a whole number of pixels of the screen, and the camera keeps still, since the slightest drift makes some look wider than others |
| `burns` | `true` if your theme draws its own flames along the foot of the scene for Ultracode |
| `pic` | leave it out: the picture is added when the theme is accepted |

What `main` gets in `o`: `ctx`, the size `W` and `H`, the centre `cx` and `cy`, the short side `mn`, the color of the moment `col` (and `rg(alpha)` to use it), the weight of each state `w[0]`–`w[5]`, and the last change `pulse`, in seconds.

If your theme puts up a sign when it needs you, leave its box in `o.sign` as `[left, top, right, bottom, margin]`, and `null` when there is none. The ring, the calls and the labels then keep out of it. [Terminal](../web/js/themes/terminal.js) does it. If it is not a box, add a sixth element: a function that draws it again on the canvas it is given, and only its shape is left clear. The sea serpent of [Atlas](../web/js/themes/atlas.js) does that. For themes that leave the circle altogether, look at [Night train](../web/js/themes/train.js) and [Departures](../web/js/themes/board.js).

If your theme restyles the words in `web/css/themes.css`, write sizes as `calc(12 * var(--u))` or in `em`, not in `px`: `--u` grows with the scene, so they stay readable on a large monitor.

## What makes a good one

- **The state reads at a glance.** Someone across the room should tell *thinking* from *needs you*. Test it with `1`–`6`.
- **It moves from one state to the next.** Mix with the weights in `o.w` instead of asking which state it is, and use `run(id, speed)` for anything that turns.
- **It respects reduced motion.** Multiply speeds by `sc`.
- **It is light.** It should hold 60 fps on an ordinary laptop. Avoid `shadowBlur` and `filter`, and create canvases once, not on every frame.
- **It leaves the edges alone.** The status is at the top and the subtitles at the bottom.
- **It is your own work.** No characters, logos or art that belong to someone else.

## Send it

Run `npm test`, which checks the fields, the names and that nothing is loaded from other servers. Then open a pull request with a screenshot or a short video of it (**Save as video** makes one).
