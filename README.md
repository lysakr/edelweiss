<p align="center">
  <a href="https://lysakr.github.io/edelweiss/">
    <img src="./assets/banner.svg" alt="Edelweiss Studio" width="100%" />
  </a>
</p>

<p align="center">
  <a href="https://lysakr.github.io/edelweiss/">
    <img src="./assets/btn-launch.svg?v=2" alt="Open Live Studio" width="180" />
  </a>
</p>

<p align="center">
  <img src="./assets/features.svg?v=2" alt="Edelweiss Studio Capabilities" width="88%" />
</p>

<br />

<table>
  <tr>
    <td width="50%">
      <a href="https://lysakr.github.io/edelweiss/">
        <img src="./assets/preview-beranda.png" alt="Landing" width="100%" />
      </a>
    </td>
    <td width="50%">
      <a href="https://lysakr.github.io/edelweiss/">
        <img src="./assets/preview-studio.png" alt="Studio" width="100%" />
      </a>
    </td>
  </tr>
</table>

<br />

<p align="center">
  <img src="./assets/architecture.svg" alt="Architecture" width="88%" />
</p>

<br />

<details>
<summary><b>Run Locally</b></summary>
<br />

```bash
git clone [https://github.com/lysakr/edelweiss.git](https://github.com/lysakr/edelweiss.git)
cd edelweiss
python -m http.server 8000
```

Open `http://localhost:8000`.

</details>

<details>
<summary><b>Script &amp; SFX Reference</b></summary>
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

`boom` · `whoosh` · `pop` · `sparkle` · `clang` · `thud` · `knock` · `beep` · `alarm` · `creak` · `rocket` · `splash` · `bubbles` · `underwater` · `sonar` · `waves`

</details>

<br />

<p align="center">
  <sub><a href="https://github.com/lysakr">lysakr</a></sub>
</p>
