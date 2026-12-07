# -*- coding: utf-8 -*-
"""Launcher OOP Python untuk menjalankan aplikasi web Survive, Pacil! (TypeScript + SVG + Fredoka) di VS Code."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import threading
import webbrowser


class LauncherConfig:
    """Menyimpan konfigurasi path proyek, host, dan port server lokal."""

    def __init__(self, base_dir: Path, port: int = 0):
        self.base_dir = base_dir
        self.dist_dir = base_dir / "dist"
        self.src_dir = base_dir / "src"
        self.host = "127.0.0.1"
        self.port = port if port > 0 else self._cari_port_kosong()

    def _cari_port_kosong(self) -> int:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.bind((self.host, 0))
            return sock.getsockname()[1]

    @property
    def url(self) -> str:
        return f"http://{self.host}:{self.port}"


class SpaRequestHandler(SimpleHTTPRequestHandler):
    """Handler HTTP statis dengan dukungan MIME SVG/MP3/JS dan fallback SPA."""

    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".svg": "image/svg+xml",
        ".js": "application/javascript",
        ".mjs": "application/javascript",
        ".css": "text/css",
        ".json": "application/json",
        ".mp3": "audio/mpeg",
        ".png": "image/png",
        ".html": "text/html; charset=utf-8",
    }

    def do_GET(self):
        # Pastikan rute root atau path SPA tanpa file fisik diarahkan ke index.html
        target = self.translate_path(self.path.split("?", 1)[0])
        if not Path(target).exists():
            self.path = "/index.html"
        super().do_GET()

    def log_message(self, format, *args):
        # Ringkas log agar terminal VS Code tetap rapi
        pass


class SurvivePacilRunner:
    """Class utama OOP untuk menjalankan Survive, Pacil! dari Python (VS Code)."""

    def __init__(self, config: LauncherConfig):
        self.config = config
        self._server = None
        self._thread = None

    def pastikan_dist_tersedia(self) -> bool:
        """Memeriksa ketersediaan folder dist/; membangun ulang bila belum ada dan npm tersedia."""
        if (self.config.dist_dir / "index.html").exists():
            return True

        npm_bin = shutil.which("npm")
        if not npm_bin:
            print("Folder dist/ tidak ditemukan dan npm tidak terpasang di sistem.")
            return False

        print("Menyiapkan build aplikasi TypeScript (npm run build)...")
        if not (self.config.base_dir / "node_modules").exists():
            subprocess.run([npm_bin, "install"], cwd=self.config.base_dir, check=True)
        subprocess.run([npm_bin, "run", "build"], cwd=self.config.base_dir, check=True)
        return (self.config.dist_dir / "index.html").exists()

    def jalankan_mode_produksi(self, buka_jendela_desktop: bool = False):
        """Menjalankan server lokal Python untuk bundle TypeScript + SVG + Fredoka."""
        if not self.pastikan_dist_tersedia():
            sys.exit(1)

        handler_cls = partial(SpaRequestHandler, directory=str(self.config.dist_dir))
        self._server = ThreadingHTTPServer((self.config.host, self.config.port), handler_cls)
        self._thread = threading.Thread(target=self._server.serve_forever, daemon=True)
        self._thread.start()

        print("=" * 60)
        print("  SURVIVE, PACIL! — Python + TypeScript Launcher")
        print(f"  Berjalan di : {self.config.url}")
        print("  Tekan Ctrl+C di terminal untuk menghentikan aplikasi.")
        print("=" * 60)

        if buka_jendela_desktop:
            try:
                import webview  # type: ignore

                webview.create_window("Survive, Pacil!", self.config.url, width=1280, height=760)
                webview.start()
                self.hentikan()
                return
            except ImportError:
                print("pywebview belum terpasang, membuka di browser default...")

        webbrowser.open(self.config.url)

        try:
            self._thread.join()
        except KeyboardInterrupt:
            print("\nMenutup server Survive, Pacil!...")
        finally:
            self.hentikan()

    def jalankan_mode_dev(self):
        """Menjalankan server development Vite untuk mengedit kode TypeScript di src/."""
        npm_bin = shutil.which("npm")
        if not npm_bin:
            print("Mode --dev membutuhkan Node.js & npm. Jalankan `python main.py` tanpa --dev untuk langsung bermain.")
            sys.exit(1)

        if not (self.config.base_dir / "node_modules").exists():
            print("Menginstal dependensi npm...")
            subprocess.run([npm_bin, "install"], cwd=self.config.base_dir, check=True)

        print("Menjalankan server development TypeScript (Vite) di http://localhost:3000 ...")
        threading.Timer(2.0, lambda: webbrowser.open("http://localhost:3000")).start()
        try:
            subprocess.run([npm_bin, "run", "dev"], cwd=self.config.base_dir, check=True)
        except KeyboardInterrupt:
            print("\nServer development dihentikan.")

    def hentikan(self):
        """Menghentikan server HTTP Python dengan bersih."""
        if self._server is not None:
            self._server.shutdown()
            self._server.server_close()
            self._server = None


def parse_args():
    parser = argparse.ArgumentParser(description="Jalankan Survive, Pacil! dari Python (VS Code).")
    parser.add_argument("--port", type=int, default=0, help="Port lokal opsional (default: acak otomatis).")
    parser.add_argument("--dev", action="store_true", help="Jalankan Vite dev server untuk mengedit src/ TypeScript.")
    parser.add_argument("--window", action="store_true", help="Buka di jendela desktop jika pywebview terpasang.")
    return parser.parse_args()


def main():
    args = parse_args()
    base_dir = Path(__file__).resolve().parent
    config = LauncherConfig(base_dir=base_dir, port=args.port)
    runner = SurvivePacilRunner(config)

    if args.dev:
        runner.jalankan_mode_dev()
    else:
        runner.jalankan_mode_produksi(buka_jendela_desktop=args.window)


if __name__ == "__main__":
    main()
