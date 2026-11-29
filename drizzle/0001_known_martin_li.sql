CREATE TABLE `outreach_emails` (
	`id` int AUTO_INCREMENT NOT NULL,
	`prospectId` int NOT NULL,
	`segment` enum('nonprofits','insurance','hvac_trades') NOT NULL,
	`toEmail` varchar(320) NOT NULL,
	`subject` varchar(512) NOT NULL,
	`body` text NOT NULL,
	`sentAt` timestamp NOT NULL DEFAULT (now()),
	`gmailMessageId` varchar(256),
	CONSTRAINT `outreach_emails_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `outreach_prospects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(512) NOT NULL,
	`city` varchar(128) NOT NULL,
	`website` varchar(512),
	`email` varchar(320) NOT NULL,
	`phone` varchar(32),
	`notes` text,
	`segment` enum('nonprofits','insurance','hvac_trades') NOT NULL,
	`status` enum('pending','emailed','replied','unsubscribed','bounced') NOT NULL DEFAULT 'pending',
	`emailedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `outreach_prospects_id` PRIMARY KEY(`id`)
);
