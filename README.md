# Video effects for YouTube

A browser extension that adds 40 live video effects to YouTube on the web. Pick one from the player's own gear menu, under **Video effect**.

This is an unofficial, modified version of [Shader Studio](https://github.com/ducklingmac/Shader-Studio) v1.3.0. It includes 34 effects converted from [Morphe](https://github.com/MorpheApp/morphe-patches/pull/5137). It isn't made or endorsed by Shader Studio, Morphe or YouTube.

## Install

Works in Chromium browsers. Tested in Brave and Helium on Windows.

1. Click **Code > Download ZIP** on this page and extract it somewhere permanent. The browser runs the extension from that folder.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the extracted folder (the one containing `manifest.json`).
4. Refresh any open YouTube tabs.

## Use

- **In the player:** gear icon > **Video effect**, then pick one. Choose **Off** to go back to normal.
- **In the toolbar popup:** switch modes, edit or create effects, adjust the ambient light and set the performance level.
- **Alt+E** on YouTube cycles through the modes.

Everything is off until you pick an effect. If videos stutter, change Performance from **High** to **Balanced** or **Light**.

**Some effects flash or flicker**, especially the ones that react to music. Take care if you are sensitive to flashing lights.

## Effects

- **Better picture:** Enhance (low, medium, high), Vivid colors, More contrast, Sharpen, Brighten dark scenes, Warm colors, Color blind assist (deuteranopia, protanopia, tritanopia), Black and white
- **Fun:** Alien colors, ASCII art, Comic book, CRT TV, Fisheye, Inverted colors, Mirror image, Neon edges, Night vision, Old film, Pencil sketch, Pop art, Puzzle, Rainbow, Retro handheld, Retro PC, Thermal camera, Tilt-shift, Tiny planet, Underwater, VHS tape, Video wall, Kaleidoscope
- **Reacts to music:** Concert LED Wall, Water Ripple, Beamer Kaleido, Spectrum Tunnel, Rotating Geometry

## Privacy

The extension runs only on `www.youtube.com`, and its only permission is `storage`, for your settings. It makes no network requests and has no analytics.

## Changes from Shader Studio v1.3.0

Made on 27 December 2026:

- `morphe.js` (new): 34 effects converted from Morphe
- `player-menu.js` (new): the **Video effect** entry in YouTube's gear menu
- `shared.js`: helper functions used by those effects; the extension starts switched off
- `content.js`, `popup.js`: High quality by default, drawn up to 2560 pixels wide (was 1920)
- `popup.html`, `popup.css`, `manifest.json`: load the new files, scrolling effect list, licence link

## Known limits

- The gear menu entry depends on YouTube's page layout, so a redesign could hide it. The toolbar popup doesn't depend on that menu.
- Beamer Kaleido, Spectrum Tunnel and Rotating Geometry load without errors, but haven't been tested with sound in this version.

## Licence

This version as a whole is under the [GNU GPL v3](LICENSE.txt), because it includes Morphe's GPLv3 code.

- Shader Studio: Copyright (c) 2026 ducklingmac, [MIT licence](LICENSE-Shader-Studio.txt)
- Morphe effects: Copyright 2026 Morphe, GPLv3, with the terms in [NOTICE.txt](NOTICE.txt)
