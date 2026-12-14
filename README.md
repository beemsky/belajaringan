# CCNA Quest

Modul belajar interaktif **CCNA 200-301** bergaya game. Setiap konsep jaringan dijelaskan lewat visual dan simulasi yang bisa langsung dicoba di browser, bukan sekadar teks untuk dihafal.

**Coba langsung:** https://beemsky.github.io/belajaringan/

![Halaman depan CCNA Quest](docs/screenshots/landing.png)

## Modul

| Modul | Materi | Isi utama |
|---|---|---|
| [Subnet Quest](modules/subnet-quest/) | IPv4, subnetting, VLSM | 8 lampu biner, slider garis subnet mask 32 bit, kalkulator network/broadcast langkah demi langkah, metode magic number dengan garis bilangan, simulator VLSM, arena soal acak |
| [Frame Quest](modules/frame-quest/) | Layer 1, Layer 2, perangkat Cisco | Anatomi frame Ethernet & FCS, bedah MAC address, kabel straight vs crossover, simulator hub vs switch (CSMA/CD), simulator MAC learning dengan 2 switch, puzzle collision & broadcast domain, simulasi routing table |

Setiap modul punya 10 level. Tiap level ditutup kuis singkat, dan progress (XP serta level selesai) disimpan di browser pengguna.

![Slider subnet mask di Subnet Quest](docs/screenshots/subnet-quest-mask.png)
![Simulator VLSM](docs/screenshots/subnet-quest-vlsm.png)
![Simulator MAC learning di Frame Quest](docs/screenshots/frame-quest-mac-learning.png)
![Puzzle collision dan broadcast domain](docs/screenshots/frame-quest-domains.png)

## Fitur teknis

- **HTML, CSS, dan JavaScript murni.** Tanpa framework, tanpa library dari CDN.
- **Bisa offline.** Tiap modul di-bundle jadi satu file HTML mandiri. File-nya cukup disimpan dan dibuka langsung di browser.
- **Responsif.** Diagram topologi otomatis berubah ke layout vertikal di layar HP.
- **Tema terang dan gelap.** Mengikuti setelan sistem, bisa diganti manual.
- **Aksesibel.** Bisa dipakai dengan keyboard, kontras warna memenuhi WCAG AA, dan animasi dimatikan kalau sistem meminta *reduced motion*.
- **Aman secara default.** Content Security Policy ketat (script hanya yang hash-nya cocok), tanpa `innerHTML`/`eval`, validasi input dan data `localStorage`, tanpa dependensi luar. Detail di [SECURITY.md](SECURITY.md).
- **Logika dihitung, bukan ditulis tangan.** Kalkulator subnet, alokasi VLSM, keputusan switch (forward, flood, filter), dan soal latihan semuanya dihitung langsung di browser.

## Struktur repo

```
index.html              halaman depan (hasil build, dibuka GitHub Pages)
modules/                hasil build, satu file HTML per modul
src/
  landing/template.html halaman depan
  shared/base.css       gaya dasar seri Quest
  subnet-quest/         template.html + app.js
  frame-quest/          template.html + frame.css + app.js
build.py                menggabungkan template, CSS, dan JS jadi satu file + memasang CSP
SECURITY.md             model ancaman dan langkah keamanan
docs/screenshots/       gambar untuk README
```

Untuk build ulang setelah mengubah `src/`:

```bash
python3 build.py
```

## Rencana

Modul berikutnya akan menyusul mengikuti urutan belajar CCNA, mulai dari perjalanan sebuah paket di jaringan (ARP, DNS, dan routing).

## Kredit

- Materi disusun sebagai catatan belajar pribadi sambil mengikuti course *Cisco CCNA 200-301: The Complete Guide to Getting Certified* karya Neil Anderson (Udemy). Penjelasan, contoh soal, topologi, dan simulasi dibuat sendiri. Repo ini **tidak** berisi file, video, slide, atau file lab dari course.
- Dikembangkan dengan bantuan AI (Claude dari Anthropic).
- Cisco dan CCNA adalah merek dagang Cisco Systems, Inc. Proyek ini tidak berafiliasi dengan Cisco maupun Udemy.
