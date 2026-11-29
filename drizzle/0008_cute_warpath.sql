CREATE TABLE `daily_insight_publications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`businessDate` varchar(10) NOT NULL,
	`status` enum('generating','published','failed') NOT NULL DEFAULT 'generating',
	`articleSlug` varchar(255),
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `daily_insight_publications_id` PRIMARY KEY(`id`),
	CONSTRAINT `daily_insight_publications_businessDate_unique` UNIQUE(`businessDate`)
);
