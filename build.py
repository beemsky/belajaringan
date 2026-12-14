"""Bundle setiap halaman jadi satu file HTML mandiri (bisa dibuka offline),
lalu pasang Content Security Policy (CSP) yang mengizinkan HANYA script milik halaman itu sendiri.

Jalankan:  python3 build.py
Hasil:     index.html (halaman depan) dan modules/<nama-modul>/index.html
"""
import base64
import hashlib
import re
from pathlib import Path

ROOT = Path(__file__).parent

FONTS = "@fonts"  # penanda: diganti @font-face Atkinson Hyperlegible yang di-embed (data URI)
BASE = [FONTS, "src/shared/base.css"]

PAGES = [
    # (template, file JS yang di-inline atau None, file CSS untuk <style id="css"> , output)
    ("src/landing/template.html", None, BASE + ["src/landing/landing.css"], "index.html"),
    ("src/subnet-quest/template.html", "src/subnet-quest/app.js", BASE, "modules/subnet-quest/index.html"),
    ("src/frame-quest/template.html", "src/frame-quest/app.js",
     BASE + ["src/frame-quest/frame.css"], "modules/frame-quest/index.html"),
]


def font_css() -> str:
    """Font di-embed supaya tiap modul tetap satu file dan tidak memanggil server font dari luar."""
    out = []
    for weight in (400, 700):
        f = ROOT / "src/shared/fonts" / f"atkinson-hyperlegible-latin-{weight}-normal.woff2"
        b64 = base64.b64encode(f.read_bytes()).decode()
        out.append("@font-face{font-family:'Atkinson Hyperlegible';font-style:normal;"
                   f"font-weight:{weight};font-display:swap;"
                   f"src:url(data:font/woff2;base64,{b64}) format('woff2')}}")
    return "\n".join(out)

SCRIPT_RE = re.compile(r"<script>(.*?)</script>", re.S)


def csp_for(html: str) -> str:
    """CSP ketat: tanpa sumber luar sama sekali, script hanya yang hash-nya cocok."""
    hashes = []
    for body in SCRIPT_RE.findall(html):
        digest = hashlib.sha256(body.encode("utf-8")).digest()
        hashes.append("'sha256-" + base64.b64encode(digest).decode() + "'")
    policy = [
        "default-src 'none'",
        "script-src " + (" ".join(hashes) if hashes else "'none'"),
        # Style inline dipakai untuk posisi animasi dan diagram; tidak ada input pengguna yang masuk ke CSS.
        "style-src 'unsafe-inline'",
        "img-src data:",
        "font-src data:",
        "base-uri 'none'",
        "form-action 'none'",
        "object-src 'none'",
    ]
    return "; ".join(policy)


def build(template: str, js: str | None, css_files: list[str], out: str) -> Path:
    html = (ROOT / template).read_text(encoding="utf-8")
    if css_files:
        css = "\n".join(font_css() if f == FONTS else (ROOT / f).read_text(encoding="utf-8") for f in css_files)
        assert html.count('<style id="css"></style>') == 1, template
        html = html.replace('<style id="css"></style>', "<style>" + css + "</style>")
    if js:
        assert html.count('<script id="app"></script>') == 1, template
        code = (ROOT / js).read_text(encoding="utf-8")
        html = html.replace('<script id="app"></script>', "<script>\n" + code + "\n</script>")
    assert "<script src" not in html, "Tidak boleh ada script eksternal: " + template
    assert "—" not in html, "Ada em dash di " + template
    head = ('<meta charset="utf-8">\n'
            '<meta http-equiv="Content-Security-Policy" content="' + csp_for(html) + '">\n'
            '<meta name="referrer" content="no-referrer">')
    assert html.count('<meta charset="utf-8">') == 1, template
    html = html.replace('<meta charset="utf-8">', head)
    path = ROOT / out
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(html, encoding="utf-8")
    return path


if __name__ == "__main__":
    for page in PAGES:
        p = build(*page)
        print(f"{p.relative_to(ROOT)}  ({p.stat().st_size // 1024} KB)")
