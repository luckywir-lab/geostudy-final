# GeoStudy REST API

| Metode | Endpoint | Hak akses | Fungsi |
|---|---|---|---|
| GET | `/api/health` | Publik | Pemeriksaan layanan |
| POST | `/api/auth/register` | Publik | Registrasi USER |
| POST | `/api/auth/login` | Publik | Login JWT |
| POST | `/api/auth/refresh` | Publik | Perbarui access token |
| POST | `/api/auth/logout` | Publik | Cabut refresh token |
| GET | `/api/places` | Publik | Pencarian, kategori, radius, dan jarak |
| GET | `/api/places/:id` | Publik | Detail tempat |
| POST | `/api/places` | ADMIN | Tambah lokasi |
| PUT | `/api/places/:id` | ADMIN | Edit lokasi |
| PUT | `/api/places/:id/verify` | ADMIN | Verifikasi tempat dengan sumber informasi |
| DELETE | `/api/places/:id` | ADMIN | Nonaktifkan lokasi tanpa menghapus riwayat |
| GET/POST/DELETE | `/api/favorites` | USER | Kelola favorit |
| GET `/api/reviews/mine`, POST/PUT/DELETE `/api/reviews` | USER | Kelola ulasan |
| POST | `/api/photos` | USER | Upload foto |
| POST/GET | `/api/submissions` | USER | Pengajuan lokasi |
| POST/GET | `/api/reports` | USER | Laporan informasi |
| GET/PUT | `/api/notifications` | USER | Notifikasi |
| GET/PUT | `/api/users/me`, `/password`, `/preferences` | USER | Profil dan preferensi |
| GET/PUT | `/api/admin/*` | ADMIN | Dashboard dan moderasi |

`GET /api/places` menerima `search`, `category`, `lat`, `lng`, `radius` (km), dan `limit` (1–100). Lokasi `PENDING` tetap tampil dengan label belum diverifikasi; lokasi `INACTIVE` dikecualikan dari endpoint publik.
Verifikasi hanya tersedia untuk lokasi aktif dengan URL sumber HTTP/HTTPS; endpoint mencatat ID admin dan waktu verifikasi. Pembuatan atau pengeditan lokasi juga tidak dapat menetapkan status `VERIFIED` tanpa sumber.
