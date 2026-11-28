# Dokumentasi Pengujian

## Black-box
- Registrasi dengan password lemah harus ditolak.
- Registrasi publik tidak dapat memilih role ADMIN.
- Login menghasilkan access dan refresh token.
- Guest dapat membaca tempat VERIFIED.
- Place INACTIVE tidak tampil publik.
- USER dapat favorit, ulasan, foto, pengajuan, dan laporan.
- ADMIN dapat moderasi dan mengubah status.
- Access ADMIN ditolak untuk USER.
- Peta memuat koordinat dari endpoint database.

## Belum dapat dijalankan
Pengujian MySQL, Laragon, browser, dan SMTP memerlukan runtime Node/NPM/MySQL yang belum tersedia pada sesi build ini.
