CREATE TABLE `insights_digest_deliveries` (
	`weekEnd` varchar(10) NOT NULL,
	`status` enum('sending','sent','failed') NOT NULL,
	`schedule_cron_task_uid` varchar(65) NOT NULL,
	`errorMessage` text,
	`sentAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `insights_digest_deliveries_weekEnd` PRIMARY KEY(`weekEnd`)
);
--> statement-breakpoint
CREATE TABLE `insights_digest_settings` (
	`id` int NOT NULL,
	`schedule_cron_task_uid` varchar(65),
	`enabled` int NOT NULL DEFAULT 1,
	CONSTRAINT `insights_digest_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `insights_digest_settings_schedule_cron_task_uid_unique` UNIQUE(`schedule_cron_task_uid`)
);
