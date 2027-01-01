CREATE TABLE `best` (
	`player` text NOT NULL,
	`nickname` text NOT NULL,
	`game` integer NOT NULL,
	`score` integer NOT NULL,
	PRIMARY KEY(`player`, `game`)
);
--> statement-breakpoint
CREATE INDEX `byScore` ON `best` (`game`,`score`);--> statement-breakpoint
CREATE TABLE `tickets` (
	`player` text PRIMARY KEY NOT NULL,
	`ticket` text NOT NULL,
	`game` integer NOT NULL,
	`stage` integer NOT NULL,
	`issued` integer NOT NULL
);
