<div align="center">

<img src="./assets/logo.png" alt="Edulweiss Studio Logo" width="140" />

# Edulweiss Studio

**Create in code. Bring ideas to life.**  
Client-side **3D Code-to-MP4 Animation Studio** langsung di browser—tulis atau tempel kode Three.js / Canvas, preview *real-time*, dan export jadi video **MP4** lengkap dengan auto-SFX tanpa install software berat.

[[https://img.shields.io/badge/Live%20Demo-lysakr.github.io%2Fedelweiss-1e4d3b?style=for-the-badge&logo=githubpages&logoColor=e5b850]](https://lysakr.github.io/edelweiss/)
[[https://img.shields.io/badge/Three.js-WebGL-18362b?style=for-the-badge&logo=threedotjs&logoColor=white]](https://threejs.org/)
[[https://img.shields.io/badge/100%25-Client--Side-e5b850?style=for-the-badge]](#)

<br />

<img src="./assets/preview-beranda.png" alt="Edulweiss Studio Beranda" width="92%" />

</div>

## ✨ Fitur Utama

- **⚡ Zero-Install di Browser** — 100% *client-side*, cukup buka web dan langsung buat animasi 3D.
- **🎬 Direct Export ke MP4** — Render langsung dari kode Three.js / Canvas ke MP4 (mendukung `9:16` Shorts/Reels & `16:9` YouTube).
- **🔊 Auto SFX Engine** — Sinkronkan efek suara langsung dari header komentar `/* sfx [...] */` tanpa edit audio manual.
- **🗂️ Galeri Render Lokal (IndexedDB)** — Arsip hasil render tersimpan otomatis di browser, siap diputar ulang atau diunduh kapan saja.
- **🎨 Forest Pine & Warm Brass UI** — Antarmuka bersih dengan *Liquid Glass* floating dock.

## 🖼️ Preview

| Beranda | Studio Editor & Live 3D |
| :---: | :---: |
| <img src="./assets/preview-beranda.png" alt="Beranda Edulweiss Studio" width="100%" /> | <img src="./assets/preview-studio.png" alt="Studio Editor Edulweiss" width="100%" /> |

## 🚀 Cara Menggunakan

### 1. Buka Langsung di Browser
Kunjungi **[https://lysakr.github.io/edelweiss/](https://lysakr.github.io/edelweiss/)**, masuk ke tab **Studio**, tempel kode animasi 3D kamu, klik **Run**, lalu **Export MP4**.

### 2. Jalankan Secara Lokal
```bash
git clone [https://github.com/lysakr/edelweiss.git](https://github.com/lysakr/edelweiss.git)
cd edelweiss
python -m http.server 8000


edelweiss/
├── index.html              # Halaman utama & navigasi dock
├── js/
│   ├── studio.js           # Engine studio, renderer 3D, SFX & export MP4
│   ├── ricks-pipeline.js   # Pipeline 2D-in-3D WebGL
│   └── ...
├── assets/
│   ├── logo.png
│   ├── lysakr.png
│   ├── preview-beranda.png
│   └── preview-studio.png
└── README.md
