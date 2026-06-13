# AwesomeFont Finder ✦

AwesomeFont Finder adalah aplikasi web berbasis **HTML, CSS, JS, dan JSON** yang dirancang khusus untuk mempermudah desainer dan developer dalam mencari dan menyalin kode ikon **Font Awesome 6 Free** secara instan dan sangat cepat.

## 🚀 Fitur Utama
1. **Pencarian Super Cepat (Sub-milidetik)**: Menggunakan caching DOM dan penyaringan berbasis kelas CSS, menjamin pencarian tetap instan meskipun terdapat ratusan ikon.
2. **320+ Database Ikon Populer**: Telah dikompilasi 320 ikon yang paling sering digunakan dalam desain UI/UX, web, presentasi, grafis, open source, perangkat oprek, dan keindonesiaan.
3. **Pencarian Bilingual (Indonesia & Inggris)**: Ikon dipetakan dengan tag kata kunci bahasa Indonesia (contoh: mengetik `"komputer"` akan memunculkan desktop, laptop, mouse, dan keyboard) dan bahasa Inggris.
4. **3 Format Salin Instan**:
   - **HTML Tag**: `<i class="fa-solid fa-house"></i>` (siap ditempel di kode HTML)
   - **Class Name**: `fa-solid fa-house` (siap digunakan di framework atau CSS)
   - **CSS Unicode**: `\f015` (siap digunakan di CSS pseudo-element `::before`/`::after`)
5. **Mode Gelap/Terang Otomatis**: Transisi yang halus dengan penyimpanan preferensi di browser (*Local Storage*).
6. **Desain Modern & Glassmorphism**: Dilengkapi efek kaca buram, gradasi warna yang indah, animasi mikro saat kursor diarahkan ke ikon, dan notifikasi toast mengambang yang elegan.
7. **Pintasan Keyboard**:
   - Tekan `/` untuk langsung memfokuskan kursor ke kolom pencarian.
   - Tekan `Esc` untuk menghapus teks pencarian atau melepas fokus dari kolom pencarian.
8. **Bebas CORS (Zero Server Needed)**: Dapat dibuka langsung dengan mengeklik ganda file `index.html` dari folder lokal tanpa memerlukan server lokal (Python/Node.js).

---

## 📁 Struktur Folder
```text
awesomefont/
├── index.html     # Kerangka antarmuka & Metadata SEO
├── style.css      # Sistem desain, tema warna, & animasi mikro
├── app.js         # Logika pencarian, clipboard copy, & pintasan
├── icons.js       # Variabel lokal data ikon (untuk akses offline instan)
├── icons.json     # File database JSON murni ikon (sesuai spesifikasi)
└── README.md      # Dokumentasi ini
```

---

## 🛠️ Cara Menggunakan
1. Buka folder `awesomefont` di folder **Downloads** Anda.
2. Klik ganda file `index.html` untuk membukanya di browser Google Chrome, Edge, Firefox, atau Safari Anda.
3. Ketik kata kunci di kolom pencarian, misalnya:
   - `komputer` -> memunculkan perangkat komputer
   - `surat` / `email` -> memunculkan ikon amplop
   - `kunci` -> memunculkan gembok & kunci
   - `panah` -> memunculkan ikon arah
   - `sosmed` / `sosial` -> memunculkan ikon media sosial seperti Github, Instagram, WhatsApp
   - `hacker` / `spy` -> memunculkan ikon agen rahasia, ninja, dan bahaya
   - `diy` / `obeng` -> memunculkan perkakas obeng, palu, dan kunci inggris
   - `oprek` / `listrik` -> memunculkan ikon microchip, colokan listrik, dan aki mobil
   - `bendera` / `sambal` -> memunculkan ikon bendera merah putih, cabai, nasi, soto/bakso, pura, masjid, dan gereja (keindonesiaan)
4. Pilih format salin default di tombol pilihan atas (HTML Tag, Class, atau Unicode).
5. Klik pada kartu ikon untuk langsung menyalin dengan format tersebut, atau arahkan kursor ke tombol kecil di bawah kartu untuk menyalin format spesifik lainnya secara langsung.

---

## 🎨 Menambah Ikon Baru
Anda dapat menambahkan ikon baru ke dalam aplikasi dengan cara mengedit file `icons.js` (dan juga `icons.json` agar database sinkron):

Buka file `icons.js` dan tambahkan objek baru ke dalam array `iconsData`:
```javascript
{
  "name": "nama-ikon",
  "prefix": "fa-solid", // fa-solid atau fa-regular atau fa-brands
  "class": "fa-solid fa-nama-ikon",
  "unicode": "kode-unicode-empat-digit",
  "category": "Kategori Terkait",
  "tags": ["kata-kunci-1", "kata-kunci-2", "terjemahan-indonesia"]
}
```

*Catatan: Pastikan versi Font Awesome yang Anda gunakan mendukung ikon tersebut. Aplikasi ini menggunakan versi **Font Awesome 6 Free CDN**.*
