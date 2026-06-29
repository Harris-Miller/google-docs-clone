ALTER TABLE "documents" ADD COLUMN "content" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "documents" DROP COLUMN "automerge_url";
