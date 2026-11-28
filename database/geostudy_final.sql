-- GeoStudy v2: instalasi baru pada database kosong. MySQL 8.0.16+ / 8.4.
-- Jangan impor file ini pada database lama; gunakan migration terpisah.
CREATE DATABASE IF NOT EXISTS `geostudy` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE `geostudy`;

-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Nov 03, 2026 at 09:14 AM
-- Server version: 8.4.3
-- PHP Version: 8.3.33

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `geostudy`
--

-- --------------------------------------------------------

--
-- Table structure for table `place_facilities`
--

CREATE TABLE `place_facilities` (
  `facility_id` int NOT NULL,
  `place_id` int NOT NULL,
  `facility_type` enum('WIFI','POWER_OUTLET','TABLE_CHAIR','AIR_CONDITIONING','LIGHTING','TOILET','PARKING','QUIET_AREA','READING_COLLECTION') NOT NULL,
  `availability_status` enum('AVAILABLE','LIMITED','UNAVAILABLE','UNKNOWN') DEFAULT 'UNKNOWN',
  `notes` varchar(255) DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `place_photos`
--

CREATE TABLE `place_photos` (
  `photo_id` int NOT NULL,
  `place_id` int NOT NULL,
  `user_id` int NOT NULL,
  `photo_url` varchar(255) NOT NULL,
  `caption` varchar(255) DEFAULT NULL,
  `uploaded_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `place_reviews`
--

CREATE TABLE `place_reviews` (
  `review_id` int NOT NULL,
  `place_id` int NOT NULL,
  `user_id` int NOT NULL,
  `noise_level` enum('VERY_QUIET','QUIET','MODERATE','NOISY','VERY_NOISY') NOT NULL,
  `wifi_quality` enum('NONE','POOR','FAIR','GOOD','EXCELLENT','NOT_TESTED') DEFAULT 'NOT_TESTED',
  `comfort_score` tinyint NOT NULL,
  `crowd_level` enum('EMPTY','LOW','MODERATE','CROWDED','VERY_CROWDED') NOT NULL,
  `comment` text,
  `visit_datetime` datetime NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `study_places`
--

CREATE TABLE `study_places` (
  `place_id` int NOT NULL,
  `place_name` varchar(150) NOT NULL,
  `category` enum('LIBRARY','CAFE','COFFEE_SHOP','PUBLIC_SPACE','OTHER') NOT NULL,
  `address` varchar(255) NOT NULL,
  `kelurahan` varchar(100) DEFAULT NULL,
  `description` text,
  `location` point NOT NULL SRID 4326,
  `opening_hours` varchar(150) DEFAULT NULL,
  `price_range` enum('FREE','LOW','MEDIUM','HIGH','UNKNOWN') DEFAULT 'UNKNOWN',
  `verification_status` enum('PENDING','VERIFIED','INACTIVE') DEFAULT 'PENDING',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `study_places`
--

INSERT INTO `study_places` (`place_id`, `place_name`, `category`, `address`, `kelurahan`, `description`, `location`, `opening_hours`, `price_range`, `verification_status`, `created_at`) VALUES
(1, 'Perpustakaan Daerah Kabupaten Bangka', 'LIBRARY', 'Jl. Diponegoro, Sungailiat, Kabupaten Bangka', NULL, 'Perpustakaan umum untuk membaca, belajar, dan mengakses fasilitas komputer serta Wi-Fi.', 0xe610000001010000009d9fe238f0865a40f62114008820febf, NULL, 'FREE', 'PENDING', '2026-11-03 09:11:10'),
(2, 'Hutan Kota Sungailiat', 'PUBLIC_SPACE', 'Jl. Singa Yudha IV No. 50E, Sungailiat', 'Parit Padang', 'Ruang publik terbuka yang dapat menjadi alternatif tempat membaca dan belajar.', 0xe61000000101000000c66416469f865a40ac527aa69718febf, NULL, 'FREE', 'PENDING', '2026-11-03 09:12:08'),
(3, 'Bray Cafe', 'CAFE', 'Kawasan Pasar Atas, Sungailiat, Kabupaten Bangka', NULL, 'Tempat alternatif untuk belajar, mengerjakan tugas, dan berdiskusi.', 0xe61000000101000000cd32d5dd06885a406cbe00b15bbafdbf, NULL, 'UNKNOWN', 'PENDING', '2026-11-03 09:13:11');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(120) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('USER','ADMIN') DEFAULT 'USER',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `place_facilities`
--
ALTER TABLE `place_facilities`
  ADD PRIMARY KEY (`facility_id`),
  ADD UNIQUE KEY `unique_place_facility` (`place_id`,`facility_type`);

--
-- Indexes for table `place_photos`
--
ALTER TABLE `place_photos`
  ADD PRIMARY KEY (`photo_id`),
  ADD KEY `place_id` (`place_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `place_reviews`
--
ALTER TABLE `place_reviews`
  ADD PRIMARY KEY (`review_id`),
  ADD KEY `place_id` (`place_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `study_places`
--
ALTER TABLE `study_places`
  ADD PRIMARY KEY (`place_id`),
  ADD SPATIAL KEY `idx_location` (`location`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `place_facilities`
--
ALTER TABLE `place_facilities`
  MODIFY `facility_id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `place_photos`
--
ALTER TABLE `place_photos`
  MODIFY `photo_id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `place_reviews`
--
ALTER TABLE `place_reviews`
  MODIFY `review_id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `study_places`
--
ALTER TABLE `study_places`
  MODIFY `place_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` int NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `place_facilities`
--
ALTER TABLE `place_facilities`
  ADD CONSTRAINT `place_facilities_ibfk_1` FOREIGN KEY (`place_id`) REFERENCES `study_places` (`place_id`) ON DELETE CASCADE;

--
-- Constraints for table `place_photos`
--
ALTER TABLE `place_photos`
  ADD CONSTRAINT `place_photos_ibfk_1` FOREIGN KEY (`place_id`) REFERENCES `study_places` (`place_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `place_photos_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`);

--
-- Constraints for table `place_reviews`
--
ALTER TABLE `place_reviews`
  ADD CONSTRAINT `place_reviews_ibfk_1` FOREIGN KEY (`place_id`) REFERENCES `study_places` (`place_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `place_reviews_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

-- GeoStudy v2: jalankan SEKALI pada database asli yang sudah diimpor.
-- MySQL 8.0.16+ / 8.4. Backup dahulu. DDL MySQL melakukan implicit commit.
-- Jika ada comfort_score di luar 1..5, koreksi berdasarkan data asli sebelum impor.
USE `geostudy`;
SET NAMES utf8mb4;

ALTER TABLE `users`
  ADD COLUMN `account_status` ENUM('ACTIVE','SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  ADD COLUMN `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

ALTER TABLE `study_places`
  ADD COLUMN `verified_by` INT NULL,
  ADD COLUMN `verified_at` DATETIME NULL,
  ADD COLUMN `verification_notes` VARCHAR(255) NULL,
  ADD COLUMN `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  ADD KEY `idx_places_category_status` (`category`,`verification_status`),
  ADD CONSTRAINT `fk_places_verifier` FOREIGN KEY (`verified_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL;

ALTER TABLE `place_reviews`
  ADD CONSTRAINT `chk_reviews_comfort` CHECK (`comfort_score` BETWEEN 1 AND 5),
  ADD COLUMN `moderation_status` ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  ADD COLUMN `moderated_by` INT NULL,
  ADD COLUMN `moderated_at` DATETIME NULL,
  ADD COLUMN `moderation_notes` VARCHAR(255) NULL,
  ADD COLUMN `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  ADD KEY `idx_reviews_place_status` (`place_id`,`moderation_status`,`visit_datetime`),
  ADD CONSTRAINT `fk_reviews_moderator` FOREIGN KEY (`moderated_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL;

ALTER TABLE `place_photos`
  ADD COLUMN `moderation_status` ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  ADD COLUMN `moderated_by` INT NULL,
  ADD COLUMN `moderated_at` DATETIME NULL,
  ADD COLUMN `moderation_notes` VARCHAR(255) NULL,
  ADD KEY `idx_photos_place_status` (`place_id`,`moderation_status`),
  ADD CONSTRAINT `fk_photos_moderator` FOREIGN KEY (`moderated_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL;

CREATE TABLE `user_favorites` (
  `user_id` INT NOT NULL,
  `place_id` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`,`place_id`),
  CONSTRAINT `fk_favorites_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_favorites_place` FOREIGN KEY (`place_id`) REFERENCES `study_places` (`place_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `place_submissions` (
  `submission_id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `place_name` VARCHAR(150) NOT NULL,
  `category` ENUM('LIBRARY','CAFE','COFFEE_SHOP','PUBLIC_SPACE','OTHER') NOT NULL,
  `address` VARCHAR(255) NOT NULL,
  `kelurahan` VARCHAR(100) NULL,
  `description` TEXT NULL,
  `location` POINT NOT NULL SRID 4326,
  `opening_hours` VARCHAR(150) NULL,
  `price_range` ENUM('FREE','LOW','MEDIUM','HIGH','UNKNOWN') NOT NULL DEFAULT 'UNKNOWN',
  `status` ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  `reviewed_by` INT NULL,
  `reviewed_at` DATETIME NULL,
  `admin_notes` TEXT NULL,
  `approved_place_id` INT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY `idx_submissions_status` (`status`,`created_at`),
  SPATIAL KEY `idx_submission_location` (`location`),
  CONSTRAINT `fk_submissions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`),
  CONSTRAINT `fk_submissions_admin` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_submissions_place` FOREIGN KEY (`approved_place_id`) REFERENCES `study_places` (`place_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `place_reports` (
  `report_id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `place_id` INT NOT NULL,
  `reason` ENUM('WRONG_LOCATION','WRONG_FACILITY','WRONG_HOURS','CLOSED','OTHER') NOT NULL,
  `description` TEXT NOT NULL,
  `status` ENUM('PENDING','IN_REVIEW','RESOLVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  `handled_by` INT NULL,
  `handled_at` DATETIME NULL,
  `admin_notes` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY `idx_reports_status` (`status`,`created_at`),
  CONSTRAINT `fk_reports_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`),
  CONSTRAINT `fk_reports_place` FOREIGN KEY (`place_id`) REFERENCES `study_places` (`place_id`),
  CONSTRAINT `fk_reports_admin` FOREIGN KEY (`handled_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `notifications` (
  `notification_id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `type` ENUM('SUBMISSION','REPORT','REVIEW','PHOTO','SYSTEM') NOT NULL DEFAULT 'SYSTEM',
  `title` VARCHAR(150) NOT NULL,
  `message` TEXT NOT NULL,
  `reference_id` INT NULL,
  `read_at` DATETIME NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY `idx_notifications_user_read` (`user_id`,`read_at`,`created_at`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `admin_activity_logs` (
  `log_id` BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `admin_id` INT NULL,
  `action` VARCHAR(80) NOT NULL,
  `entity_type` VARCHAR(80) NOT NULL,
  `entity_id` INT NULL,
  `details` JSON NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY `idx_logs_admin_time` (`admin_id`,`created_at`),
  CONSTRAINT `fk_logs_admin` FOREIGN KEY (`admin_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `password_reset_tokens` (
  `reset_id` BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `token_hash` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
  `expires_at` DATETIME NOT NULL,
  `used_at` DATETIME NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY `idx_reset_expiry` (`expires_at`),
  CONSTRAINT `fk_reset_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `auth_sessions` (
  `session_id` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
  `user_id` INT NOT NULL,
  `refresh_token_hash` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
  `expires_at` DATETIME NOT NULL,
  `revoked_at` DATETIME NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY `idx_sessions_user` (`user_id`,`revoked_at`),
  KEY `idx_sessions_expiry` (`expires_at`),
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `captcha_challenges` (
  `challenge_id` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
  `purpose` ENUM('LOGIN','REGISTER','PASSWORD_RESET') NOT NULL,
  `answer_hmac` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `used_at` DATETIME NULL,
  `attempt_count` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY `idx_captcha_expiry` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `user_preferences` (
  `user_id` INT NOT NULL PRIMARY KEY,
  `language` ENUM('id','en') NOT NULL DEFAULT 'id',
  `theme` ENUM('LIGHT','DARK','SYSTEM') NOT NULL DEFAULT 'SYSTEM',
  `preferred_category` ENUM('LIBRARY','CAFE','COFFEE_SHOP','PUBLIC_SPACE','OTHER') NULL,
  `preferred_radius_km` DECIMAL(5,2) NOT NULL DEFAULT 5.00,
  `prefer_quiet` BOOLEAN NOT NULL DEFAULT FALSE,
  `prefer_wifi` BOOLEAN NOT NULL DEFAULT FALSE,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `chk_preferences_radius` CHECK (`preferred_radius_km` > 0 AND `preferred_radius_km` <= 50),
  CONSTRAINT `fk_preferences_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
