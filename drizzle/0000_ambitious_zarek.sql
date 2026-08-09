CREATE TYPE "public"."stato_ordine" AS ENUM('pending', 'paid', 'in_production', 'shipped', 'refunded', 'cancelled');--> statement-breakpoint
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"stripe_session_id" text NOT NULL,
	"stripe_payment_intent" text,
	"email" text NOT NULL,
	"nome" text NOT NULL,
	"telefono" text,
	"partita_iva" text,
	"indirizzo" jsonb NOT NULL,
	"items" jsonb NOT NULL,
	"totale_centesimi" integer NOT NULL,
	"stato" "stato_ordine" DEFAULT 'pending' NOT NULL,
	"data_consegna_dichiarata" timestamp with time zone NOT NULL,
	"tracking_code" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_stripe_session_id_unique" UNIQUE("stripe_session_id")
);
--> statement-breakpoint
CREATE TABLE "preorder_counters" (
	"product_slug" text PRIMARY KEY NOT NULL,
	"target" integer NOT NULL,
	"current" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "waitlist" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"product_slug" text NOT NULL,
	"taglia" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "webhook_events" (
	"stripe_event_id" text PRIMARY KEY NOT NULL,
	"type" text NOT NULL,
	"processed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "orders_stato_creato" ON "orders" USING btree ("stato","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "waitlist_email_prodotto" ON "waitlist" USING btree ("email","product_slug");