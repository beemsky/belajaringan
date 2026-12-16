# belajaringan

Ringkasan pembelajaran jaringan komputer yang saya susun selama persiapan CCNA 200-301. Tiap topik saya buat jadi satu halaman yang bisa dicoba langsung di browser, jadi materinya bisa diulang sambil mengutak-atik contohnya.

Bisa dibuka di https://beemsky.github.io/belajaringan/

![Halaman depan](docs/screenshots/landing.png)

## Materi

| No | Modul | Isi |
|---|---|---|
| 01 | [Stack Quest: model OSI, Cisco IOS, dan Layer 4](modules/stack-quest/) | Karakteristik jaringan, model OSI dan TCP/IP, enkapsulasi, cara masuk ke perangkat Cisco, simulator CLI untuk mode, bantuan `?`, singkatan, filter pipe, menyimpan dan menghapus konfigurasi, port dan sesi, simulasi TCP dan UDP saat segmen hilang atau tertukar |
| 02 | [Subnet Quest: subnetting dan VLSM](modules/subnet-quest/) | Bilangan biner, subnet mask, cara cepat mencari network dan broadcast, membagi network, simulasi VLSM, latihan soal acak |
| 03 | [Frame Quest: Layer 1, Layer 2, dan perangkat Cisco](modules/frame-quest/) | Frame Ethernet, MAC address, jenis kabel, hub dan switch, simulasi MAC address table, collision dan broadcast domain, routing table dasar |
| 04 | [Packet Quest: DNS, ARP, dan perjalanan sebuah paket](modules/packet-quest/) | DNS dan perintah DNS di router Cisco, ARP dan ARP cache, menentukan ARP untuk tujuan atau gateway, header di tiap hop, dan simulasi lengkap dari laptop ke server web lewat dua router |
| 05 | [Console Quest: troubleshooting dan manajemen perangkat](modules/console-quest/) | Tujuh langkah troubleshooting Cisco, kasus DNS kantor yang dipecahkan dengan ping, traceroute, dan telnet, lab konfigurasi dasar router dan switch, speed dan duplex, CDP dan LLDP, status dan counter interface, simulasi proses boot dan config register, password recovery lewat ROMMON, serta backup, upgrade, dan pemulihan IOS lewat TFTP |

Tiap modul dibagi jadi 10 level dengan kuis kecil di akhir level. Progress disimpan di browser masing-masing pengunjung.

Halaman depan juga berisi peta level CCNA, roadmap 37 section course yang dibuat seperti peta game. Tiap minggu dari contoh jadwal 7 minggu di course jadi satu dunia, tiap section jadi level di jalur berkelok, dan di ujung tiap dunia ada boss berbentuk perangkat jaringan (router, terminal, switch, kabel UTP, firewall, access point, dan rak server sebagai bos terakhir). HP boss turun setiap kali level di dunianya ditandai selesai. Bos Router di Dunia 1 baru jatuh setelah kamu menang duel kuis: 8 jawaban benar sebelum 3 kali salah, dengan soal acak dari empat modul Dunia 1. Karakter boss digambar sendiri sebagai SVG di `src/landing/art.py`.

![Simulator CLI Cisco IOS](docs/screenshots/stack-quest-cli.png)
![TCP mengirim ulang segmen yang hilang](docs/screenshots/stack-quest-tcp.png)
![Kasus DNS kantor di Console Quest](docs/screenshots/console-quest-case.png)
![Memulihkan image IOS dari ROMMON](docs/screenshots/console-quest-rommon.png)
![Mengatur subnet mask](docs/screenshots/subnet-quest-mask.png)
![Simulasi VLSM](docs/screenshots/subnet-quest-vlsm.png)
![Simulasi MAC address table](docs/screenshots/frame-quest-mac-learning.png)
![Menghitung collision dan broadcast domain](docs/screenshots/frame-quest-domains.png)
![Perjalanan paket lewat dua router](docs/screenshots/packet-quest-boss.png)

## Cara dibuat

Semua halaman ditulis dengan HTML, CSS, dan JavaScript biasa, tanpa framework atau library dari luar. `build.py` menggabungkan template, CSS, dan JavaScript tiap materi jadi satu file HTML, jadi file itu bisa disimpan dan dibuka tanpa internet.

Hitungan subnet, alokasi VLSM, keputusan switch, dan soal latihan dihitung langsung di browser. Tampilannya menyesuaikan layar HP, ada tema terang dan gelap, dan bisa dipakai dengan keyboard.

Warnanya diambil dari urutan kabel UTP standar T568B (oranye, hijau, biru, cokelat), dan tiap modul memakai satu pasang warna. Mulai Dunia 2, warna modul mengikuti warna dunianya di peta level. Hurufnya Atkinson Hyperlegible dari Braille Institute, dipilih karena angka 0, O, 1, dan l mudah dibedakan saat membaca alamat IP dan MAC. Font ini berlisensi SIL Open Font License dan ikut di-embed ke tiap halaman.

Soal keamanan (Content Security Policy, validasi input, dan pengujiannya) saya tulis di [SECURITY.md](SECURITY.md).

```
index.html              halaman depan (hasil build)
modules/                hasil build, satu file HTML per materi
src/
  landing/              template.html + landing.css + roadmap.json + art.py (karakter boss)
  shared/base.css       gaya dasar yang dipakai bersama
  shared/fonts/         Atkinson Hyperlegible (woff2) + OFL.txt
  subnet-quest/         template.html + app.js
  frame-quest/          template.html + frame.css + app.js
  packet-quest/         template.html + packet.css + app.js (memakai frame.css juga)
  stack-quest/          template.html + stack.css + app.js (memakai frame.css dan packet.css)
  console-quest/        template.html + console.css + app.js (memakai frame.css, packet.css, dan stack.css)
build.py                build + pemasangan CSP
SECURITY.md             catatan keamanan
docs/screenshots/       gambar untuk README
```

Build ulang setelah mengubah isi `src/`:

```bash
python3 build.py
```

## Selanjutnya

Modul berikutnya menyusul mengikuti urutan di peta level, mulai section 16 (dasar routing) untuk melanjutkan Dunia 2.

## Sumber dan catatan

- Sumber belajar saya adalah course *Cisco CCNA 200-301: The Complete Guide to Getting Certified* oleh Neil Anderson di Udemy. Penjelasan, contoh soal, topologi, dan simulasi di repo ini saya susun sendiri. Repo ini juga tidak berisi video, slide, atau file lab dari course.
- Dikerjakan dengan bantuan AI (Claude dari Anthropic).
- Cisco dan CCNA adalah merek dagang Cisco Systems, Inc. Repo ini tidak berafiliasi dengan Cisco maupun Udemy.
