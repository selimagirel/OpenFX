# OpenFX control reference

A browser-based pixel effects studio by [Selim.py](https://x.com/SelimPy).

Run `python3 -m http.server 5230 --bind 127.0.0.1` in this directory, then open http://127.0.0.1:5230/. No install or build required.

Attack contains ten standalone combat effects. Attack size scales around the centre. Increase Windup to delay the action while keeping the clip duration fixed. Use Mirror for left-facing attacks.

Choose an effect and adjust its resolution, frame count, playback speed, glow, particle density and six palette stops. New seed varies particles. Settings are saved locally per effect. Space toggles playback. Use left and right arrows for individual frames. Escape exits the enlarged stage.

Export the current transparent PNG, a ZIP of frame PNGs, or a sheet ZIP. Both ZIPs include atlas.json. Coordinates use the top-left origin in pixels. The pivot is the center of each cell. Frame durations are milliseconds. Astral and Attack have transparent endpoints. Pause before exporting a single frame. Zoom, stage background and grid are preview-only. The Screens layer selector controls whether the scene is exported.

Original code is MIT licensed. Bundled third-party files include Lucide (icons.js), fflate (fflate.js) and Inter (inter.woff2). Their licenses are included.

Attack previews use Onyx from OpenSprite and a custom pose sheet. The 192 × 128 stage uses a 52 px character, a shared logical grid and a subtle ground line. The Character switch is available only in Attack. Astral always displays standalone effects. Held weapons stay visible at rest on stage. The FX timeline and downloads keep transparent endpoints and omit the character and stage. Select the FX-only view to check actual output resolution.

## UI collection

Select UI for 22 animated interface elements. Click the stage to replay a sequence. Hover over Marching Brackets to replay its focus motion. Use Label or Value on supported presets to change the displayed copy, counter, or score. The coin value is the starting balance. The combo value is the final tier. UI exports use a 128 px design grid, 36 frames at 24 FPS by default. Use 128 or 256 px for fine lettering. UI animations keep their resting states, and full-screen wipes and the health vignette intentionally reach the canvas edges. The atlas loop flag identifies repeating sequences. The preview repeats one-shot animations when Loop is enabled.

## HUD collection

HUD adds 21 interface components. Choose a preset, then use State / style to switch between variants or select a specific interaction state. Click slots, tabs, step markers or window controls on the stage. Drag the inventory thumb, or adjust the sound and HUD controls independently. Hover over the rune to preview its tooltip. Reset returns the selection to its demo settings.

The window uses fixed corner details with variable width. Exports are rasterized PNGs with atlas metadata. They do not include engine-specific widget code. For reusable static controls, select the desired state and export Current frame PNG. Use a 128 or 256 px cell for best text legibility.

### GUI themes

In HUD and UI, choose Gilded Navy for warm brass on midnight blue or Arcade Night for high-contrast indigo and yellow. Hover a swatch to identify its role. Editing a swatch creates a custom theme for that preset. The six effect colors below control animation accents independently. Selecting another GUI theme replaces custom material colors. The transparent exports use the same colors as the preview.

### Armory

**Field Kit** adds 15 weapons. Go to **Armory** or append `#armory` to the editor URL. Click the stage to replay. Use **1×** to inspect the native pixels.

1. Open **Weapon wall** to see the collection or download the full poster. Close the wall to return to the loadout.
2. Select a weapon and choose **Equip** to fill its primary or sidearm slot. Click two equipment icons. Each new selection replaces the older choice. Equipment choices are inventory data and do not modify the weapon art.
3. **Save kit** downloads your selections as JSON. **PNG** saves the trimmed weapon. **Edit in OpenFX** opens that weapon on the timeline.
4. Adjust the effect palette, glow, particles, frame count and playback speed. Use **Preview and export** to choose **Weapon + FX**, **FX only**, **Weapon only · recoil** or **Still weapon**. For a single sprite, choose **Current frame PNG**.

For separate layers, export **Weapon only · recoil** and **FX only** with identical settings. Keep the transparent frames. Both clips use 160 × 64 cells and a shared muzzle pivot in the JSON atlas. Overlay them at the same position with FX on top. The default cycle lasts 24 frames at 24 FPS.

**Classic Armory** includes twelve inventory icons. These use a 64 × 64 pixel grid. Each default loop is 36 frames at 18 FPS. The six palette stops tint the enchantment while keeping metal and leather distinct. Glow controls highlight intensity. Particles and New seed vary the motes. Use Mirror for the opposite facing and single-frame PNG for static inventory art. For even pixel widths, choose 64, 128, 192 or 256 px at 100% item size. The pivot is the center of the inventory tile.

See [Panels and nine-slice borders](../Panels.md) for placement and import instructions.

See [Game screens](../Screens.md) for interactive mockups, layer modes and the export format.

## Layers, screen sizes and color

Screens are 320 × 180 (16:9). In Panels, Canvas lets you keep a component at its native size or place it on a transparent 384 × 216 (16:9) canvas. The two hotbars sit eight pixels above the bottom. Other components are centered. No pixels are stretched. Native sizes remain the default for existing presets. The 1× control changes the preview only.

Select **Layered PNGs · current frame** for a single editable stack, or **Layered PNGs · animation** for all timeline frames. Each ZIP contains preview.png, layers.json, and transparent, cropped PNGs. Layer names identify visual groups such as slots, buttons, icons, text, and frame decorations. A group may include related details such as the glint on a label. Read frames in order, clearing the canvas between frames. For each layer draw its file at x,y at native size in ascending z order, using normal source-over blending. A layer may be absent in a frame. Identical images can be referenced more than once. Layout rectangles include widescreen offsets. For nine-slice templates, use the existing Sprite sheet + JSON format.

Color style applies to all presets. Graphite uses neutral grays, Paper is a four-tone warm monochrome, and Sage is a tinted green ramp. They retain the original palette and alpha. Switch to Full color to undo. Color style is saved separately per preset.

## Screen collection

Choose **Screens** and select one of 36 templates. Click inside the preview to change the sample state. For a consistent set, pick **Classic** in Screen style on each template before customizing its swatches. To compare material treatments, try Royal Ivy, Sea Glass, Rosewood or Winter Pine on Guild Satchel.

Use the [screen guide](../Screens.md) for individual controls and export details. For local development open `/#hero` to jump directly to Hero Maker.
