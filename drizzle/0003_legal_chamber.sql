CREATE TABLE `contact_inquiries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`requestType` varchar(64) NOT NULL,
	`name` varchar(256) NOT NULL,
	`organization` varchar(512),
	`organizationType` varchar(128),
	`email` varchar(320) NOT NULL,
	`phone` varchar(32),
	`website` varchar(512),
	`procurementReference` varchar(256),
	`workstream` varchar(256),
	`timing` varchar(128),
	`message` text NOT NULL,
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `contact_inquiries_id` PRIMARY KEY(`id`)
);
