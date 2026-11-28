-- DATA DEMO - hanya untuk pengujian; bukan hasil observasi lapangan
USE geostudy;

INSERT INTO users(full_name,email,password_hash,role)
VALUES ('Demo Pengguna','demo@geostudy.local','$2b$12$replace_with_bcrypt_hash','USER')
ON DUPLICATE KEY UPDATE full_name=VALUES(full_name);

INSERT INTO place_facilities(place_id,facility_type,availability_status,notes)
SELECT 1,'WIFI','UNKNOWN','Belum diverifikasi melalui observasi lapangan'
WHERE NOT EXISTS (SELECT 1 FROM place_facilities WHERE place_id=1 AND facility_type='WIFI');
