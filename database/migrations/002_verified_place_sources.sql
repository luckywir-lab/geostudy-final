-- GeoStudy: provenance and initial Sungailiat location catalogue.
-- Run after geostudy_final.sql or migration 001. Safe to rerun.
USE `geostudy`;

SET @schema_name = DATABASE();
SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA=@schema_name AND TABLE_NAME='study_places' AND COLUMN_NAME='source_id')=0,
  'ALTER TABLE study_places ADD COLUMN source_id VARCHAR(128) NULL',
  'SELECT 1'
);
PREPARE geostudy_stmt FROM @ddl;
EXECUTE geostudy_stmt;
DEALLOCATE PREPARE geostudy_stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA=@schema_name AND TABLE_NAME='study_places' AND COLUMN_NAME='source_name')=0,
  'ALTER TABLE study_places ADD COLUMN source_name VARCHAR(100) NULL',
  'SELECT 1'
);
PREPARE geostudy_stmt FROM @ddl;
EXECUTE geostudy_stmt;
DEALLOCATE PREPARE geostudy_stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA=@schema_name AND TABLE_NAME='study_places' AND COLUMN_NAME='source_url')=0,
  'ALTER TABLE study_places ADD COLUMN source_url VARCHAR(1000) NULL',
  'SELECT 1'
);
PREPARE geostudy_stmt FROM @ddl;
EXECUTE geostudy_stmt;
DEALLOCATE PREPARE geostudy_stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA=@schema_name AND TABLE_NAME='study_places' AND INDEX_NAME='uq_study_places_source_id')=0,
  'ALTER TABLE study_places ADD UNIQUE KEY uq_study_places_source_id (source_id)',
  'SELECT 1'
);
PREPARE geostudy_stmt FROM @ddl;
EXECUTE geostudy_stmt;
DEALLOCATE PREPARE geostudy_stmt;

CREATE TEMPORARY TABLE geostudy_location_import (
  source_id VARCHAR(128) NOT NULL,
  place_name VARCHAR(150) NOT NULL,
  category VARCHAR(20) NOT NULL,
  address VARCHAR(255) NOT NULL,
  kelurahan VARCHAR(100) NULL,
  latitude DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(10,7) NOT NULL
);

INSERT INTO geostudy_location_import
  (source_id,place_name,category,address,kelurahan,latitude,longitude)
