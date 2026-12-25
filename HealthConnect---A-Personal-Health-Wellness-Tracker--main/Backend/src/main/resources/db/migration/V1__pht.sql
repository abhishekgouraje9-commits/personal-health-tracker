CREATE TABLE `users` (
  `age` int NOT NULL,
  `exp` int NOT NULL,
  `height` double NOT NULL,
  `level` int NOT NULL,
  `weight` double NOT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `gender` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK6dotkott2kjsp8vw4d0m25fb7` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `daily_activity` (
  `activity_date` date DEFAULT NULL,
  `calories_burned` int NOT NULL,
  `duration_minutes` int NOT NULL,
  `steps_taken` int NOT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `workout_type` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKc7ham5oaeotdd1rxj13698508` (`user_id`),
  CONSTRAINT `FKc7ham5oaeotdd1rxj13698508` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `daily_food_intake` (
  `intake_date` date DEFAULT NULL,
  `total_calories` double NOT NULL,
  `total_carbs` double NOT NULL,
  `total_fats` double NOT NULL,
  `total_protein` double NOT NULL,
  `xp_earned` int NOT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `notes` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKnythm96g9u3bw3hi3512b1ctl` (`user_id`),
  CONSTRAINT `FKnythm96g9u3bw3hi3512b1ctl` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `daily_food_intake_breakfast_foods` (
  `item_order` int NOT NULL,
  `daily_food_intake_id` bigint NOT NULL,
  `breakfast_foods` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`item_order`,`daily_food_intake_id`),
  KEY `FKdjrsolqiyha49uyqwj5q8yia` (`daily_food_intake_id`),
  CONSTRAINT `FKdjrsolqiyha49uyqwj5q8yia` FOREIGN KEY (`daily_food_intake_id`) REFERENCES `daily_food_intake` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `daily_food_intake_breakfast_qty` (
  `breakfast_qty` int DEFAULT NULL,
  `item_order` int NOT NULL,
  `daily_food_intake_id` bigint NOT NULL,
  PRIMARY KEY (`item_order`,`daily_food_intake_id`),
  KEY `FKd3ktq1ob9jhhafokufjdogefu` (`daily_food_intake_id`),
  CONSTRAINT `FKd3ktq1ob9jhhafokufjdogefu` FOREIGN KEY (`daily_food_intake_id`) REFERENCES `daily_food_intake` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `daily_food_intake_dinner_foods` (
  `item_order` int NOT NULL,
  `daily_food_intake_id` bigint NOT NULL,
  `dinner_foods` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`item_order`,`daily_food_intake_id`),
  KEY `FKhhrdfsyew0afxx8go381ygs18` (`daily_food_intake_id`),
  CONSTRAINT `FKhhrdfsyew0afxx8go381ygs18` FOREIGN KEY (`daily_food_intake_id`) REFERENCES `daily_food_intake` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `daily_food_intake_dinner_qty` (
  `dinner_qty` int DEFAULT NULL,
  `item_order` int NOT NULL,
  `daily_food_intake_id` bigint NOT NULL,
  PRIMARY KEY (`item_order`,`daily_food_intake_id`),
  KEY `FK30njpadwt2muhx6l3wjwn06v3` (`daily_food_intake_id`),
  CONSTRAINT `FK30njpadwt2muhx6l3wjwn06v3` FOREIGN KEY (`daily_food_intake_id`) REFERENCES `daily_food_intake` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `daily_food_intake_lunch_foods` (
  `item_order` int NOT NULL,
  `daily_food_intake_id` bigint NOT NULL,
  `lunch_foods` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`item_order`,`daily_food_intake_id`),
  KEY `FK9vnbvxe9pfg9a3506mtyyqknh` (`daily_food_intake_id`),
  CONSTRAINT `FK9vnbvxe9pfg9a3506mtyyqknh` FOREIGN KEY (`daily_food_intake_id`) REFERENCES `daily_food_intake` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `daily_food_intake_lunch_qty` (
  `item_order` int NOT NULL,
  `lunch_qty` int DEFAULT NULL,
  `daily_food_intake_id` bigint NOT NULL,
  PRIMARY KEY (`item_order`,`daily_food_intake_id`),
  KEY `FKmh1793256cjxscg7l1un1c8ag` (`daily_food_intake_id`),
  CONSTRAINT `FKmh1793256cjxscg7l1un1c8ag` FOREIGN KEY (`daily_food_intake_id`) REFERENCES `daily_food_intake` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `daily_food_intake_snacks_foods` (
  `item_order` int NOT NULL,
  `daily_food_intake_id` bigint NOT NULL,
  `snacks_foods` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`item_order`,`daily_food_intake_id`),
  KEY `FK5gadxn496q69r18o24n0hvahq` (`daily_food_intake_id`),
  CONSTRAINT `FK5gadxn496q69r18o24n0hvahq` FOREIGN KEY (`daily_food_intake_id`) REFERENCES `daily_food_intake` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `daily_food_intake_snacks_qty` (
  `item_order` int NOT NULL,
  `snacks_qty` int DEFAULT NULL,
  `daily_food_intake_id` bigint NOT NULL,
  PRIMARY KEY (`item_order`,`daily_food_intake_id`),
  KEY `FKdvxo32g5ho88omhi7f4j1ri6e` (`daily_food_intake_id`),
  CONSTRAINT `FKdvxo32g5ho88omhi7f4j1ri6e` FOREIGN KEY (`daily_food_intake_id`) REFERENCES `daily_food_intake` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `daily_progress` (
  `calories_burned` int NOT NULL,
  `date` date DEFAULT NULL,
  `out_of_calories_burned` int NOT NULL,
  `out_of_workout_time` int NOT NULL,
  `spend_workout_time` int NOT NULL,
  `steps_taken` int NOT NULL,
  `target_steps` int NOT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK47h4cqcx0uxcdw1eekt827ix6` (`user_id`),
  CONSTRAINT `FK47h4cqcx0uxcdw1eekt827ix6` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `goal_setting` (
  `end_date` date DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `target_value` int NOT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint DEFAULT NULL,
  `frequency` varchar(255) DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKcw3b4sl4m2glqntrmkfo013lr` (`user_id`),
  CONSTRAINT `FKcw3b4sl4m2glqntrmkfo013lr` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `login_sessions` (
  `expires_at` bigint NOT NULL,
  `id` varchar(36) NOT NULL,
  `email` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `mood_entry` (
  `entry_date` date DEFAULT NULL,
  `mood_rating` int NOT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `notes` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK1b4rvyw5xtndxwry8y63cimly` (`user_id`),
  CONSTRAINT `FK1b4rvyw5xtndxwry8y63cimly` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `sleep_records` (
  `quality_rating` int NOT NULL,
  `sleep_date` date DEFAULT NULL,
  `sleep_end_time` time(6) DEFAULT NULL,
  `sleep_hours` double NOT NULL,
  `sleep_start_time` time(6) DEFAULT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `notes` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKivixi92tbtglkfraujc7gghgx` (`user_id`),
  CONSTRAINT `FKivixi92tbtglkfraujc7gghgx` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `water_intake` (
  `amount_in_liters` double NOT NULL,
  `intake_date` date DEFAULT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKi5a7dmp0vrbmycc9sj91dxjs2` (`user_id`),
  CONSTRAINT `FKi5a7dmp0vrbmycc9sj91dxjs2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE UNIQUE INDEX day_per_user ON daily_progress(user_id, `date`);
CREATE INDEX session_expiry ON login_sessions(expires_at);
CREATE INDEX water_intake_history ON water_intake(user_id, intake_date);
CREATE INDEX daily_activity_history ON daily_activity(user_id, activity_date);
CREATE INDEX daily_food_intake_history ON daily_food_intake(user_id, intake_date);
CREATE INDEX mood_entry_history ON mood_entry(user_id, entry_date);
CREATE INDEX sleep_records_history ON sleep_records(user_id, sleep_date);
