# Your first OpenFX asset

[Home](../README.md) · [Inspector reference](controls.md) · [Panels](../Panels.md) · [Screens](../Screens.md)

## Make a fire sword

1. Start the local server as described in the [README](../README.md#run-locally). Choose **Attack → Sword Slash**. Leave **Character** on to see the hand, blade and release together.
2. Press **Space** to pause. Click a timeline frame or step with the left and right arrow keys. The violet trail follows the sword tip during the swing. A crescent travels away after contact.
3. Under **Palette**, choose **Fireball**. Adjust a swatch for a custom color. Keep the first two colors dark and the last two bright to preserve the steel edge. Try **Glow** at 35% and **Particles** at 45% for a quieter effect.
4. Start at **128 px**, **28 frames**, **24 FPS**. Increasing Frames at fixed FPS lengthens the clip. Increasing FPS at fixed Frames shortens it. Windup shifts the hit within the same duration. Attack size scales the artwork within its cell.
5. Toggle **Character** off. Check the effect at the target resolution. A blank first and last frame is expected on these one-shot exports. Pause on a visible frame before saving a still.
6. Choose **Sprite sheet + JSON** in Output and click **Export FX**. Unzip the download and keep sheet.png with atlas.json.

The character stage uses a separate 192 × 128 rehearsal view. The timeline shows the exported FX. Match the center pivot of the exported cell to your actor's attack origin. The PNG does not include an actor rig.

## Customize without losing your palette

**Color style** maps the final image to Full color, Graphite, Paper or Sage. Switch back to Full color to recover the underlying palette. In UI and HUD, GUI theme controls the surfaces and icons separately from the six effect colors. Swatch tooltips identify the material roles.

Settings persist per preset in this browser. Changing the hostname or port creates a different storage area. Export a version before using Reset, which restores that preset's defaults. ZIP settings are a record of the choices. The editor does not import a saved project ZIP.

## Build a widescreen menu

Open **Screens → Main Menu**. Edit the logo in the inspector. Switch Layers between Full scene, Transparent UI and Backdrop only. Click the menu buttons to visit demo states. Use **1×** to judge native pixel density. Try **Night Market** for purchases with demo currency and **Skill Tree** for draggable, zoomable nodes.

For standalone components, open **Panels → Timber Pack**. Choose Empty slots, Sample items or Bare layout. Select a hotbar cell. Keep the native canvas for a tight component, or choose **16:9 · 384 × 216** to add transparent padding. Full screens use 320 × 180. Avoid stretching a 384 × 216 layer directly onto a 320 × 180 scene. Use native panel assets or a shared integer scale.

Choose **Layered PNGs · current frame** for a static stack, or **Layered PNGs · animation** for the timeline. After extracting the ZIP, load layers.json. For each frame clear a transparent canvas of the specified width and height. Draw the layers in order at their x and y coordinates. Layers are cropped, and unchanged PNGs can appear in several frames. Use the file references in the manifest. A hidden element may be absent for a frame.

For buttons and resizable borders, see [nine-slice import](../Panels.md). The regular sheet export includes the extra border assets or screen templates. The layered export contains the active composition.

## Play an exported sheet in a browser

Place the extracted sheet.png and atlas.json next to a new HTML file containing the following code. Serve that directory over HTTP. This example plays the exported frames using the durations in the manifest.

```html
<canvas id="sprite" style="image-rendering:pixelated"></canvas>
<script type="module">
const atlas = await (await fetch('./atlas.json')).json()
const image = new Image()
image.src = atlas.image
await image.decode()
const canvas = document.querySelector('#sprite')
const first = atlas.frames[0]
canvas.width = first.w
canvas.height = first.h
canvas.style.width = first.w * 3 + 'px'
const ctx = canvas.getContext('2d')
ctx.imageSmoothingEnabled = false
let frame = 0
function play() {
  const f = atlas.frames[frame]
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(image, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h)
  frame++
  if (frame === atlas.frames.length) {
    if (!atlas.loop) return
    frame = 0
  }
  setTimeout(play, f.duration)
}
play()
</script>
```

For individual PNG exports, atlas.image is null. Load each frame's filename instead of cropping a sheet. In your game engine, use nearest-neighbor sampling, preserve transparency, disable mipmaps for native-size pixel UI and keep positions on integer pixels. Coordinates start at the top left. A loop flag describes the animation, independently of the editor playback control.
