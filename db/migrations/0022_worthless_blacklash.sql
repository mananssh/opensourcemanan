CREATE TABLE "geetdle_progress" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"puzzle_number" integer NOT NULL,
	"solved" boolean DEFAULT false NOT NULL,
	"gave_up" boolean DEFAULT false NOT NULL,
	"guess_count" integer DEFAULT 0 NOT NULL,
	"completed_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "geetdle_progress_user_puzzle_idx" ON "geetdle_progress" USING btree ("user_id","puzzle_number");--> statement-breakpoint
CREATE INDEX "geetdle_progress_user_idx" ON "geetdle_progress" USING btree ("user_id");