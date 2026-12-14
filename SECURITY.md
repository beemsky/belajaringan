# Keamanan

CCNA Quest adalah situs **statis**: hanya HTML, CSS, dan JavaScript yang berjalan di browser pengunjung. Tidak ada server aplikasi, database, login, cookie, formulir yang dikirim ke server, atau script dari pihak ketiga.

## Model ancaman dan mitigasinya

| Ancaman | Status | Alasan / mitigasi |
|---|---|---|
| **CSRF** | Tidak berlaku | Tidak ada sesi login, cookie, atau endpoint yang bisa dipicu dari situs lain. Semua formulir di-handle di browser (`preventDefault`), dan CSP `form-action 'none'` mencegah formulir dikirim ke mana pun. |
| **XSS (stored / reflected / DOM)** | Dimitigasi | Semua teks dari pengguna (IP, MAC, nama segmen VLSM) dimasukkan ke halaman lewat `textContent` / `createTextNode`, tidak pernah lewat `innerHTML`, `eval`, atau `document.write`. Input divalidasi dengan regex ketat dan dibatasi panjangnya (`maxlength`). |
| **Script injection** | Dimitigasi | Content Security Policy: `default-src 'none'` dan `script-src` hanya mengizinkan hash SHA-256 dari script milik halaman itu sendiri. Script sisipan, handler `onerror`/`onclick` inline, `eval`, dan script eksternal ditolak browser. Hash dihitung otomatis oleh `build.py`. |
| **Manipulasi localStorage** | Dimitigasi | Progress dibaca ulang lewat `cleanState()`: hanya field yang dikenal, dengan tipe dan rentang yang valid, yang dipakai. Data rusak atau berbahaya diabaikan. |
| **Manipulasi URL (hash)** | Dimitigasi | `#L0` sampai `#L9` dicocokkan dengan daftar level yang tetap. Nilai lain diarahkan ke Level 0. |
| **Supply chain (library/CDN)** | Tidak berlaku | Tidak ada library, CDN, atau gambar dari luar. Satu-satunya aset pihak ketiga adalah font Atkinson Hyperlegible (OFL), yang di-embed sebagai data URI saat build, jadi tidak ada request ke server lain. CSP-nya `font-src data:`. |
| **Kebocoran referrer** | Dimitigasi | `<meta name="referrer" content="no-referrer">`. |
| **Data pribadi** | Tidak ada | Situs tidak mengumpulkan data. Progress hanya tersimpan di browser pengunjung dan tidak dikirim ke mana pun. |

## Keterbatasan yang diketahui

- GitHub Pages tidak bisa mengatur HTTP header sendiri, jadi CSP dipasang lewat tag `<meta>`. Direktif `frame-ancestors` (anti-clickjacking) tidak berlaku lewat `<meta>`. Risikonya rendah karena halaman tidak punya aksi sensitif yang bisa disalahgunakan lewat clickjacking.
- `style-src 'unsafe-inline'` tetap diizinkan karena posisi diagram dan animasi memakai style inline. Tidak ada input pengguna yang masuk ke CSS.

## Pengujian yang sudah dilakukan

- Payload seperti `<img src=x onerror=alert(1)><script>alert(2)</script>` dimasukkan ke semua kolom input: tampil sebagai teks biasa, tidak ada script yang jalan.
- `localStorage` diisi data rusak dan berbahaya: diabaikan, halaman tetap normal.
- Hash URL diisi HTML: diabaikan, kembali ke Level 0.
- Console browser diperiksa: tidak ada error dan tidak ada pelanggaran CSP.

## Melaporkan celah keamanan

Kalau menemukan celah, laporkan lewat tab **Security → Report a vulnerability** di repo ini (private vulnerability reporting), jangan lewat issue publik.
