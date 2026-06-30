ALTER TABLE "document_versions" ALTER COLUMN "content" SET DATA TYPE jsonb USING "content"::jsonb;--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "content" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "content" SET DATA TYPE jsonb USING "content"::jsonb;--> statement-breakpoint
ALTER TABLE "documents" ALTER COLUMN "content" SET DEFAULT '{"type":"doc","content":[]}'::jsonb;
