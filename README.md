# Survive, Pacil! — Python Launcher + TypeScript Project

Proyek **Survive, Pacil!** versi lengkap (TypeScript/React, seluruh aset karakter SVG, latar tempat, audio MP3, serta font **Fredoka**) yang dibungkus agar **bisa langsung dijalankan lewat `main.py` di Visual Studio Code**.

## Cara Menjalankan di VS Code
1. Ekstrak seluruh isi file ZIP ini ke dalam satu folder.
2. Buka folder tersebut di **VS Code**.
3. Buka file **`main.py`**, lalu klik tombol **Run Python File (▶)** — atau jalankan di terminal VS Code:
   ```bash
   python main.py
   ```
4. Browser akan terbuka otomatis menampilkan game **Survive, Pacil!** dengan tampilan, aset SVG, audio, dan font Fredoka yang sama persis (tanpa perlu install Node.js atau library Python tambahan).

### Mode Pengembangan TypeScript (Opsional)
Jika Anda ingin mengedit file sumber di folder `src/` (TypeScript/React) dan melihat perubahannya secara langsung (membutuhkan Node.js):
```bash
python main.py --dev
```

## Struktur Folder
- `main.py` — Entry point Python berbasis OOP (`LauncherConfig`, `SpaRequestHandler`, `SurvivePacilRunner`) untuk menjalankan game langsung dari VS Code.
- `src/` — Kode sumber TypeScript & React (komponen layar, data cerita 30 hari, katalog menu acak, dan engine permainan).
- `public/assets/svg/` — Aset karakter SVG (`pacil_*.svg`, `palem.svg`, `pacul.svg`).
- `public/assets/aistudio/` — Aset latar lokasi, logo, dan efek audio/BGM.
- `dist/` — Hasil kompilasi aplikasi web siap jalan yang dilayani langsung oleh `main.py`.
- `index.html`, `package.json`, `tsconfig.json`, `vite.config.ts` — Konfigurasi build proyek TypeScript.
