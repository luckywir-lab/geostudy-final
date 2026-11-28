# Arsitektur Sistem

Browser/Guest/USER/ADMIN
  -> React SPA + Leaflet/OpenStreetMap
  -> REST API Express + JWT
  -> Model/Controller/Prepared Statement
  -> MySQL 8 Spatial (POINT/SRID 4326)

Semua komunikasi front-end ke database melewati REST API. Upload Multer disimpan pada `back-end/uploads`.
