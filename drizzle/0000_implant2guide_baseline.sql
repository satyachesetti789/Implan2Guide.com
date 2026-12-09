-- Additive baseline: works for a fresh database or the earlier Implant2Guide schema.
-- Back up the original database and private files before applying this migration.
CREATE TABLE IF NOT EXISTS "cases" (
	"id" serial PRIMARY KEY NOT NULL,
	"case_code" text NOT NULL,
	"dentist_id" integer NOT NULL,
	"dentist_name" text NOT NULL,
	"clinic" text DEFAULT '',
	"patient_ref" text NOT NULL,
	"patient_age" text DEFAULT '',
	"patient_gender" text DEFAULT '',
	"case_type" text NOT NULL,
	"arch" text DEFAULT 'Upper' NOT NULL,
	"implant_sites" text DEFAULT '',
	"implant_system" text DEFAULT '',
	"urgency" text DEFAULT 'Standard (3–5 Working Days)',
	"clinical_notes" text DEFAULT '',
	"prosthetic_plan" text DEFAULT '',
	"bone_notes" text DEFAULT '',
	"files" jsonb DEFAULT '[]'::jsonb,
	"deliverables" jsonb DEFAULT '[]'::jsonb,
	"status" text DEFAULT 'Submitted' NOT NULL,
	"lab_notes" text DEFAULT '',
	"planning_summary" text DEFAULT '',
	"turnaround" text DEFAULT '',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "cases_case_code_unique" UNIQUE("case_code")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"case_id" integer NOT NULL,
	"sender_id" integer NOT NULL,
	"sender_name" text NOT NULL,
	"sender_role" text NOT NULL,
	"body" text NOT NULL,
	"attachment_id" integer,
	"attachment_name" text DEFAULT '',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "portal_sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "site_settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" text NOT NULL,
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "uploaded_files" (
	"id" serial PRIMARY KEY NOT NULL,
	"case_id" integer,
	"uploader_id" integer,
	"file_name" text NOT NULL,
	"mime_type" text DEFAULT 'application/octet-stream' NOT NULL,
	"size_bytes" integer DEFAULT 0 NOT NULL,
	"size_label" text DEFAULT '0 KB' NOT NULL,
	"slot" text DEFAULT 'CBCT (DICOM)' NOT NULL,
	"uploaded_by_role" text DEFAULT 'dentist' NOT NULL,
	"uploaded_by_name" text DEFAULT '',
	"disk_path" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password" text NOT NULL,
	"role" text DEFAULT 'dentist' NOT NULL,
	"clinic" text DEFAULT '',
	"phone" text DEFAULT '',
	"specialty" text DEFAULT 'General Dental Practitioner',
	"registration_no" text DEFAULT '',
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "specialty" text DEFAULT 'General Dental Practitioner';
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "registration_no" text DEFAULT '';
--> statement-breakpoint
ALTER TABLE "cases" ADD COLUMN IF NOT EXISTS "deliverables" jsonb DEFAULT '[]'::jsonb;
--> statement-breakpoint
ALTER TABLE "messages" ADD COLUMN IF NOT EXISTS "attachment_id" integer;
--> statement-breakpoint
ALTER TABLE "messages" ADD COLUMN IF NOT EXISTS "attachment_name" text DEFAULT '';
--> statement-breakpoint
ALTER TABLE "uploaded_files" ADD COLUMN IF NOT EXISTS "uploader_id" integer;
--> statement-breakpoint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'portal_sessions'::regclass AND conname = 'portal_sessions_user_id_users_id_fk'
  ) THEN
    ALTER TABLE "portal_sessions" ADD CONSTRAINT "portal_sessions_user_id_users_id_fk"
    FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;
  END IF;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "portal_sessions_expiry_idx" ON "portal_sessions" USING btree ("expires_at");
