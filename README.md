# ARCHIVE 006 — Audio-Reactive WebGL Character Showcase

An interactive character showcase built with raw WebGL, the Web Audio API and vanilla JavaScript. It has an audio-reactive wireframe sphere, kinetic Japanese typography, a canvas particle system, six switchable element palettes and an adaptive performance tier.

**Live demo:** _add your CodePen link here_
**Built by:** [The WHD Studio](https://thewhdstudio.com/)

## Features

- Audio-reactive WebGL wireframe sphere and orbital ring (no libraries)
- Web Audio analyser driving the EQ bars, pulse bar and particle speed
- Six element presets: Havoc, Glacio, Fusion, Electro, Aero, Spectro
- Canvas 2D ambient particles (petal, ember, shard or spark shapes)
- Adaptive performance tier (high, balanced, eco) based on device, Save-Data and battery
- Pointer parallax, 3D tilt and a spotlight that follows the cursor
- Full keyboard support, ARIA labels and `prefers-reduced-motion` support
- Responsive from phone to ultra-wide, with safe-area insets

## Project structure

```
├── index.html          # markup
├── style.css           # visual system
├── app.js              # WebGL, audio, particles, UI logic
├── config.js           # character manifest (edit this)
├── favicon.svg
├── character-render.png
├── stage-backdrop.jpg
└── theme-track.mp3
```

## Quick start

1. Clone or download this repo.
2. Serve the folder with any static server, for example the VS Code **Live Server** extension.
3. Open `index.html` and press **Play**.

Open it through a server, not by double-clicking the file. The Web Audio analyser needs a same-origin or CORS-enabled audio file.

## Configuration

Everything is controlled from `config.js`:

| Key | What it does |
| --- | --- |
| `element` | Starting preset: `havoc`, `glacio`, `fusion`, `electro`, `aero` or `spectro` |
| `performance.tier` | `auto`, `high`, `balanced` or `eco` |
| `identity.*` | All on-screen text, including the Japanese typography |
| `assets.*` | Paths to the render, backdrop and audio |
| `fx.particleShape` | `petal`, `ember`, `shard` or `spark` |
| `fx.audioReactive` | Turn the analyser on or off |

## Controls

| Key | Action |
| --- | --- |
| `Space` | Play / pause |
| `M` | Mute |
| `←` / `→` | Seek −5s / +5s |

## Hosting assets on a CDN

To use the project in CodePen or another sandbox, point `config.js` at jsDelivr URLs:

```js
const CDN = "https://cdn.jsdelivr.net/gh/SK-Chaurasiya/Chisa_wuwa@v1.0.0/";
```

The audio element uses `crossorigin="anonymous"`, so the host must send CORS headers. Google Drive and Dropbox links will not work.

## Browser support

Current Chrome, Edge, Firefox and Safari. WebGL falls back gracefully when unavailable.

## Credits and disclaimer

This is a non-commercial fan project and is not affiliated with or endorsed by the original game or its publisher. Character artwork, backdrop and music belong to their respective owners and are included for demonstration only.

- Character artwork: _add artist / source_
- Music: _add track title, artist and licence_

## License

The **source code** is released under the [MIT License](LICENSE). The MIT License does **not** cover the artwork, backdrop or audio files listed above.

---

Designed and developed by [The WHD Studio](https://thewhdstudio.com/).
