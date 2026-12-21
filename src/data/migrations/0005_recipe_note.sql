CREATE TABLE `recipe_note` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`recipeId` text NOT NULL,
	`kind` text NOT NULL,
	`text` text NOT NULL,
	`createdAt` text NOT NULL
);
