<h1 align="center">OpenFX</h1>
<p align="center"><strong>Pixel art effects and game interfaces, made in your browser.</strong><br>
133 presets · 7 collections · PNG sprite sheets, layers and JSON</p>

<p align="center">
  <a href="https://openfx-vercel.vercel.app/"><b>Launch OpenFX ↗</b></a> &nbsp; · &nbsp;
  <a href="https://github.com/selimagirel/OpenFX/raw/refs/heads/main/docs/OpenFX-Showcase.mp4"><b>Watch the 30-second demo</b></a> &nbsp; · &nbsp;
  <a href="docs/guide.md">First project</a> &nbsp; · &nbsp;
  <a href="docs/controls.md">Controls</a> &nbsp; · &nbsp;
  <a href="https://github.com/selimagirel/OpenFX/archive/refs/heads/main.zip">Download ZIP</a>
</p>

<p align="center"><a href="https://openfx-vercel.vercel.app/"><img src="docs/preview.gif" width="840" alt="OpenFX editor previewing a sword swing and palette changes"></a></p>

Pick a sword swing, tune the hit frame, and export the trail for your own character. Or start with a complete menu and export the background, buttons and text as separate layers. The [first project guide](docs/guide.md) walks you through a fire sword from palette selection to playback in a game.

## 36 game screens · 15 new examples

[Watch the 30-second launch film](https://github.com/selimagirel/OpenFX/raw/refs/heads/main/docs/OpenFX-Screens.mp4) · [Explore the screen controls](Screens.md) · [Layer export guide](docs/controls.md)

[![Fifteen new OpenFX screens, from Hero Maker to Ready Room](docs/gallery/guild.png)](docs/OpenFX-Screens.mp4)

Open **Screens → Hero Maker** to name a hero, swap colors and turn the sprite. Try **Formation** to trade party positions or **Blueprint Dock** to place buildings. Switch between Classic and seven material finishes in the inspector. Export a complete 320 × 180 scene or extract individual elements with their positions.

The previews use local example data. Connect the exported art to your own game logic for rewards, saving and multiplayer.

## Armory · Field Kit 01

[Watch all 15 weapons fire in 30 seconds](https://github.com/selimagirel/OpenFX/raw/refs/heads/main/docs/OpenFX-Armory.mp4) · [Loadout and export guide](docs/controls.md#armory)

[![The OpenFX weapon wall with 15 pixel weapons](docs/gallery/armory.png)](docs/OpenFX-Armory.mp4)

Open **Armory → Loadout** to choose a primary, a sidearm and two pieces of gear. Try **Rook 16** for a three-shot burst, **Crow 12** for a spread or **Vector** for a plasma beam. Export the weapon and effects together or as two aligned animations.

## Inside the editor

| Main Menu · Duskward | Night Market · Winter Oath |
| :---: | :---: |
| ![Castle at dusk with stacked menu buttons](docs/gallery/title.png) | ![Weapon inventory and greatsword purchase panel](docs/gallery/market.png) |
| **Skill Tree · Star Path** | **Dialogue · Lyra** |
| ![Branching skill tree with unlocks and point counter](docs/gallery/skills.png) | ![Character portrait and dialogue over a moonlit lake](docs/gallery/dialogue.png) |

Explore [all 36 screens](Screens.md) or build a custom layout with [panels and nine-slice borders](Panels.md).

## Run locally

Download and unzip the source. In the folder containing index.html, start a local static server with Python 3.

```sh
python3 -m http.server 5230 --bind 127.0.0.1
```

On Windows you can use `py -m http.server 5230 --bind 127.0.0.1`. Open [OpenFX on localhost](http://127.0.0.1:5230/). Press Ctrl+C in the terminal to stop. Opening the HTML directly from disk can block JavaScript modules.

No package installation, build step or API key is required. A recent desktop browser with Canvas 2D and ES modules is recommended. Preset settings are stored in local browser storage for the current address. Exports are downloaded to your computer.

## Choose a collection

| Collection | Presets | Try first |
| --- | ---: | --- |
| Attack | 10 | Sword Slash, Arrow Shot, Dash Strike |
| Astral | 10 | Event Horizon, Rune Gate, Lotus Pulse |
| UI | 22 | Coin Collect, Combo Flame, Cooldown Wipe |
| HUD | 21 | Ability Grid, Health Bar, Radar |
| [Armory](docs/controls.md#armory) | 27 | Moss 76, Rook 16, Vector, Winter Oath |
| [Panels](Panels.md) | 7 | Timber Pack, Grove Bar, Border Atlas with 32 nine-slice borders |
| [Screens](Screens.md) | 36 | Guild Satchel, Input Lab, Night Market |

## Export

- **Current frame PNG** captures one selected frame.
- **Sprite sheet + JSON** packs a complete clip. **Individual PNGs + JSON** keeps frames separate.
- **Layered PNGs** exports a current-frame stack or animation for Panels and Screens. Each ZIP includes a preview and a layout manifest.

Character preview is a positioning aid. Attack exports include the weapon and effects, excluding the actor. Screens demonstrate visual states and interactions. Connect game logic in your own project.

See the [guide](docs/guide.md) for an engine import checklist and a working JavaScript example. The project can also be served directly from a static web host. Keep filenames and relative paths intact.

## Contribute

Built by [Selim.py](https://x.com/SelimPy). To add a preset or improve an export, read the [contributing guide](CONTRIBUTING.md). Include a preview and the settings needed to reproduce it.

## License and credits

Original OpenFX code is available under the [MIT License](LICENSE). See [credits and asset provenance](CREDITS.md) for the preview character, generated art, and bundled third-party licenses.
