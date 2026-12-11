CREATE TABLE `cleaning_progress` (
	`user_id` integer PRIMARY KEY NOT NULL,
	`selected_room_ids` text DEFAULT '[]' NOT NULL,
	`completed_task_ids` text DEFAULT '[]' NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
