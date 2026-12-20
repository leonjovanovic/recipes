CREATE TABLE `app_setting` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `content_file` (
	`path` text PRIMARY KEY NOT NULL,
	`sha` text NOT NULL,
	`kind` text NOT NULL,
	`data` text NOT NULL,
	`syncedAt` text NOT NULL
);
