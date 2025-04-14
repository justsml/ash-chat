CREATE TABLE IF NOT EXISTS "Providers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"userId" uuid NOT NULL,
	"name" text NOT NULL,
	"providerType" varchar NOT NULL,
	"encryptedApiKey" text NOT NULL,
	"config" json,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP TABLE "ai_providers";--> statement-breakpoint
DROP TABLE "Provider";--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "Providers" ADD CONSTRAINT "Providers_userId_User_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
