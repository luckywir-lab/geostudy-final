# GeoStudy

Aplikasi pencari tempat belajar geospasial untuk Kecamatan Sungailiat.

## Struktur
- `front-end`: React, Vite, Leaflet, Axios
- `back-end`: Express, MySQL2, JWT, Bcrypt
- `database`: SQL final, migrasi, seed demo

Antarmuka web responsif untuk ponsel Android/iOS, tablet, dan desktop. Buka melalui browser perangkat; proyek ini bukan aplikasi APK/native.

## Jalankan dengan Laragon
1. Aktifkan MySQL dan impor `database/geostudy_final.sql`.
2. Jalankan `database/migrations/002_verified_place_sources.sql` sekali pada database `geostudy` untuk menyimpan sumber dan katalog lokasi Sungailiat. Migrasi aman dijalankan ulang dan mempertahankan data lain.
3. Salin `back-end/.env.example` menjadi `back-end/.env` dan isi kredensial MySQL.
4. Terminal: `cd back-end && npm install && npm run dev`
5. Terminal: `cd front-end && npm install && npm run dev`
6. Buka `http://localhost:5173`.

## Akun administrator
Di PowerShell pada folder `back-end`, jalankan perintah berikut dengan email dan sandi pilihan Anda (sandi harus minimal 12 karakter dan berisi huruf serta angka):

```powershell
$env:ADMIN_NAME = "Administrator GeoStudy"
$env:ADMIN_EMAIL = "admin@geostudy.local"
$env:ADMIN_PASSWORD = "GantiDenganSandiKuat2026"
npm run create-admin
Remove-Item Env:ADMIN_NAME, Env:ADMIN_EMAIL, Env:ADMIN_PASSWORD
```

Jangan gunakan contoh sandi di atas; ganti dengan sandi unik milik Anda. Perintah membuat akun admin baru. Jika email sudah terdaftar, akun tersebut dipromosikan tanpa mengubah sandi atau nama pemilik. Tidak ada akun/sandi bawaan di source code.

## Catatan data
Migrasi menambahkan 24 lokasi dan memperbarui tiga catatan awal yang cocok, sehingga katalog berisi 27 tempat tanpa duplikasi. Semua lokasi ditandai `PENDING` sampai GeoStudy memverifikasi langsung. Harga, jam operasional, foto, rating, ulasan, dan fasilitas yang tidak dapat dipastikan tidak diisi sebagai fakta. Fasilitas yang belum diperiksa ditandai `UNKNOWN`.

## Publish ke GitHub melalui VS Code (Windows)
1. Ekstrak ZIP ke folder baru. Buka folder `geostudy` (yang berisi front-end, back-end dan database) melalui File > Open Folder.
2. Pastikan Git for Windows terinstal (`git --version` di terminal VS Code).
3. Buka Source Control (`Ctrl+Shift+G`). Klik **Publish to GitHub**. Bila tombol itu tidak ada, klik **Initialize Repository**, buat commit pertama, kemudian **Publish Branch**.
4. Login/otorisasi akun GitHub bila diminta. Pilih nama repository, misalnya `geostudy`, dan visibilitas Private atau Public. Jika diminta memilih file, pilih semua file sumber yang ditawarkan. File yang diabaikan tidak perlu dipilih.
5. Setelah selesai, buka repository di GitHub dan periksa folder front-end, back-end, database serta README.md.

ZIP ini tidak menyertakan folder node_modules, konfigurasi .env lokal, riwayat .git lama, atau arsip ZIP duplikat. Semua source code, SQL, dokumentasi, package.json, package-lock.json dan template .env.example dipertahankan. Folder uploads kosong dibuat tetap ada melalui .gitkeep.

Untuk menjalankan kembali setelah clone, salin `back-end/.env.example` ke `back-end/.env` dan sesuaikan konfigurasi MySQL serta ganti kedua JWT secret dengan nilai acak yang berbeda. Jalankan `npm ci` di masing-masing folder front-end dan back-end (Node.js dan npm harus terpasang). Gunakan SQL final sesuai instruksi di atas. Jangan commit .env. `seed.sql` bersifat demo dan memuat placeholder hash, bukan akun siap login. Publish GitHub tidak mengaktifkan hosting backend atau database.