VALUES
  ('ChIJr_joCCPzIi4RhJkctbYMwn4','Bricks Coffee','COFFEE_SHOP','Sri Menanti, Sungailiat, Kabupaten Bangka, Kepulauan Bangka Belitung 33215','Sri Menanti',-1.8610161,106.1080987),
  ('ChIJxybVKQDzIi4R0ulyhYHBw8g','La Cafe Bangka','COFFEE_SHOP','Sungailiat, Kabupaten Bangka, Kepulauan Bangka Belitung',NULL,-1.8788501,106.0920885),
  ('ChIJwYmrSwDzIi4R75UIRJMAX1g','Kohi Kayo Sungailiat','COFFEE_SHOP','Jl. Batin Tikal, Sungailiat, Kabupaten Bangka',NULL,-1.8592059,106.1106028),
  ('ChIJI_uj4g7zIi4RnEnr15clN_Q','LOKA SPACE','CAFE','Jl. Batin Tikal, Sungailiat, Kabupaten Bangka',NULL,-1.8575572,106.1135400),
  ('ChIJ9QnM5X_zIi4Rw8EhBOZhjbc','Tenera Cafe & Eatery','CAFE','Jl. Jenderal Sudirman, Sungailiat, Kabupaten Bangka',NULL,-1.8775426,106.1150499),
  ('ChIJNaPtDjjzIi4REZq9D2Rizek','Dkozi ka-fee','CAFE','Jl. Jenderal Sudirman No. 548, Sungailiat, Kabupaten Bangka',NULL,-1.8696278,106.1163895),
  ('ChIJaS23dGzzIi4R6yrGP7r2nZs','Kd Kelly Delima Coffe Bar Resto','CAFE','44JC+Q26, Jl. Tj. Pesona, Sungailiat, Kabupaten Bangka',NULL,-1.8680400,106.1200093),
  ('ChIJcZf418PzIi4RbcNGfI0zLa0','MELAWAI*SPACE','COFFEE_SHOP','Sebelah Bank Mega, Jl. Jenderal Sudirman, Sungailiat, Kabupaten Bangka',NULL,-1.8646629,106.1167687),
  ('ChIJpeMuHgDzIi4RKrS_2jdm6kY','KINIKAWA COFFEE VOL 7 SUNGAILIAT','CAFE','44R6+G74, Sri Menanti, Sungailiat, Kabupaten Bangka 33215','Sri Menanti',-1.8588172,106.1105097),
  ('ChIJAQAAAMDyIi4RyYpqA6s8gZE','Kedai Kopi Tung Tau','COFFEE_SHOP','Jl. Muhidin No. 87, Sungailiat, Kabupaten Bangka',NULL,-1.8497310,106.1169375),
  ('ChIJc5c0-QzzIi4RsHTw1Vdkn_4','Warung Kopi Liatkong Kopitiam','COFFEE_SHOP','44V9+MQ5, Sungailiat, Kabupaten Bangka',NULL,-1.8558504,106.1194925),
  ('ChIJu_1QTHLzIi4RJP98op2759A','Warkop Ahian','COFFEE_SHOP','Jl. S. Parman No. 72, Sungailiat, Kabupaten Bangka',NULL,-1.8505499,106.1200862),
  ('ChIJsRZdSpzzIi4RPD0IO6-8Yh8','Warung Kopi Afan (Es Campur Bangka)','COFFEE_SHOP','5435+247, Sungailiat, Kabupaten Bangka',NULL,-1.8474743,106.1077915),
  ('ChIJs08ATQDzIi4R3G1dHkHlmOs','WARKOP WELY SUNGAILIAT BANGKA','COFFEE_SHOP','Jl. Sam Ratulangi, Sungailiat, Kabupaten Bangka',NULL,-1.8576708,106.1009497),
  ('ChIJBUkLlojzIi4RmOFQ_1kwNFg','Kedai Kopi RETRO Sungailiat','COFFEE_SHOP','Jl. Jenderal Sudirman, Ruko Graha 36 No. 1, Sungailiat, Kabupaten Bangka',NULL,-1.8726513,106.1158160),
  ('ChIJ-84ecQDzIi4RIRG7JhlXIUk','Kopi In','COFFEE_SHOP','5429+5MV, Sungailiat, Kabupaten Bangka',NULL,-1.8495719,106.1191528),
  ('ChIJ286nPSvzIi4RWWBoWTbW9yk','Warkop Anyar Sungailiat','COFFEE_SHOP','5429+2Q9, Jl. Muhidin, Sungailiat, Kabupaten Bangka',NULL,-1.8502346,106.1193080),
  ('ChIJCzP1FVrzIi4RzzVPR6uCAS4','Warkop AN Sungailiat','COFFEE_SHOP','Jl. Tj. Pesona No. 161, Sungailiat, Kabupaten Bangka',NULL,-1.8675406,106.1198900),
  ('ChIJTSbwngHzIi4RbltKbTWOFf0','Perpustakaan Umum Sungailiat','LIBRARY','44J8+6C3, Jl. Jenderal Sudirman, Sungailiat, Kabupaten Bangka',NULL,-1.8694901,106.1160602),
  ('ChIJcZHIg6zzIi4RhRExMODCgNw','Perpustakaan Ammar','LIBRARY','Saphire, A6 Perum, Jl. Rajawali, Sungailiat, Kabupaten Bangka',NULL,-1.8614793,106.1013066),
  ('ChIJI5xEb-HzIi4Rq7VrVbe8uKA','Taman Kota Sungailiat','PUBLIC_SPACE','44X9+CCC, Sungailiat, Kabupaten Bangka',NULL,-1.8514410,106.1185158),
  ('ChIJ5dlcRlfyIi4RNrcNqTAKFSE','Hutan Kota Rain Forest Park - Sungailiat','PUBLIC_SPACE','Jl. Singa Yudha IV No. 50E, Sungailiat, Kabupaten Bangka',NULL,-1.8810094,106.1060462),
  ('ChIJiRK-H6LzIi4RZVvZeIi4P60','Kompleks Taman Sari Sungailiat','PUBLIC_SPACE','44R8+FJM, Sungailiat, Kabupaten Bangka',NULL,-1.8587934,106.1165565),
  ('ChIJ42fpRH3yIi4R-7SBoKEDQfY','Taman Juang','PUBLIC_SPACE','34X6+93W, Sungailiat, Kabupaten Bangka',NULL,-1.9015211,106.1102063),
  ('google-cid:0x2e22f304140a1ef9:0xa0fddf1ef333648b','Pauw''s Kopitiam','COFFEE_SHOP','Jl. Re. Martadinata No. 8, Sungailiat, Kabupaten Bangka, Kepulauan Bangka Belitung 33211','Sungailiat',-1.8669758,106.1183425),
  ('google-cid:9663307143509396644','Kedai Kopi dan Pempek Ampera','COFFEE_SHOP','Jl. Pahlawan XII No. 31, Sungailiat, Kabupaten Bangka, Kepulauan Bangka Belitung 33215','Sungailiat',-1.8449375,106.1200625);

UPDATE geostudy_location_import
SET source_id='google-cid:0x2e22f304140a1ef9:0xa0fddf1ef333648b'
WHERE place_name='Pauw''s Kopitiam';

UPDATE geostudy_location_import
SET source_id='google-cid:9663307143509396644'
WHERE place_name='Kedai Kopi dan Pempek Ampera';

