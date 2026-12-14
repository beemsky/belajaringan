"""Karakter boss untuk peta level di halaman depan. Semua digambar sendiri sebagai SVG sederhana.

Kelas warna (diatur di landing.css):
  c-m  = warna dunia (kabel T568B), c-d = versi gelap warna dunia
  c-k  = garis/pupil (selalu gelap), c-w = putih mata/permukaan terang
  c-f  = api/merah, c-g = LED hijau, c-y = emas
Warna karakter sengaja tidak ikut tema gelap/terang supaya karakternya tetap sama di kedua tema.
"""

EYES = ('<ellipse class="c-w" cx="{x1}" cy="{y}" rx="7.5" ry="8.5"/><circle class="c-k" cx="{px1}" cy="{py}" r="3.6"/>'
        '<ellipse class="c-w" cx="{x2}" cy="{y}" rx="7.5" ry="8.5"/><circle class="c-k" cx="{px2}" cy="{py}" r="3.6"/>')


def eyes(x1, x2, y, look=1, down=1):
    return EYES.format(x1=x1, x2=x2, y=y, px1=x1 + look, px2=x2 + look, py=y + down)


BOSS = {
    # Simbol router Cisco: silinder dengan empat panah di atasnya.
    "router": (
        '<ellipse class="c-sh" cx="60" cy="108" rx="40" ry="6"/>'
        '<path class="c-m c-o" d="M16 44v44a44 15 0 0 0 88 0V44z"/>'
        '<ellipse class="c-w c-o" cx="60" cy="44" rx="44" ry="15"/>'
        '<path class="c-ln" d="M28 44h16m-6-5 6 5-6 5M92 44H76m6-5-6 5 6 5M54 36l6-6 6 6M54 52l6 6 6-6"/>'
        + eyes(44, 76, 70) +
        '<path class="c-ln" d="M34 57l17 6M86 57l-17 6"/>'
        '<path class="c-ln" d="M48 92q12-8 24 0"/>'
        '<circle class="c-g" cx="26" cy="86" r="3"/><circle class="c-g" cx="35" cy="89" r="3"/>'
    ),
    # Monitor terminal dengan prompt R1#, mata kursor blok.
    "terminal": (
        '<ellipse class="c-sh" cx="60" cy="110" rx="34" ry="5"/>'
        '<rect class="c-m c-o" x="12" y="14" width="96" height="70" rx="9"/>'
        '<rect class="c-k" x="20" y="22" width="80" height="54" rx="4"/>'
        '<text class="c-txt" x="27" y="36">R1#</text>'
        '<rect class="c-w" x="38" y="42" width="11" height="14"/><rect class="c-w" x="71" y="42" width="11" height="14"/>'
        '<path class="c-scr" d="M36 38l14 4M84 38l-14 4M40 68l6-4 6 4 6-4 6 4 6-4 6 4 6-4"/>'
        '<rect class="c-m c-o" x="52" y="84" width="16" height="13"/><rect class="c-d c-o" x="34" y="96" width="52" height="9" rx="3"/>'
    ),
    # Simbol switch Cisco: kotak pipih dengan panah di atas, tiga mata = tiga VLAN.
    "switch": (
        '<ellipse class="c-sh" cx="60" cy="106" rx="48" ry="5"/>'
        '<path class="c-w c-o" d="M8 46l16-16h90L98 46z"/>'
        '<path class="c-ln" d="M34 40h22m-5-4 5 4-5 4M90 36H68m5-4-5 4 5 4"/>'
        '<rect class="c-m c-o" x="8" y="46" width="90" height="50" rx="5"/>'
        '<path class="c-d c-o" d="M98 46l16-16v50L98 96z"/>'
        + eyes(28, 53, 64, 1, 1) + '<ellipse class="c-w" cx="78" cy="64" rx="7.5" ry="8.5"/><circle class="c-k" cx="79" cy="65" r="3.6"/>'
        '<path class="c-ln" d="M20 52l14 4M66 52l-14 4M70 54l14-2"/>'
        '<g class="c-w">' + "".join(f'<rect x="{16 + i * 10}" y="81" width="7" height="8" rx="1"/>' for i in range(8)) + '</g>'
    ),
    # Kabel UTP melingkar dengan kepala konektor RJ-45.
    "loop": (
        '<ellipse class="c-sh" cx="56" cy="110" rx="46" ry="5"/>'
        '<path class="c-body" d="M14 100C14 72 46 70 46 88s32 22 32-4c0-20 12-26 22-30"/>'
        '<path class="c-stripe" d="M14 100C14 72 46 70 46 88s32 22 32-4c0-20 12-26 22-30"/>'
        '<rect class="c-w c-o" x="84" y="14" width="32" height="40" rx="5"/>'
        '<g class="c-y">' + "".join(f'<rect x="{88 + i * 3.4}" y="16" width="2" height="9"/>' for i in range(8)) + '</g>'
        '<rect class="c-k" x="94" y="52" width="12" height="6" rx="1"/>'
        '<circle class="c-k" cx="94" cy="36" r="4"/><circle class="c-k" cx="107" cy="36" r="4"/>'
        '<circle class="c-w" cx="95.4" cy="34.6" r="1.3"/><circle class="c-w" cx="108.4" cy="34.6" r="1.3"/>'
        '<path class="c-ln" d="M95 46q5 3 11 0"/>'
    ),
    # Tembok bata dengan api di atasnya.
    "firewall": (
        '<ellipse class="c-sh" cx="60" cy="108" rx="48" ry="5"/>'
        '<path class="c-f" d="M16 46q2-20 14-16-2-14 14-22 0 16 10 14 4-14 16-20-2 18 10 20 6-10 14-12 6 18 2 36z"/>'
        '<path class="c-y" d="M30 46q4-10 12-8 2-8 10-12 0 10 8 10 4-8 12-10 0 10 8 12 4-4 8-6 2 8 0 14z"/>'
        '<rect class="c-m c-o" x="14" y="44" width="92" height="60" rx="3"/>'
        '<path class="c-mortar" d="M14 64h92M14 84h92M44 44v20M76 44v20M30 64v20M60 64v20M90 64v20M44 84v20M76 84v20"/>'
        '<rect class="c-w" x="34" y="66" width="16" height="12" rx="3"/><rect class="c-w" x="70" y="66" width="16" height="12" rx="3"/>'
        '<circle class="c-k" cx="43" cy="73" r="3.6"/><circle class="c-k" cx="79" cy="73" r="3.6"/>'
        '<path class="c-ln" d="M30 60l20 4M90 60l-20 4M46 94h28"/>'
    ),
    # Access point dengan tiga antena dan gelombang sinyal.
    "ap": (
        '<ellipse class="c-sh" cx="60" cy="108" rx="44" ry="5"/>'
        '<path class="c-ln" d="M40 66 30 26M60 62V20M80 66l10-40"/>'
        '<circle class="c-m c-o" cx="30" cy="24" r="5"/><circle class="c-m c-o" cx="60" cy="18" r="5"/><circle class="c-m c-o" cx="90" cy="24" r="5"/>'
        '<path class="c-wave" d="M16 14q-6 10 0 20M104 14q6 10 0 20M8 8q-10 16 0 32M112 8q10 16 0 32"/>'
        '<ellipse class="c-m c-o" cx="60" cy="84" rx="46" ry="22"/>'
        '<ellipse class="c-w c-o" cx="60" cy="72" rx="34" ry="9"/>'
        + eyes(46, 74, 86, 2, 0) +
        '<path class="c-ln" d="M36 76l14 3M84 76l-14 3M52 98q8 5 16 0"/>'
        '<circle class="c-g" cx="60" cy="72" r="3"/>'
    ),
    # Bos terakhir: rak perangkat dengan mahkota.
    "rack": (
        '<ellipse class="c-sh" cx="60" cy="112" rx="40" ry="5"/>'
        '<path class="c-y c-o" d="M36 24l6-16 9 10 9-13 9 13 9-10 6 16z"/>'
        '<rect class="c-k" x="28" y="24" width="64" height="84" rx="5"/>'
        + "".join(f'<rect class="c-m" x="34" y="{30 + i * 15}" width="52" height="11" rx="2"/>'
                  f'<circle class="c-g" cx="{40}" cy="{35.5 + i * 15}" r="2"/>' for i in range(5))
        + '<rect class="c-w" x="44" y="46" width="13" height="13" rx="3"/><rect class="c-w" x="63" y="46" width="13" height="13" rx="3"/>'
        '<circle class="c-k" cx="51" cy="53" r="3.6"/><circle class="c-k" cx="70" cy="53" r="3.6"/>'
        '<path class="c-ln" d="M42 42l14 4M78 42l-14 4"/>'
        '<path class="c-scr" d="M48 80h24M48 84h24"/>'
    ),
}

# Penanda posisi pemain: laptop kecil yang tersenyum.
AVATAR = (
    '<svg class="you-art" viewBox="0 0 48 40" aria-hidden="true" focusable="false">'
    '<rect class="c-k" x="8" y="2" width="32" height="24" rx="3"/>'
    '<rect class="c-w" x="11" y="5" width="26" height="18" rx="1.5"/>'
    '<circle class="c-k" cx="19" cy="13" r="2"/><circle class="c-k" cx="29" cy="13" r="2"/>'
    '<path class="c-ln" d="M19 18q5 4 10 0"/>'
    '<path class="c-k" d="M2 28h44l-4 6H6z"/></svg>'
)


def boss_svg(key: str, cls: str = "boss-art") -> str:
    return (f'<svg class="{cls}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">'
            + BOSS[key] + '</svg>')
