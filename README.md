# BayarKita — Aplikasi Simulasi Bayar Tagihan & Isi Pulsa

Aplikasi web frontend (client-side only) untuk mensimulasikan pembayaran tagihan rutin (Listrik/PLN, PDAM, Internet, Seminar/Event), cicilan Biaya Kuliah (SPP), serta pengisian pulsa & paket data. Dibangun dengan **HTML5, CSS3, dan Vanilla JavaScript (ES6+)** tanpa framework dan tanpa backend/server sungguhan.

> Fokus pengerjaan: **tampilan Desktop** (sesuai NIM Ganjil), namun tetap responsif penuh hingga ukuran mobile.

---

## 1. Cara Menjalankan

Tidak perlu instalasi apa pun.

1. Ekstrak folder ZIP ini.
2. Buka file `index.html` langsung di browser (Chrome/Edge/Firefox versi terbaru), **atau**
3. Untuk hasil terbaik (agar font & ikon CDN termuat dengan baik), jalankan lewat local server sederhana, misalnya:
   ```bash
   npx serve .
   # atau
   python3 -m http.server 5500
   ```
   lalu buka `http://localhost:5500`.

Aplikasi membutuhkan koneksi internet untuk memuat CDN (Google Fonts, ikon Lucide, QRCode.js, jsPDF). Jika offline, seluruh fitur inti (navigasi, form, validasi, localStorage) tetap berjalan normal — hanya ikon, QR code, dan generate PDF yang membutuhkan koneksi.

---

## 2. Struktur Folder

```
bayarkita/
├── index.html          # Struktur SPA: semua section/view + modal
├── css/
│   └── style.css       # Design tokens, layout, komponen, responsif, dark mode, print
├── js/
│   ├── data.js          # Seluruh data dummy (PLN, PDAM, Internet, Seminar, SPP, Provider)
│   ├── utils.js         # Fungsi bantu: format, validasi, localStorage, toast, generator VA/QR/kode
│   └── app.js           # Logic utama: navigasi, render dinamis, alur pembayaran
└── README.md
```

---

## 3. Daftar Fitur yang Diimplementasikan

### Navigasi & Layout
- Sidebar navigasi (desktop) & drawer menu (mobile) — 6 section: Beranda, Bayar Tagihan, Biaya Kuliah, Isi Pulsa, Riwayat Transaksi, Bantuan/FAQ.
- Topbar dengan saldo simulasi real-time.
- Dark/Light mode toggle (preferensi disimpan di localStorage).
- Fully responsive: desktop, tablet, mobile (CSS Grid + Flexbox + media query).

### Dashboard / Beranda
- Ringkasan saldo simulasi.
- Quick access ke kategori layanan populer.
- Promo banner.
- Daftar transaksi terbaru (live dari localStorage).

### Bayar Tagihan (PLN, PDAM, Internet, Seminar)
- Tab kategori dengan validasi format berbeda per kategori (numerik vs alfanumerik).
- Form input dengan validasi real-time + pesan error spesifik.
- Simulasi loading saat "Cek Tagihan" (`setTimeout` ± 900ms).
- Card hasil cek tagihan: nama pelanggan, periode, tagihan pokok, denda, total, jatuh tempo.
- Alur lanjutan ke 3 metode pembayaran.

### Biaya Kuliah / SPP (fitur unggulan)
- Input NIM → menampilkan daftar 6–8 item cicilan per semester (checkbox multi-select).
- Total otomatis terhitung dari item yang dicentang.
- Pencarian tagihan berdasarkan **Kode Tagihan** individual (contoh: `SPP-1-01`).
- Status **Lunas** dikunci (checkbox disabled, tidak bisa dibayar ulang).
- Setelah pembayaran, status item otomatis berubah menjadi Lunas.

### Isi Pulsa & Paket Data
- Grid 6 provider (Telkomsel, XL, Indosat, Tri, Smartfren, Axis) dengan deteksi otomatis dari awalan nomor HP.
- Toggle Pulsa / Paket Data.
- Pilihan nominal cepat + input custom.
- Preview ringkasan sebelum bayar.

### Metode Pembayaran (3 metode wajib)
- **Virtual Account** — pilih bank (BCA/BNI/Mandiri/BRI), nomor VA unik ter-generate, tombol salin.
- **QRIS** — QR code (via `qrcode.js`) + countdown timer 5 menit, otomatis kedaluwarsa.
- **Bayar di Teller/Kasir** — kode pembayaran unik + daftar lokasi simulasi.

### Proses & Bukti Pembayaran
- Loading overlay saat memproses pembayaran (± 1.4 detik).
- Modal Bukti Pembayaran / struk digital.
- Cetak struk (`window.print()` dengan CSS `@media print` khusus).
- Unduh struk sebagai PDF (`jsPDF`).
- Transaksi otomatis tersimpan ke `localStorage` dan saldo simulasi berkurang.

### Riwayat Transaksi
- Tabel riwayat lengkap dari localStorage.
- Filter berdasarkan jenis: Semua / Tagihan / SPP / Pulsa.
- Lihat ulang struk transaksi lama.
- Hapus seluruh riwayat (dengan konfirmasi).
- Empty state saat riwayat kosong.

### Fitur Pendukung Lain
- Toast notification (sukses/error/warning/info) untuk setiap aksi penting.
- Validasi form ketat: nomor pelanggan, NIM, nomor HP, nominal custom.
- Edge case tertangani: NIM tidak ditemukan, tagihan sudah lunas, nomor HP tidak valid, klik bayar tanpa metode, clear history.
- Accordion FAQ.
- Aksesibilitas: semantic HTML, atribut ARIA (`aria-selected`, `aria-modal`, `aria-live`, `role="dialog"`), fokus keyboard terlihat (`:focus-visible`).

---

## 4. Data Simulasi

Semua data ada di `js/data.js` (hardcode, tidak ada koneksi API/database nyata):

- 5 nomor pelanggan PLN, 3 PDAM, 3 Internet, 3 kode Seminar/Event.
- 3 NIM (`202310001`, `202310002`, `202310003`) masing-masing dengan 6–8 item cicilan SPP.
- Mapping awalan nomor HP ke 6 provider.

---

## 5. Teknologi yang Digunakan

- HTML5, CSS3 (Custom Properties, Flexbox, Grid)
- Vanilla JavaScript (ES6+)
- Google Fonts: Sora, Inter, JetBrains Mono
- Lucide Icons (CDN)
- qrcode.js (CDN) — generate QR simulasi QRIS
- jsPDF (CDN) — generate struk PDF

---

## 6. Catatan

- Aplikasi ini **tidak terhubung ke database/API nyata**. Semua transaksi adalah simulasi dan tidak melibatkan uang sungguhan.
- Reset data: hapus localStorage browser (`Riwayat Transaksi → Hapus Riwayat`, atau clear site data dari DevTools) untuk mengembalikan saldo & riwayat ke kondisi awal.
- Video demo & screenshot desktop/mobile: *(lengkapi sendiri sebelum submit sesuai instruksi tugas — unggah ke YouTube & tempel link + screenshot di sini)*.

## 7. Link Demo

- Repo GitHub: *(isi jika di-push ke GitHub)*
- Live demo (GitHub Pages/Netlify): *(isi jika di-deploy)*
- Video tutorial YouTube: *(isi link video, maksimal 5 menit)*
