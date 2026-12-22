ALTER TABLE `recipe_progress` ADD `stage` text;
--> statement-breakpoint
UPDATE `recipe_progress` SET `stage` = CASE (SELECT `value` FROM `app_setting` WHERE `key` = 'weekStage') WHEN '"cooking"' THEN 'ready' WHEN '"shopping"' THEN 'shop' ELSE 'check' END WHERE `pickedAt` IS NOT NULL;
--> statement-breakpoint
INSERT OR REPLACE INTO `kitchen_answer` (`itemKey`, `answer`) SELECT `itemKey`, 'bought' FROM `shopping_tick` WHERE (SELECT `value` FROM `app_setting` WHERE `key` = 'weekStage') = '"cooking"';
--> statement-breakpoint
UPDATE `kitchen_answer` SET `answer` = 'bought' WHERE `answer` IN ('have', 'still') AND (SELECT `value` FROM `app_setting` WHERE `key` = 'weekStage') = '"cooking"';
--> statement-breakpoint
DELETE FROM `shopping_tick` WHERE (SELECT `value` FROM `app_setting` WHERE `key` = 'weekStage') = '"cooking"';
--> statement-breakpoint
DELETE FROM `app_setting` WHERE `key` = 'weekStage';
