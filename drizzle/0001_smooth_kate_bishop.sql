ALTER TABLE "briefings" ADD COLUMN "token" varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE "briefings" ADD COLUMN "status" varchar(50) DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE "briefings" ADD COLUMN "submitted_at" timestamp;--> statement-breakpoint
ALTER TABLE "briefings" ADD COLUMN "created_at" timestamp DEFAULT now();--> statement-breakpoint
ALTER TABLE "briefings" ADD COLUMN "updated_at" timestamp DEFAULT now();--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "briefing_token" varchar(255);--> statement-breakpoint
ALTER TABLE "briefings" ADD CONSTRAINT "briefings_token_unique" UNIQUE("token");--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_briefing_token_unique" UNIQUE("briefing_token");