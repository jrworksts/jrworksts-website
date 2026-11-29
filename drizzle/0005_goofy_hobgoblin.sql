CREATE TABLE `outreach_runs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`status` enum('preparing','sending','completed','partial_failure','failed','stalled') NOT NULL DEFAULT 'preparing',
	`expectedCount` int NOT NULL DEFAULT 0,
	`sentCount` int NOT NULL DEFAULT 0,
	`failedCount` int NOT NULL DEFAULT 0,
	`unconfirmedCount` int NOT NULL DEFAULT 0,
	`alertSentAt` timestamp,
	`lastActivityAt` timestamp NOT NULL DEFAULT (now()),
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `outreach_runs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `outreach_prospects` MODIFY COLUMN `status` enum('pending','queued','emailed','failed','replied','unsubscribed','bounced') NOT NULL DEFAULT 'pending';--> statement-breakpoint
INSERT INTO `outreach_runs` (`status`, `expectedCount`, `sentCount`, `failedCount`, `unconfirmedCount`, `completedAt`, `lastActivityAt`, `createdAt`) SELECT 'completed', COUNT(*), COUNT(*), 0, 0, NOW(), NOW(), NOW() FROM `outreach_emails`;--> statement-breakpoint
ALTER TABLE `outreach_emails` ADD `runId` int NOT NULL DEFAULT 1;--> statement-breakpoint
ALTER TABLE `outreach_emails` ADD `deliveryStatus` enum('queued','sent','failed') DEFAULT 'queued' NOT NULL;--> statement-breakpoint
ALTER TABLE `outreach_emails` ADD `deliveredAt` timestamp;--> statement-breakpoint
ALTER TABLE `outreach_emails` ADD `failedAt` timestamp;--> statement-breakpoint
ALTER TABLE `outreach_emails` ADD `failureReason` text;--> statement-breakpoint
UPDATE `outreach_emails` SET `deliveryStatus` = 'sent', `deliveredAt` = `sentAt`;
