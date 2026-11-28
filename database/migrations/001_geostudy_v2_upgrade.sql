-- Jalankan pada database lama setelah backup.
USE geostudy;
-- Tambahan ini mengikuti geostudy_v2.sql dan aman untuk evaluasi schema final.
ALTER TABLE place_reviews ADD COLUMN IF NOT EXISTS moderation_status ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING';
ALTER TABLE place_photos ADD COLUMN IF NOT EXISTS moderation_status ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING';
