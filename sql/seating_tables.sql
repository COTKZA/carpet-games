-- Table Seating & QR Check-in Schema for Carpet Games (MySQL 8 / MariaDB)
-- Matches server/prisma/schema.prisma models: event_tables, table_seats

CREATE TABLE IF NOT EXISTS `event_tables` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `zone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `row_number` smallint UNSIGNED NOT NULL,
  `capacity` tinyint UNSIGNED NOT NULL DEFAULT '6',
  `qr_token` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `event_tables_code_key` (`code`),
  UNIQUE KEY `event_tables_qr_token_key` (`qr_token`),
  KEY `event_tables_zone_row_number_idx` (`zone`, `row_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `table_seats` (
  `id` int NOT NULL AUTO_INCREMENT,
  `table_id` int NOT NULL,
  `seat_no` tinyint UNSIGNED NOT NULL,
  `user_id` int DEFAULT NULL,
  `checked_in_at` timestamp NULL DEFAULT NULL,
  `checked_in_by` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `table_seats_user_id_key` (`user_id`),
  UNIQUE KEY `table_seats_table_id_seat_no_key` (`table_id`, `seat_no`),
  KEY `table_seats_table_id_idx` (`table_id`),
  KEY `table_seats_checked_in_at_idx` (`checked_in_at`),
  KEY `table_seats_checked_in_by_idx` (`checked_in_by`),
  CONSTRAINT `table_seats_table_id_fkey` FOREIGN KEY (`table_id`) REFERENCES `event_tables` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `table_seats_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `table_seats_checked_in_by_fkey` FOREIGN KEY (`checked_in_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
