"""Serve only the public VikingIALatam site files on loopback.

This intentionally avoids exposing the repository as a general-purpose file tree.
The local CMS remains a separate process on port 8001.
"""

from __future__ import annotations

import argparse
import json
import mimetypes
import os
import re
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parent

PUBLIC_FILES = {
    "index.html",
    "favicon.ico",
    "portfolio-section.css",
    "portfolio-section.js",
    "ugc-portfolio.html",
    "vikingialatam-icon.ico",
    "css/portfolio-continuity.css",
    "js/card-layout-tuner.js",
    "js/portfolio-continuity.js",
    "js/public-portfolio.js",
    "js/quantum-field.js",
    "js/site-content.js",
    "js/ugc-carousel.js",
    "js/ugc-lab.js",
    "assets/data/portfolio-videos.json",
    "assets/data/site-content.json",
}

PUBLIC_ASSET_PREFIXES = (
    "assets/portfolio/",
    "assets/site-cms/",
)

PUBLIC_TOP_LEVEL_ASSETS = {
    "assets/alan-daitch-case.webp",
    "assets/ambient-track.mp3",
    "assets/FINAL_scrub.mp4",
    "assets/glowing_3d_portal_1781971313014.png",
    "assets/hero-final-frame-fixed.jpg",
    "assets/holographic_data_globe_1781971334406.png",
    "assets/home-capture-v2026.jpg",
    "assets/mobile-hero-real.webp",
    "assets/mobile-hero-viking-hq.webp",
    "assets/tech_laptop_ui_1781971293842.png",
    "assets/TRANS_scrub.mp4",
    "assets/true-hero-final.jpg",
    "assets/true-hero-mobile.webp",
    "assets/video_frame_last.png",
    "assets/video1_frame_0_from_capcut.png",
    "assets/viking_eyes_closed.jpg",
    "assets/viking_eyes_open.jpg",
}

PUBLIC_MEDIA_EXTENSIONS = {
    ".avif",
    ".gif",
    ".ico",
    ".jpeg",
    ".jpg",
    ".m4a",
    ".mp3",
    ".mp4",
    ".ogg",
    ".png",
    ".svg",
    ".webm",
    ".webp",
    ".woff",
    ".woff2",
}

BLOCKED_PARTS = {
    ".agents",
    ".git",
    ".github",
    "_source-archive",
    "assets/data_backup",
    "assets/ugc-staging",
    "backups",
    "docs",
}


def normalize_request_path(raw_path: str) -> str | None:
    decoded = unquote(urlsplit(raw_path).path).replace("\\", "/")
    if decoded in {"", "/"}:
        return "index.html"

    relative = decoded.lstrip("/")
    parts = PurePosixPath(relative).parts
    if not parts or any(part in {"", ".", ".."} or part.startswith(".") for part in parts):
        return None

    normalized = "/".join(parts)
    lowered = normalized.casefold()
    if lowered == ".env" or lowered.startswith(".env."):
        return None
    if any(lowered == blocked or lowered.startswith(blocked + "/") for blocked in BLOCKED_PARTS):
        return None
    return normalized


def published_ugc_paths() -> set[str]:
    data_file = ROOT / "assets" / "data" / "portfolio-videos.json"
    try:
        payload = json.loads(data_file.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return set()

    records = payload if isinstance(payload, list) else payload.get("videos", [])
    allowed: set[str] = set()
    for record in records:
        if not isinstance(record, dict):
            continue
        for key in ("video", "poster"):
            value = record.get(key)
            if isinstance(value, str):
                clean = value.split("?", 1)[0].lstrip("/").replace("\\", "/")
                if clean.startswith("assets/ugc/"):
                    allowed.add(clean)
    return allowed


def is_public_path(relative: str) -> bool:
    if relative in PUBLIC_FILES or relative in PUBLIC_TOP_LEVEL_ASSETS:
        return True
    if relative in published_ugc_paths():
        return True
    return (
        relative.startswith(PUBLIC_ASSET_PREFIXES)
        and Path(relative).suffix.casefold() in PUBLIC_MEDIA_EXTENSIONS
    )


class PublicSiteHandler(BaseHTTPRequestHandler):
    server_version = "VikingIALatamPublic/1.0"

    def do_GET(self) -> None:  # noqa: N802
        self._serve(send_body=True)

    def do_HEAD(self) -> None:  # noqa: N802
        self._serve(send_body=False)

    def _serve(self, send_body: bool) -> None:
        relative = normalize_request_path(self.path)
        if relative is None or not is_public_path(relative):
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        disk_relative = "vikingialatam-icon.ico" if relative == "favicon.ico" else relative
        candidate = (ROOT / Path(disk_relative)).resolve()
        try:
            candidate.relative_to(ROOT)
        except ValueError:
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        if not candidate.is_file():
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        file_size = candidate.stat().st_size
        start, end = 0, file_size - 1
        status = HTTPStatus.OK
        range_header = self.headers.get("Range")
        if range_header:
            match = re.fullmatch(r"bytes=(\d*)-(\d*)", range_header.strip())
            if not match:
                self.send_error(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                return
            first, last = match.groups()
            if first:
                start = int(first)
                end = int(last) if last else file_size - 1
            elif last:
                suffix = min(int(last), file_size)
                start = file_size - suffix
            if start < 0 or end < start or start >= file_size:
                self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                self.send_header("Content-Range", f"bytes */{file_size}")
                self.end_headers()
                return
            end = min(end, file_size - 1)
            status = HTTPStatus.PARTIAL_CONTENT

        content_type = mimetypes.guess_type(candidate.name)[0] or "application/octet-stream"
        length = max(0, end - start + 1)
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(length))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        if status == HTTPStatus.PARTIAL_CONTENT:
            self.send_header("Content-Range", f"bytes {start}-{end}/{file_size}")
        self.end_headers()

        if not send_body or length == 0:
            return
        try:
            with candidate.open("rb") as handle:
                handle.seek(start)
                remaining = length
                while remaining:
                    chunk = handle.read(min(64 * 1024, remaining))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    remaining -= len(chunk)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def log_message(self, format: str, *args: object) -> None:
        print(f"[{self.log_date_time_string()}] {self.client_address[0]} {format % args}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Secure local VikingIALatam public server")
    parser.add_argument("--port", type=int, default=int(os.environ.get("VIKING_SITE_PORT", "8000")))
    args = parser.parse_args()

    server = ThreadingHTTPServer(("127.0.0.1", args.port), PublicSiteHandler)
    print(f"VikingIALatam public site: http://127.0.0.1:{args.port}/index.html")
    print("Press Ctrl+C to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
