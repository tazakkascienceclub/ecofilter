# Eco Filter (ecofilter.scientaz.id)

Situs tiga bahasa (Indonesia, Inggris, Arab) untuk makalah penelitian "Eco Friendly Water Purification System Using Multi Stage Natural Media for Sustainable Boarding School Water Management", KMI Pondok Modern Tazakka. Berisi Beranda, Artikel (12 halaman + PDF), Video Presentasi (`assets/video/presentasi.mp4`), Tim Peneliti (video + profil singkat: asal, hobi, Instagram), Institusi, Galeri, Dashboard dengan grafik dan kalkulator, serta Testimoni.

Situs statis (HTML, CSS, JavaScript) tanpa proses build. Dipublikasikan dengan GitHub Pages (branch `main`, folder root) di domain `ecofilter.scientaz.id` (lihat `CNAME`).

## Backend (Supabase)

Proyek Supabase: **Website science** (`rxfmwgubbmwlyxeefbdk`). Skema ada di `supabase/ecofilter.sql`. Situs memanggil REST API Supabase langsung dari `js/backend.js` memakai kunci *publishable* (publik, aman di browser). Jangan pernah memasukkan service_role / secret key ke repo ini.

| Tabel | Isi | Aturan akses publik |
|---|---|---|
| `ecofilter_testimoni` | Testimoni pengunjung (halaman Testimoni) | Kirim: boleh (status otomatis `menunggu`). Baca: hanya yang `disetujui`. Ubah/hapus: tidak. |
| `ecofilter_uji` | Hasil kalkulator efisiensi kekeruhan (NTU masuk/keluar) yang dibagikan pengunjung di Dashboard | Kirim: boleh. Baca: hanya yang `tampil = true`. Ubah/hapus: tidak. |

Keduanya dibatasi maksimal 20 kiriman per 10 menit.

### Moderasi

- **Menyetujui testimoni:** Supabase -> Table Editor -> `ecofilter_testimoni` -> ubah kolom `status` dari `menunggu` ke `disetujui` (atau `ditolak`).
- **Menyembunyikan hasil uji:** Table Editor -> `ecofilter_uji` -> ubah `tampil` menjadi `false`, atau hapus barisnya.

## Mencoba di komputer

Jalankan `python3 -m http.server` di folder ini, lalu buka `http://localhost:8000`.
