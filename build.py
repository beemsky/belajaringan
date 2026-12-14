"""Bundle setiap halaman jadi satu file HTML mandiri (bisa dibuka offline),
lalu pasang Content Security Policy (CSP) yang mengizinkan HANYA script milik halaman itu sendiri.

Jalankan:  python3 build.py
Hasil:     index.html (halaman depan) dan modules/<nama-modul>/index.html
"""
import base64
import hashlib
import html as htmlmod
import json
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

def roadmap_html() -> str:
    """Roadmap section course (src/landing/roadmap.json) dirender jadi diagram alur statis:
    satu jalur utama, node per minggu, dan section bercabang kiri-kanan.
    Detail tiap section ikut ditulis di HTML (disembunyikan), lalu dibuka di panel oleh JavaScript.
    Semua teks di-escape."""
    e = lambda t: htmlmod.escape(str(t), quote=True)
    check = ('<svg class="ck" viewBox="0 0 16 16" aria-hidden="true" focusable="false">'
             '<path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="2.4" '
             'stroke-linecap="round" stroke-linejoin="round"/></svg>')
    data = json.loads((ROOT / "src/landing/roadmap.json").read_text(encoding="utf-8"))
    out = ['<ol class="flow">']
    for wi, w in enumerate(data["weeks"], 1):
        n = len(w["secs"])
        note = f'<span class="wk-note">{e(w["note"])}</span>' if w.get("note") else ""
        out.append(f'<li class="week" data-week="{wi}">'
                   f'<div class="wk-node"><span class="wk">{e(w["label"])}</span>'
                   f'<h3>{e(w["title"])}</h3>'
                   f'<span class="wk-count"><span class="cnt">0</span> dari {n} section</span>{note}</div>'
                   '<ol class="branch">')
        for s in w["secs"]:
            num = s["n"]
            assert re.fullmatch(r"\d{2}", num), s
            tags, meta = [], []
            cls = "sec"
            if s.get("mod"):
                m = s["mod"]
                assert m["c"] in ("or", "gr", "bl") and m["href"].startswith("modules/"), m
                cls += " has-mod " + m["c"]
                tags.append(f'<span class="tg modtag">{e(m["name"])}</span>')
                meta.append(f'<a class="modlink {m["c"]}" href="{e(m["href"])}"><i aria-hidden="true"></i>'
                            f'Buka {e(m["name"])}, {e(m["part"])}</a>')
            if s.get("soon"):
                cls += " soon"
                tags.append('<span class="tg">modul disusun</span>')
                meta.append(f'<p class="soon">Modul {e(s["soon"])} sedang disusun.</p>')
            if s.get("lab"):
                tags.append('<span class="tg">lab</span>')
                meta.insert(0, '<p class="lab">Ada lab Packet Tracer di folder section ini.</p>')
            en = "" if s["en"] == s["t"] else f'<p class="en" lang="en">{e(s["en"])}</p>'
            out.append(
                f'<li class="{cls}" data-sec="{num}">'
                f'<button type="button" class="node" aria-haspopup="dialog" aria-controls="rmPanel" data-sec="{num}">'
                f'<span class="n">{num}</span><span class="t">{e(s["t"])}</span>'
                f'<span class="tgs">{"".join(tags)}</span>{check}'
                f'<span class="sr st">, belum ditandai</span></button>'
                f'<div class="node-info" id="info-{num}" hidden>'
                f'<p class="wk">Section {num} &middot; {e(w["label"])}</p>'
                f'<h3>{e(s["t"])}</h3>{en}<p class="topics">{e(s["topics"])}</p>{"".join(meta)}</div>'
                '</li>')
        out.append('</ol></li>')
    out.append('<li class="week final"><div class="wk-node end"><span class="wk">Minggu 7</span>'
               '<h3>Review dan ujian</h3></div></li>')
    out.append('</ol>')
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
    if "<!-- ROADMAP -->" in html:
        html = html.replace("<!-- ROADMAP -->", roadmap_html())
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
