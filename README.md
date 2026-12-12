# Edelweiss Studio

Web-based 2D & 3D animation creative workspace berbasis kode yang berjalan 100% di browser menggunakan **Three.js**, **Canvas 2D**, **Web Audio**, dan **export MP4 lokal** (`mp4-muxer`).

Dirancang & dibangun oleh **lysakr**.

---

## Fitur Utama

- **Live 3D & 2D Code Editor** — Tulis animasi Three.js + overlay Canvas 2D dengan Auto-Run, Version History, dan Pre-Flight Check.
- **Audio Mixer & Timeline** — Dukungan voice-over (VO Auto-Slice), SFX, dan BGM Auto-Ducking.
- **Browser-Native MP4 Export** — Render frame-by-frame deterministik hingga 60 fps menjadi file `.mp4` secara lokal tanpa backend.
- **5 Starter Templates** — Blender Eevee Studio, Roblox Porch (9:16), Studio Crystal, 3D Cards, dan Voxel Wave.
- **Editorial UI** — Palet *Forest Pine & Warm Brass*, Hero dengan jaring elastis interaktif, dock navigasi *Liquid Glass*, serta mode `Light` & `Dark`.

---

## Struktur Folder

```text
edulweiss-studio/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── tailwind-config.js
│   └── studio.js
├── assets/
│   ├── logo.png
│   └── lysakr.jpg
├── LICENSE
└── README.md
```

---

## Cara Menjalankan di Komputer Lokal

Aplikasi ini tidak membutuhkan proses build atau instalasi dependency (`npm install`), cukup dijalankan lewat local HTTP server agar semua aset dan fitur export MP4 berjalan normal.

### 1. Clone atau Download Repository
```bash
git clone https://github.com/USERNAME_KAMU/edelweiss-studio.git
cd edelweiss-studio
```
*(Atau klik tombol hijau **Code → Download ZIP**, lalu ekstrak foldernya.)*

### 2. Pilih Salah Satu Cara Menjalankan Server Lokal

#### Opsi A — Menggunakan Python (Paling Cepat · Windows / macOS / Linux)
Buka terminal / PowerShell di dalam folder `edulweiss-studio`, lalu jalankan:
```bash
python -m http.server 8000
```
*(Jika di macOS/Linux perintah `python` tidak dikenali, gunakan `python3 -m http.server 8000`.)*

Setelah muncul `Serving HTTP on ... port 8000`, buka browser dan kunjungi:
```text
http://localhost:8000
```

#### Opsi B — Menggunakan VS Code (Live Server)
1. Buka folder `edulweiss-studio` di **Visual Studio Code**.
2. Install ekstensi **Live Server** (oleh Ritwick Dey).
3. Klik kanan `index.html` → pilih **Open with Live Server**.

#### Opsi C — Menggunakan Node.js
```bash
npx serve .
```
Lalu buka URL lokal yang ditampilkan di terminal (biasanya `http://localhost:3000`).

> **Catatan:** Hindari membuka `index.html` dengan double-click langsung (`file://...`) karena browser modern membatasi akses WebCodecs/MP4 muxing dan beberapa modul di protokol `file://`.

---

## Deploy ke GitHub Pages

1. Upload isi folder ini ke repository GitHub.
2. Buka **Settings → Pages**.
3. Pada **Branch**, pilih `main` dan folder `/ (root)`, lalu klik **Save**.

---

## Teknologi

- [Three.js](https://threejs.org/) (r128 — `GLTFLoader`, `OrbitControls`)
- HTML5 Canvas 2D & Web Audio API
- [mp4-muxer](https://github.com/Vanilagy/mp4-muxer)
- [Tailwind CSS](https://tailwindcss.com/) & [Lucide Icons](https://lucide.dev/)

## Lisensi

MIT License © 2026 **lysakr**
