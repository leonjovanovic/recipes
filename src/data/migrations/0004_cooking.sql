CREATE TABLE `cook_step` (
	`recipeId` text NOT NULL,
	`stepIndex` integer NOT NULL,
	`startedAt` integer,
	`pausedAt` integer,
	`doneAt` integer,
	PRIMARY KEY(`recipeId`, `stepIndex`)
);
--> statement-breakpoint
CREATE TABLE `cook_tick` (
	`key` text PRIMARY KEY NOT NULL
);
