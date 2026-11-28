# GeoStudy REST API

| Metode | Endpoint | Hak akses | Fungsi |
|---|---|---|---|
| GET | `/api/health` | Publik | Pemeriksaan layanan |
| POST | `/api/auth/register` | Publik | Registrasi USER |
| POST | `/api/auth/login` | Publik | Login JWT |
| POST | `/api/auth/refresh` | Publik | Perbarui access token |
| GET | `/api/places` | Publik | Pencarian geospasial |
| GET | `/api/places/:id` | Publik | Detail tempat |
| POST | `/api/places` | ADMIN | Tambah lokasi |
| PUT | `/api/places/:id` | ADMIN | Edit lokasi |
| GET/POST/DELETE | `/api/favorites` | USER | Kelola favorit |
| POST/PUT/DELETE | `/api/reviews` | USER | Kelola ulasan |
| POST | `/api/photos` | USER | Upload foto |
| POST/GET | `/api/submissions` | USER | Pengajuan lokasi |
| POST/GET | `/api/reports` | USER | Laporan informasi |
| GET/PUT | `/api/notifications` | USER | Notifikasi |
| GET/PUT | `/api/users/me`, `/password`, `/preferences` | USER | Profil dan preferensi |
| GET/PUT | `/api/admin/*` | ADMIN | Dashboard dan moderasi |
