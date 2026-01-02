CREATE TABLE "schedule_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"parent_id" integer,
	"row_type" varchar(20) NOT NULL,
	"activity_code" varchar(30),
	"name" varchar(500) NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"duration_days" integer,
	"start_date" date,
	"finish_date" date,
	"manhours" numeric(12, 2) DEFAULT '0' NOT NULL,
	"progress_pct" numeric(5, 2),
	"weight_pct" numeric(7, 2) DEFAULT '0' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
