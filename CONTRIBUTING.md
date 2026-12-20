# Contributing

Run the app using the [local setup](README.md#run-locally). Keep changes focused and include a small preview or steps to reproduce visual changes. Use original or appropriately licensed assets with source and license details. Avoid adding remote runtime requests.

## Where to edit

| Change | Files |
| --- | --- |
| Controls, settings, export and stage | app.js, index.html, style.css |
| Catalog, dispatch and lighting | effects.js, radiance.js |
| Attack paths, timing and actor alignment | attacks.js, motion.js, performance.js, anchors.js |
| UI widgets and materials | ui.js, hud.js, gui.js |
| Field Kit, loadout and projectile effects | fieldkit.js, guns.js, rack.html, shots.js |
| Inventory sprites | armory.js, loot.js |
| Panels and game screens | panels.js, screens.js, dusk.js |
| Layer capture and monochrome output | layers.js, tones.js |

Preset positions are used by localStorage, dispatch and several controls. Preserve existing indices. When adding a preset, update category boundaries, display counts and range checks together. A palette ramp is six space-separated RGB hex values from dark to light. Test playback before and after recoloring. For a new editable layer, mark a boundary with the renderer's layer callback before drawing the element.

## Checks

Run the dependency-free geometry regression with Node.js 22.7 or later.

```sh
node tests/slash.mjs
node tests/guns.mjs
```

The test checks contact timing and blade connectivity across six resolutions, three clip lengths and three windup settings. It does not exercise browser compositing.

For browser changes, inspect all seven categories, change a palette and reload. Compare the Attack character and FX views at contact, including Mirror. Check that a one-shot has transparent endpoints. For layered assets, compare a recomposed frame with preview.png and confirm native and 16:9 offsets. Include the browser version, preset, settings and frame number when reporting an issue.