UPDATE study_places sp
JOIN geostudy_location_import src
  ON src.source_id='ChIJTSbwngHzIi4RbltKbTWOFf0'
SET sp.place_name=src.place_name,sp.category=src.category,sp.address=src.address,
    sp.kelurahan=src.kelurahan,sp.description=NULL,
    sp.location=ST_SRID(Point(src.longitude,src.latitude),4326),
    sp.opening_hours=NULL,sp.price_range='UNKNOWN',sp.verification_status='PENDING',
    sp.source_id=src.source_id,sp.source_name='Google Maps',
    sp.source_url=CONCAT('https://www.google.com/maps/place/?q=place_id:',src.source_id)
WHERE sp.source_id IS NULL AND sp.place_name='Perpustakaan Daerah Kabupaten Bangka'
  AND sp.place_id=(SELECT selected.place_id FROM (
    SELECT place_id FROM study_places
    WHERE source_id IS NULL AND place_name='Perpustakaan Daerah Kabupaten Bangka'
    ORDER BY place_id LIMIT 1
  ) selected);

UPDATE study_places sp
JOIN geostudy_location_import src
  ON src.source_id='ChIJ5dlcRlfyIi4RNrcNqTAKFSE'
SET sp.place_name=src.place_name,sp.category=src.category,sp.address=src.address,
    sp.kelurahan=src.kelurahan,sp.description=NULL,
    sp.location=ST_SRID(Point(src.longitude,src.latitude),4326),
    sp.opening_hours=NULL,sp.price_range='UNKNOWN',sp.verification_status='PENDING',
    sp.source_id=src.source_id,sp.source_name='Google Maps',
    sp.source_url=CONCAT('https://www.google.com/maps/place/?q=place_id:',src.source_id)
WHERE sp.source_id IS NULL AND sp.place_name='Hutan Kota Sungailiat'
  AND sp.place_id=(SELECT selected.place_id FROM (
    SELECT place_id FROM study_places
    WHERE source_id IS NULL AND place_name='Hutan Kota Sungailiat'
    ORDER BY place_id LIMIT 1
  ) selected);

UPDATE study_places
SET category='COFFEE_SHOP',
    address='Jl. Depati Amir, Sri Menanti, Sungailiat, Kabupaten Bangka, Kepulauan Bangka Belitung 33211',
    kelurahan='Sri Menanti',description=NULL,
    location=ST_SRID(Point(106.1189375,-1.8509375),4326),
    opening_hours=NULL,price_range='UNKNOWN',verification_status='PENDING',
    source_name='Google Maps',
    source_url='https://www.google.com/maps/search/Bray+Cafe+Sungailiat+Bangka'
WHERE source_id IS NULL AND place_name='Bray Cafe';

INSERT INTO study_places
  (place_name,category,address,kelurahan,description,location,opening_hours,price_range,
   verification_status,source_id,source_name,source_url)
SELECT src.place_name,src.category,src.address,src.kelurahan,NULL,
       ST_SRID(Point(src.longitude,src.latitude),4326),NULL,'UNKNOWN',
       'PENDING',src.source_id,'Google Maps',
       CONCAT('https://www.google.com/maps/place/?q=place_id:',src.source_id)
FROM geostudy_location_import src
WHERE NOT EXISTS (
  SELECT 1 FROM study_places current_place
  WHERE current_place.source_id=src.source_id
     OR (LOWER(current_place.place_name)=LOWER(src.place_name)
         AND ST_Distance_Sphere(current_place.location,ST_SRID(Point(src.longitude,src.latitude),4326))<50)
);

UPDATE study_places
SET source_url='https://www.google.com/maps/search/Pauw%27s+Kopitiam+Sungailiat+Bangka'
WHERE source_id='google-cid:0x2e22f304140a1ef9:0xa0fddf1ef333648b';

UPDATE study_places
SET source_url='https://www.google.com/maps/search/Kedai+Kopi+dan+Pempek+Ampera+Sungailiat+Bangka'
WHERE source_id='google-cid:9663307143509396644';

INSERT IGNORE INTO place_facilities(place_id,facility_type,availability_status,notes)
SELECT sp.place_id,facility.facility_type,'UNKNOWN','Belum diverifikasi oleh GeoStudy'
FROM study_places sp
CROSS JOIN (
  SELECT 'WIFI' facility_type UNION ALL
  SELECT 'POWER_OUTLET' UNION ALL
  SELECT 'TABLE_CHAIR' UNION ALL
  SELECT 'AIR_CONDITIONING' UNION ALL
  SELECT 'LIGHTING' UNION ALL
  SELECT 'TOILET' UNION ALL
  SELECT 'PARKING' UNION ALL
  SELECT 'QUIET_AREA' UNION ALL
  SELECT 'READING_COLLECTION'
) facility;

DROP TEMPORARY TABLE geostudy_location_import;
