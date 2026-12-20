CREATE TABLE `recipe_progress` (
	`recipeId` text PRIMARY KEY NOT NULL,
	`verdict` text NOT NULL,
	`pickedAt` text
);
