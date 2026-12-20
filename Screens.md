# Duskward • OpenFX Screens

Each example uses 320 × 180 logical pixels. Choose **1×** for native preview or use integer scaling with nearest sampling in your engine. Use **Layers** to switch between a complete screen, transparent UI and the animated backdrop. Each screen remembers its own palette, controls and demo state locally. Reset restores one example.

## Try the controls

- Main Menu has an editable pixel logo. Play opens the skill tree, Load opens the kit preview, Options opens settings and Quit opens the confirmation example.
- Pause has collapsible stats. Resume and Restart return to the example title.
- Night Market accepts scrolling, item selection and purchases with simulated currency.
- Drag the Skill Tree, use the wheel or plus/minus to zoom, then select and upgrade nodes.
- Filter the Compendium by discovery and choose a card. Stage Clear offers three reward choices.
- Click Dialogue to advance. In Settings, select a tab, drag a slider, toggle a setting or click a keycap and press a letter. Escape cancels a pending key change.
- Choose a kit in Mod Rack and click sockets to cycle modules. Codex supports direct selection and paging. Confirm accepts Escape.

These are interactive design examples. Demo actions affect only OpenFX preview data. There is no game save system, device setting change, or actual purchase.

## Using the assets

Each directory includes a static complete preview, a transparent first-frame UI sample, an animated sheet and atlas, and two reusable frames in frames.png. Use the editor's Transparent UI mode to generate an animated overlay without scenery. The dialogue and score sequences begin at their initial states. Choose Current frame PNG at the desired timeline position for a finished static state.

Use the atlas frames array for sheet rectangles and millisecond durations. Layout coordinates are local to the top-left of each screen. Layout buttons describe example action, value and hit area. Slots describe item regions. Frames describe panel positions. The two template regions in frames.png have separate uniform slice insets. Preserve the four corners and stretch the center and edge segments independently. The templates are generic skins, not full-screen textures. The assets contain the current rendered state. Connect input and game logic in your engine or use screens.js and dusk.js from the OpenFX source as examples.
