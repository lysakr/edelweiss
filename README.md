<a id="top"></a>

<p align="center">
  <a href="https://lysakr.github.io/edelweiss/">
    <img src="./assets/banner.svg" alt="Edelweiss Studio" width="100%" />
  </a>
</p>

<p align="center">
  <a href="https://lysakr.github.io/edelweiss/"><b>Launch Studio</b></a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="#interface">Interface</a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="#architecture">Architecture</a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="#quick-start">Quick Start</a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="#script-reference">Reference</a>
</p>

<p align="center">
  <a href="https://lysakr.github.io/edelweiss/"><img src="https://img.shields.io/badge/demo-live-1e4d3b?style=flat-square" alt="Live Demo" /></a>
  <img src="https://img.shields.io/badge/engine-Three.js_WebGL-142e24?style=flat-square" alt="Three.js" />
  <img src="https://img.shields.io/badge/runtime-100%25_browser-b88e3d?style=flat-square" alt="Browser" />
  <img src="https://img.shields.io/badge/output-MP4_%2B_SFX-1f3b33?style=flat-square" alt="Output" />
</p>

---

## Overview

**Edelweiss Studio** is a zero-install, client-side animation workspace for writing and exporting procedural **Three.js / Canvas** scenes directly to **MP4** in the browser. It combines a live code editor, real-time WebGL preview, a 2D-in-3D rendering pipeline (`ricks-pipeline.js`), declarative sound effects, and local IndexedDB archival.

| Capability | Details |
| :--- | :--- |
| **Browser-Native Rendering** | Runs entirely client-side with zero backend or local encoder setup. |
| **MP4 Export Pipeline** | Deterministic frame stepping with `9:16` (Shorts/Reels) and `16:9` aspect ratios. |
| **2D-in-3D Pipeline** | Built-in `ricks-pipeline.js` for stylized 2D character planes inside 3D environments. |
| **Declarative Auto-SFX** | Sync synthesized sound cues directly from a `/* sfx [...] */` comment header. |
| **Local Render Archive** | Automatically stores exported MP4 clips inside IndexedDB for instant playback and download. |

---

## Interface

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/preview-beranda.png" alt="Landing View" width="100%" /><br />
      <sub><b>Landing</b> — Forest Pine &amp; Warm Brass entry</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/preview-studio.png" alt="Studio Workspace" width="100%" /><br />
      <sub><b>Studio</b> — Live code editor &amp; real-time WebGL viewport</sub>
    </td>
  </tr>
</table>

---

## Architecture

<img src="./assets/architecture.svg" alt="Edelweiss Studio Architecture" width="100%" />

---

## Quick Start

**Online** — Open <a href="https://lysakr.github.io/edelweiss/">lysakr.github.io/edelweiss</a>, switch to <kbd>Studio</kbd>, paste a scene script, press <kbd>Run</kbd>, then click <kbd>Export MP4</kbd>.

<details>
<summary><b>Run locally</b></summary>
<br />

```bash
git clone [https://github.com/lysakr/edelweiss.git](https://github.com/lysakr/edelweiss.git)
cd edelweiss
python -m http.server 8000
```

Open `http://localhost:8000` in any modern Chromium or Firefox browser.

</details>

---

## Script Reference

<details open>
<summary><b>Minimal Scene Template (Three.js + Auto SFX)</b></summary>
<br />

```javascript
/* meta {"dur": 8, "ratio": "9:16", "fps": 30} */
/* sfx [
  {"t": 0.3, "type": "whoosh",  "vol": 0.5},
  {"t": 1.2, "type": "sparkle", "vol": 0.7}
] */

const mesh = new THREE.Mesh(
  new THREE.BoxGeometry(1.6, 1.6, 1.6),
  new THREE.MeshStandardMaterial({ color: 0xe5b850, metalness: 0.65, roughness: 0.25 })
);
scene.add(mesh);

return function render(t, D, P, overlayCtx) {
  mesh.rotation.x = t * 1.2;
  mesh.rotation.y = t * 1.8;
};
```

</details>

<details>
<summary><b>Supported SFX Cues</b></summary>
<br />

| Category | Identifiers |
| :--- | :--- |
| **Impact & Motion** | `boom`, `whoosh`, `thud`, `knock`, `clang` |
| **UI & Accent** | `pop`, `beep`, `sparkle`, `alarm`, `creak` |
| **Environment** | `rocket`, `splash`, `bubbles`, `underwater`, `sonar`, `waves` |

</details>

<details>
<summary><b>Project Structure</b></summary>
<br />

```text
edelweiss/
├── index.html
├── js/
│   ├── studio.js
│   ├── ricks-pipeline.js
│   └── ...
├── assets/
│   ├── banner.svg
│   ├── logo.png
│   ├── lysakr.png
│   ├── preview-beranda.png
│   └── preview-studio.png
└── README.md
```

</details>

---

<p align="center">
  <sub>Built by <a href="https://github.com/lysakr"><b>lysakr</b></a> · <a href="#top">Back to top</a></sub>
</p>
