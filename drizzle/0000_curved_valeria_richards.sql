CREATE TABLE `student_results` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`university_number` text NOT NULL,
	`full_name` text NOT NULL,
	`mark` real NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "student_results_mark_range" CHECK(mark >= 0 AND mark <= 100)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `student_results_university_number_unique` ON `student_results` (`university_number`);
--> statement-breakpoint
INSERT INTO `student_results` (`university_number`, `full_name`, `mark`) VALUES
	('2026001', 'سارة أحمد خليل', 89.5),
	('2026002', 'محمد سامر أبو عودة', 73),
	('2026003', 'ليان محمود النجار', 54);
