CREATE TABLE "planes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" varchar(100) NOT NULL,
	"precio_mensual" integer NOT NULL,
	"limite_mensajes_mes" integer NOT NULL,
	"limite_conversaciones_activas" integer NOT NULL,
	"features" jsonb DEFAULT '{}'::jsonb
);
--> statement-breakpoint
CREATE TABLE "empresas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"clerk_user_id" varchar(255) NOT NULL,
	"nombre" varchar(255) NOT NULL,
	"plan_id" uuid NOT NULL,
	"whatsapp_numero" varchar(50),
	"activo" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "empresas_clerk_user_id_unique" UNIQUE("clerk_user_id")
);
--> statement-breakpoint
CREATE TABLE "clientes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"empresa_id" uuid NOT NULL,
	"nombre" varchar(255) NOT NULL,
	"telefono" varchar(50) NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb,
	CONSTRAINT "unique_empresa_telefono" UNIQUE("empresa_id","telefono")
);
--> statement-breakpoint
CREATE TABLE "configuracion_bot" (
	"empresa_id" uuid PRIMARY KEY NOT NULL,
	"prompt_sistema" text NOT NULL,
	"documento_conocimiento" text NOT NULL,
	"activo" boolean DEFAULT false NOT NULL,
	"max_tokens" integer DEFAULT 500 NOT NULL,
	"temperatura" real DEFAULT 0.7 NOT NULL,
	CONSTRAINT "documento_conocimiento_check" CHECK (char_length("configuracion_bot"."documento_conocimiento") <= 8000)
);
--> statement-breakpoint
CREATE TABLE "sesiones_whatsapp" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"empresa_id" uuid NOT NULL,
	"session_data" jsonb,
	"status" varchar DEFAULT 'disconnected' NOT NULL,
	"last_connected_at" timestamp with time zone,
	CONSTRAINT "sesiones_whatsapp_empresa_id_unique" UNIQUE("empresa_id")
);
--> statement-breakpoint
CREATE TABLE "uso_mensual" (
	"empresa_id" uuid NOT NULL,
	"mes" date NOT NULL,
	"mensajes_enviados" integer DEFAULT 0 NOT NULL,
	"mensajes_recibidos" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "unique_empresa_mes" UNIQUE("empresa_id","mes")
);
--> statement-breakpoint
CREATE TABLE "conversaciones" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"empresa_id" uuid NOT NULL,
	"cliente_id" uuid NOT NULL,
	"estado" varchar DEFAULT 'activa' NOT NULL,
	"fecha_inicio" timestamp with time zone DEFAULT now() NOT NULL,
	"fecha_ultimo_mensaje" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "mensajes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conversacion_id" uuid NOT NULL,
	"emisor" varchar NOT NULL,
	"contenido" text NOT NULL,
	"timestamp" timestamp with time zone DEFAULT now() NOT NULL,
	"metadata" jsonb
);
--> statement-breakpoint
CREATE TABLE "recursos_conocimiento" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"empresa_id" uuid NOT NULL,
	"tipo" text NOT NULL,
	"contenido" text NOT NULL,
	"metadata" text,
	"embedding" vector(1536),
	"actualizado_en" timestamp DEFAULT now() NOT NULL,
	"creado_en" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "clientes" ADD CONSTRAINT "clientes_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sesiones_whatsapp" ADD CONSTRAINT "sesiones_whatsapp_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "uso_mensual" ADD CONSTRAINT "uso_mensual_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "conversaciones" ADD CONSTRAINT "conversaciones_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "conversaciones" ADD CONSTRAINT "conversaciones_cliente_id_clientes_id_fk" FOREIGN KEY ("cliente_id") REFERENCES "public"."clientes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mensajes" ADD CONSTRAINT "mensajes_conversacion_id_conversaciones_id_fk" FOREIGN KEY ("conversacion_id") REFERENCES "public"."conversaciones"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recursos_conocimiento" ADD CONSTRAINT "recursos_conocimiento_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;