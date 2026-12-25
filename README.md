# padel-demo

Lima contoh desain website lapangan padel, diisi otomatis dengan data client lewat URL.

    index.html?name=Nama+Klub&phone=0812xxxx&address=Alamat,+Kota+Bandung&design=design3

| Parameter | Isi |
|---|---|
| `name` | Nama klub |
| `phone` | Nomor WhatsApp tujuan booking (`08…`, `+62…`, `62…`). Kosong = WhatsApp minta pilih kontak |
| `address`, `city` | Alamat dan kota. `city` ditebak dari alamat kalau kosong |
| `lat`, `lng` | Titik peta, opsional |
| `design` | `design1` Editorial, `design2` Sporty, `design3` Bold, `design4` Classic, `design5` Neon |

Harga, jam buka, lapangan, program, dan member diatur sekali di `KLUB` pada `assets/padel.js`.
Beberapa teks (keterangan jam 06.00–23.00, fasilitas) ditulis langsung di tiap `designN.html`.
Keterisian jadwal masih contoh (`taken()` di `assets/padel.js`), belum tersambung ke sistem booking.
