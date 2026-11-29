ALTER TABLE `outreach_runs` ADD `businessDate` varchar(10);--> statement-breakpoint
ALTER TABLE `outreach_runs` ADD CONSTRAINT `outreach_runs_businessDate_unique` UNIQUE(`businessDate`);