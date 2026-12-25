# Duskward • OpenFX Screens

Each example uses 320 × 180 logical pixels. Choose **1×** for native preview or use integer scaling with nearest sampling in your engine. Use **Layers** to switch between a complete screen, transparent UI and the animated backdrop. Each screen remembers its own palette, controls and demo state locally. Reset restores one example.

## Screen style

In Screens, choose **Screen style** in the Inspector. Royal Ivy combines woven gold with blue enamel. Blue Stone uses chipped slate, Sea Glass and Cloud Steel use cool technical edges, Rosewood uses warm grain, Nightfall uses deep red and Winter Pine uses evergreen with berry accents. Classic restores the previous frame treatment. The selector resets the six color swatches, so choose a style before tuning individual colors. Each screen saves independently in this browser.

## Try the controls

- Guild Satchel lets you filter the inventory, select a slot, then equip the item. The mint pin follows the equipped item across filters.
- Input Lab lets you switch between keyboard and gamepad and preview an action. For standalone prompts, open HUD → Key Glyph and choose Keycap, Gamepad or D-pad. HUD → Window Frame includes Braided 1-bit and Brass trim.

- Main Menu opens the save archive, map, settings or quit prompt. Pause includes SFX and music indicators. These are UI examples with independent state, so they do not control your computer, real audio or game saves.
- Save Archive works on three simulated slots. Select Copy and then a destination to replace it. Delete asks for confirmation. Reset restores all three samples.
- Equipment lets you inspect and wear gear. Unit Record shows resistances and selectable status effects.
- Night Market supports scrolling, quantity changes, purchases and sales. Ember Forge consumes materials from the sample stock.
- Quest Log switches between active and completed objectives. Wayfinder supports drag, wheel zoom, travel pins and Fit.
- Relic Draft offers three rewards and a reroll. Run Summary switches between victory and defeat with Flip.
- Drag the Skill Tree, use the wheel or plus/minus to zoom, then select and upgrade nodes.
- Filter the Compendium by discovery and choose a card. Stage Clear offers three reward choices.
- Click Dialogue to advance. In Settings, select a tab, drag a slider, toggle a setting or click a keycap and press a letter. Escape cancels a pending key change.
- Choose a kit in Mod Rack and click sockets to cycle modules. Codex supports direct selection and paging. Confirm accepts Escape.

These are interactive design examples. Demo actions affect only OpenFX preview data. There is no game save system, device setting change, or actual purchase.

## Using the assets

Each directory includes a static complete preview, a transparent first-frame UI sample, an animated sheet and atlas, and two reusable frames in frames.png. Use the editor's Transparent UI mode to generate an animated overlay without scenery. The dialogue and score sequences begin at their initial states. Choose Current frame PNG at the desired timeline position for a finished static state.

Use the atlas frames array for sheet rectangles and millisecond durations. Layout coordinates are local to the top-left of each screen. Layout buttons describe example action, value and hit area. Slots describe item regions. Frames describe panel positions. The two template regions in frames.png have separate uniform slice insets. Preserve the four corners and stretch the center and edge segments independently. The templates are generic skins, not full-screen textures. The assets contain the current rendered state. Connect input and game logic in your engine or use screens.js and dusk.js from the OpenFX source as examples.

## Guild collection

Open the editor at `#hero` to start with Hero Maker. These are interactive art templates with sample data. There is no server, real currency, calendar service or online matchmaking.

- **Hero Maker** uses the inspector for names and the canvas for dyes, facing and class. **Formation** swaps two portraits. **Fighter Select** has separate P1 and P2 selections.
- **Deck Builder** remembers three kits. Select a cost filter, click a pool card to add it, or click an equipped card to remove it.
- **Bestiary**, **Trophy Wall** and **Stage Select** show details on selection. Enter opens the example map.
- **Lucky Chest** spends demo gold. **Daily Gifts** advances with Next Day after each claim.
- **Blueprint Dock** places one plan per click. Rotate changes the facing marker. Turn Snap off for finer placement. Select Demolish and click a building to remove it.
- **Affinity** supports wheel scrolling and daily flags. **Inbox** tracks opened messages and attachments.
- **Battle Commands** spends MP on skills. Ether restores it. **High Scores** filters sample rankings. **Ready Room** copies a sample code on supported browsers.
