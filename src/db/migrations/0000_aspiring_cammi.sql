CREATE TYPE "public"."jenis_penerima_enum" AS ENUM('sekolah', 'posyandu', 'paud');--> statement-breakpoint
CREATE TYPE "public"."kategori_laporan_enum" AS ENUM('benda_asing', 'basi_berbau', 'rasa_tidak_normal', 'mentah_kurang_matang', 'kontaminasi', 'kemasan_rusak_tumpah', 'gejala_kesehatan', 'lainnya');--> statement-breakpoint
CREATE TYPE "public"."keputusan_uji_enum" AS ENUM('diterima', 'ditolak', 'didistribusikan', 'tidak_didistribusikan');--> statement-breakpoint
CREATE TYPE "public"."peran_enum" AS ENUM('admin', 'dinkes', 'sppg', 'penerima', 'pimpinan');--> statement-breakpoint
CREATE TYPE "public"."platform_push_enum" AS ENUM('webpush', 'android_fcm');--> statement-breakpoint
CREATE TYPE "public"."prioritas_enum" AS ENUM('normal', 'tinggi');--> statement-breakpoint
CREATE TYPE "public"."status_batch_record_enum" AS ENUM('terverifikasi', 'menunggu_verifikasi_batch');--> statement-breakpoint
CREATE TYPE "public"."status_laporan_enum" AS ENUM('terkirim', 'diterima_sppg', 'ditindaklanjuti', 'selesai', 'dibatalkan');--> statement-breakpoint
CREATE TYPE "public"."tipe_notifikasi_enum" AS ENUM('laporan_baru', 'laporan_prioritas_tinggi', 'batch_perlu_perhatian', 'status_laporan_berubah', 'uji_ditolak');--> statement-breakpoint
CREATE TYPE "public"."tipe_uji_enum" AS ENUM('penerimaan', 'pra_distribusi');--> statement-breakpoint
CREATE TABLE "ambang_perhatian" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"jumlah_laporan_min" integer NOT NULL,
	"porsi_terdampak_min" integer NOT NULL,
	"aktif" boolean DEFAULT true NOT NULL,
	"diubah_oleh" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_ambang_laporan_min" CHECK ("ambang_perhatian"."jumlah_laporan_min" >= 1),
	CONSTRAINT "chk_ambang_porsi_min" CHECK ("ambang_perhatian"."porsi_terdampak_min" >= 1)
);
--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pengguna_id" uuid,
	"aksi" varchar(40) NOT NULL,
	"entitas" varchar(40) NOT NULL,
	"entitas_id" uuid NOT NULL,
	"nilai_sebelum" jsonb,
	"nilai_sesudah" jsonb,
	"ip_address" "inet",
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "batch" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sppg_id" uuid NOT NULL,
	"tanggal_masak" date NOT NULL,
	"kode_batch" varchar(30) NOT NULL,
	"menu_id" uuid,
	"jumlah_porsi" integer,
	"perlu_perhatian" boolean DEFAULT false NOT NULL,
	"perlu_perhatian_sejak" timestamp with time zone,
	"dibuat_oleh" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_batch_kode_format" CHECK ("batch"."kode_batch" ~ '^[A-Z0-9_-]{3,30}$'),
	CONSTRAINT "chk_batch_jumlah_porsi" CHECK ("batch"."jumlah_porsi" IS NULL OR "batch"."jumlah_porsi" >= 1)
);
--> statement-breakpoint
CREATE TABLE "laporan_foto" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"laporan_id" uuid NOT NULL,
	"object_key" text NOT NULL,
	"mime_type" varchar(32) NOT NULL,
	"ukuran_byte" integer NOT NULL,
	"exif_removed" boolean DEFAULT true NOT NULL,
	"waktu_upload" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "uq_laporan_foto_laporan" UNIQUE("laporan_id"),
	CONSTRAINT "chk_foto_mime" CHECK ("laporan_foto"."mime_type" IN ('image/jpeg', 'image/png', 'image/webp')),
	CONSTRAINT "chk_foto_ukuran" CHECK ("laporan_foto"."ukuran_byte" BETWEEN 1 AND 5242880),
	CONSTRAINT "chk_foto_exif" CHECK ("laporan_foto"."exif_removed" = TRUE)
);
--> statement-breakpoint
CREATE TABLE "laporan_masalah" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"sppg_id" uuid NOT NULL,
	"penerima_id" uuid NOT NULL,
	"batch_id" uuid,
	"kode_batch_manual" varchar(30),
	"status_batch" "status_batch_record_enum" NOT NULL,
	"komponen" text[] NOT NULL,
	"kategori" "kategori_laporan_enum" NOT NULL,
	"jumlah_porsi_terdampak" integer NOT NULL,
	"waktu_kejadian" timestamp with time zone NOT NULL,
	"deskripsi" text,
	"prioritas" "prioritas_enum" DEFAULT 'normal' NOT NULL,
	"status" "status_laporan_enum" DEFAULT 'terkirim' NOT NULL,
	"tanggapan_terakhir" text,
	"versi_revisi" integer DEFAULT 1 NOT NULL,
	"dibuat_oleh" uuid NOT NULL,
	"waktu_sinkron" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "uq_laporan_client_id" UNIQUE("client_id"),
	CONSTRAINT "chk_laporan_komponen" CHECK (cardinality("laporan_masalah"."komponen") >= 1),
	CONSTRAINT "chk_laporan_porsi" CHECK ("laporan_masalah"."jumlah_porsi_terdampak" BETWEEN 1 AND 10000),
	CONSTRAINT "chk_laporan_deskripsi_len" CHECK ("laporan_masalah"."deskripsi" IS NULL OR LENGTH("laporan_masalah"."deskripsi") <= 1000),
	CONSTRAINT "chk_laporan_versi_revisi" CHECK ("laporan_masalah"."versi_revisi" >= 1),
	CONSTRAINT "chk_laporan_lainnya_desc" CHECK ("laporan_masalah"."kategori" <> 'lainnya' OR ("laporan_masalah"."deskripsi" IS NOT NULL AND LENGTH(TRIM("laporan_masalah"."deskripsi")) > 0)),
	CONSTRAINT "chk_laporan_batch_ref" CHECK (("laporan_masalah"."status_batch" = 'terverifikasi' AND "laporan_masalah"."batch_id" IS NOT NULL) OR ("laporan_masalah"."status_batch" = 'menunggu_verifikasi_batch' AND "laporan_masalah"."batch_id" IS NULL AND "laporan_masalah"."kode_batch_manual" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "laporan_status_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"laporan_id" uuid NOT NULL,
	"status_lama" "status_laporan_enum",
	"status_baru" "status_laporan_enum" NOT NULL,
	"tanggapan" text,
	"alasan_batal" text,
	"diubah_oleh" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_status_log_selesai" CHECK ("laporan_status_log"."status_baru" <> 'selesai' OR ("laporan_status_log"."tanggapan" IS NOT NULL AND LENGTH(TRIM("laporan_status_log"."tanggapan")) > 0)),
	CONSTRAINT "chk_status_log_batal" CHECK ("laporan_status_log"."status_baru" <> 'dibatalkan' OR ("laporan_status_log"."alasan_batal" IS NOT NULL AND LENGTH(TRIM("laporan_status_log"."alasan_batal")) > 0))
);
--> statement-breakpoint
CREATE TABLE "menu" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sppg_id" uuid NOT NULL,
	"tanggal" date NOT NULL,
	"alergen" text[] DEFAULT '{}'::text[] NOT NULL,
	"catatan_alergi" text,
	"versi_revisi" integer DEFAULT 1 NOT NULL,
	"dibuat_oleh" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "uq_menu_sppg_tanggal" UNIQUE("sppg_id","tanggal"),
	CONSTRAINT "chk_menu_versi_revisi" CHECK ("menu"."versi_revisi" >= 1)
);
--> statement-breakpoint
CREATE TABLE "menu_item" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"menu_id" uuid NOT NULL,
	"komponen" varchar(50) NOT NULL,
	"nama" varchar(150) NOT NULL,
	"deskripsi" text,
	"urutan" smallint DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifikasi" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pengguna_id" uuid NOT NULL,
	"tipe" "tipe_notifikasi_enum" NOT NULL,
	"judul" varchar(200) NOT NULL,
	"isi" text NOT NULL,
	"ref_jenis" varchar(32) NOT NULL,
	"ref_id" uuid NOT NULL,
	"prioritas" "prioritas_enum" DEFAULT 'normal' NOT NULL,
	"dibaca" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "penerima_manfaat" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kode" varchar(20) NOT NULL,
	"sppg_id" uuid NOT NULL,
	"nama" varchar(150) NOT NULL,
	"jenis" "jenis_penerima_enum" NOT NULL,
	"alamat" text NOT NULL,
	"wilayah" varchar(100) NOT NULL,
	"jumlah_penerima" integer DEFAULT 0 NOT NULL,
	"status_aktif" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_penerima_jumlah" CHECK ("penerima_manfaat"."jumlah_penerima" >= 0)
);
--> statement-breakpoint
CREATE TABLE "pengguna" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" varchar(64) NOT NULL,
	"password_hash" text NOT NULL,
	"nama" varchar(150) NOT NULL,
	"peran" "peran_enum" NOT NULL,
	"sppg_id" uuid,
	"penerima_id" uuid,
	"status_aktif" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_pengguna_institusi" CHECK (("pengguna"."peran" = 'sppg' AND "pengguna"."sppg_id" IS NOT NULL AND "pengguna"."penerima_id" IS NULL) OR ("pengguna"."peran" = 'penerima' AND "pengguna"."penerima_id" IS NOT NULL AND "pengguna"."sppg_id" IS NULL) OR ("pengguna"."peran" IN ('admin', 'dinkes', 'pimpinan') AND "pengguna"."sppg_id" IS NULL AND "pengguna"."penerima_id" IS NULL))
);
--> statement-breakpoint
CREATE TABLE "perangkat_push_token" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pengguna_id" uuid NOT NULL,
	"device_id" varchar(128) NOT NULL,
	"platform" "platform_push_enum" NOT NULL,
	"token_payload" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "uq_push_token_user_device" UNIQUE("pengguna_id","device_id")
);
--> statement-breakpoint
CREATE TABLE "rekap_harian" (
	"tanggal" date NOT NULL,
	"sppg_id" uuid NOT NULL,
	"uji_diterima" integer DEFAULT 0 NOT NULL,
	"uji_ditolak" integer DEFAULT 0 NOT NULL,
	"pra_didistribusikan" integer DEFAULT 0 NOT NULL,
	"pra_tidak_didistribusikan" integer DEFAULT 0 NOT NULL,
	"laporan_total" integer DEFAULT 0 NOT NULL,
	"laporan_prioritas_tinggi" integer DEFAULT 0 NOT NULL,
	"porsi_terdampak" integer DEFAULT 0 NOT NULL,
	"terakhir_sinkron" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pk_rekap_harian" PRIMARY KEY("tanggal","sppg_id")
);
--> statement-breakpoint
CREATE TABLE "sesi_perangkat" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pengguna_id" uuid NOT NULL,
	"device_id" varchar(128) NOT NULL,
	"refresh_token_hash" char(64) NOT NULL,
	"kedaluwarsa_pada" timestamp with time zone NOT NULL,
	"dicabut_pada" timestamp with time zone,
	"terakhir_dipakai" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sppg" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kode" varchar(20) NOT NULL,
	"nama" varchar(150) NOT NULL,
	"kepala_sppg" varchar(150) NOT NULL,
	"alamat" text NOT NULL,
	"wilayah" varchar(100) NOT NULL,
	"status_aktif" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "uji_detail" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"uji_id" uuid NOT NULL,
	"komponen" varchar(50) NOT NULL,
	"indikator" varchar(50) NOT NULL,
	"nilai" varchar(64) NOT NULL,
	CONSTRAINT "uq_uji_detail_key" UNIQUE("uji_id","komponen","indikator")
);
--> statement-breakpoint
CREATE TABLE "uji_organoleptik" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"tipe" "tipe_uji_enum" NOT NULL,
	"sppg_id" uuid NOT NULL,
	"penerima_id" uuid,
	"batch_id" uuid,
	"kode_batch_manual" varchar(30),
	"status_batch" "status_batch_record_enum" NOT NULL,
	"versi_form" integer NOT NULL,
	"waktu_terima" timestamp with time zone,
	"jam_pemorsian" timestamp with time zone,
	"waktu_uji" timestamp with time zone NOT NULL,
	"nama_penguji" varchar(150) NOT NULL,
	"kepala_sppg_snapshot" varchar(150),
	"suhu_celsius" numeric(4, 1),
	"keputusan" "keputusan_uji_enum" NOT NULL,
	"alasan" text,
	"catatan" text,
	"versi_revisi" integer DEFAULT 1 NOT NULL,
	"dibuat_oleh" uuid NOT NULL,
	"waktu_sinkron" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "uq_uji_client_id" UNIQUE("client_id"),
	CONSTRAINT "chk_uji_suhu" CHECK ("uji_organoleptik"."suhu_celsius" IS NULL OR "uji_organoleptik"."suhu_celsius" BETWEEN -10 AND 100),
	CONSTRAINT "chk_uji_tipe_field" CHECK (("uji_organoleptik"."tipe" = 'penerimaan' AND "uji_organoleptik"."penerima_id" IS NOT NULL AND "uji_organoleptik"."waktu_terima" IS NOT NULL AND "uji_organoleptik"."keputusan" IN ('diterima', 'ditolak') AND ("uji_organoleptik"."keputusan" <> 'ditolak' OR ("uji_organoleptik"."alasan" IS NOT NULL AND LENGTH(TRIM("uji_organoleptik"."alasan")) > 0))) OR ("uji_organoleptik"."tipe" = 'pra_distribusi' AND "uji_organoleptik"."penerima_id" IS NULL AND "uji_organoleptik"."jam_pemorsian" IS NOT NULL AND "uji_organoleptik"."kepala_sppg_snapshot" IS NOT NULL AND "uji_organoleptik"."keputusan" IN ('didistribusikan', 'tidak_didistribusikan') AND ("uji_organoleptik"."keputusan" <> 'tidak_didistribusikan' OR ("uji_organoleptik"."alasan" IS NOT NULL AND LENGTH(TRIM("uji_organoleptik"."alasan")) > 0)))),
	CONSTRAINT "chk_uji_batch_ref" CHECK (("uji_organoleptik"."status_batch" = 'terverifikasi' AND "uji_organoleptik"."batch_id" IS NOT NULL) OR ("uji_organoleptik"."status_batch" = 'menunggu_verifikasi_batch' AND "uji_organoleptik"."batch_id" IS NULL AND "uji_organoleptik"."kode_batch_manual" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "versi_form" (
	"versi" integer PRIMARY KEY NOT NULL,
	"komponen" jsonb NOT NULL,
	"indikator" jsonb NOT NULL,
	"aktif" boolean DEFAULT false NOT NULL,
	"aktif_sejak" timestamp with time zone DEFAULT now() NOT NULL,
	"dibuat_oleh" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_versi_form_positif" CHECK ("versi_form"."versi" >= 1)
);
--> statement-breakpoint
ALTER TABLE "ambang_perhatian" ADD CONSTRAINT "ambang_perhatian_diubah_oleh_pengguna_id_fk" FOREIGN KEY ("diubah_oleh") REFERENCES "public"."pengguna"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_pengguna_id_pengguna_id_fk" FOREIGN KEY ("pengguna_id") REFERENCES "public"."pengguna"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "batch" ADD CONSTRAINT "batch_sppg_id_sppg_id_fk" FOREIGN KEY ("sppg_id") REFERENCES "public"."sppg"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "batch" ADD CONSTRAINT "batch_menu_id_menu_id_fk" FOREIGN KEY ("menu_id") REFERENCES "public"."menu"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "batch" ADD CONSTRAINT "batch_dibuat_oleh_pengguna_id_fk" FOREIGN KEY ("dibuat_oleh") REFERENCES "public"."pengguna"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "laporan_foto" ADD CONSTRAINT "laporan_foto_laporan_id_laporan_masalah_id_fk" FOREIGN KEY ("laporan_id") REFERENCES "public"."laporan_masalah"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "laporan_masalah" ADD CONSTRAINT "laporan_masalah_sppg_id_sppg_id_fk" FOREIGN KEY ("sppg_id") REFERENCES "public"."sppg"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "laporan_masalah" ADD CONSTRAINT "laporan_masalah_penerima_id_penerima_manfaat_id_fk" FOREIGN KEY ("penerima_id") REFERENCES "public"."penerima_manfaat"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "laporan_masalah" ADD CONSTRAINT "laporan_masalah_batch_id_batch_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batch"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "laporan_masalah" ADD CONSTRAINT "laporan_masalah_dibuat_oleh_pengguna_id_fk" FOREIGN KEY ("dibuat_oleh") REFERENCES "public"."pengguna"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "laporan_status_log" ADD CONSTRAINT "laporan_status_log_laporan_id_laporan_masalah_id_fk" FOREIGN KEY ("laporan_id") REFERENCES "public"."laporan_masalah"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "laporan_status_log" ADD CONSTRAINT "laporan_status_log_diubah_oleh_pengguna_id_fk" FOREIGN KEY ("diubah_oleh") REFERENCES "public"."pengguna"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "menu" ADD CONSTRAINT "menu_sppg_id_sppg_id_fk" FOREIGN KEY ("sppg_id") REFERENCES "public"."sppg"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "menu" ADD CONSTRAINT "menu_dibuat_oleh_pengguna_id_fk" FOREIGN KEY ("dibuat_oleh") REFERENCES "public"."pengguna"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "menu_item" ADD CONSTRAINT "menu_item_menu_id_menu_id_fk" FOREIGN KEY ("menu_id") REFERENCES "public"."menu"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifikasi" ADD CONSTRAINT "notifikasi_pengguna_id_pengguna_id_fk" FOREIGN KEY ("pengguna_id") REFERENCES "public"."pengguna"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "penerima_manfaat" ADD CONSTRAINT "penerima_manfaat_sppg_id_sppg_id_fk" FOREIGN KEY ("sppg_id") REFERENCES "public"."sppg"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pengguna" ADD CONSTRAINT "pengguna_sppg_id_sppg_id_fk" FOREIGN KEY ("sppg_id") REFERENCES "public"."sppg"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pengguna" ADD CONSTRAINT "pengguna_penerima_id_penerima_manfaat_id_fk" FOREIGN KEY ("penerima_id") REFERENCES "public"."penerima_manfaat"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "perangkat_push_token" ADD CONSTRAINT "perangkat_push_token_pengguna_id_pengguna_id_fk" FOREIGN KEY ("pengguna_id") REFERENCES "public"."pengguna"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rekap_harian" ADD CONSTRAINT "rekap_harian_sppg_id_sppg_id_fk" FOREIGN KEY ("sppg_id") REFERENCES "public"."sppg"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sesi_perangkat" ADD CONSTRAINT "sesi_perangkat_pengguna_id_pengguna_id_fk" FOREIGN KEY ("pengguna_id") REFERENCES "public"."pengguna"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "uji_detail" ADD CONSTRAINT "uji_detail_uji_id_uji_organoleptik_id_fk" FOREIGN KEY ("uji_id") REFERENCES "public"."uji_organoleptik"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "uji_organoleptik" ADD CONSTRAINT "uji_organoleptik_sppg_id_sppg_id_fk" FOREIGN KEY ("sppg_id") REFERENCES "public"."sppg"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "uji_organoleptik" ADD CONSTRAINT "uji_organoleptik_penerima_id_penerima_manfaat_id_fk" FOREIGN KEY ("penerima_id") REFERENCES "public"."penerima_manfaat"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "uji_organoleptik" ADD CONSTRAINT "uji_organoleptik_batch_id_batch_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batch"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "uji_organoleptik" ADD CONSTRAINT "uji_organoleptik_versi_form_versi_form_versi_fk" FOREIGN KEY ("versi_form") REFERENCES "public"."versi_form"("versi") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "uji_organoleptik" ADD CONSTRAINT "uji_organoleptik_dibuat_oleh_pengguna_id_fk" FOREIGN KEY ("dibuat_oleh") REFERENCES "public"."pengguna"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "versi_form" ADD CONSTRAINT "versi_form_dibuat_oleh_pengguna_id_fk" FOREIGN KEY ("dibuat_oleh") REFERENCES "public"."pengguna"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_ambang_aktif" ON "ambang_perhatian" USING btree ("aktif") WHERE "ambang_perhatian"."aktif" = TRUE;--> statement-breakpoint
CREATE INDEX "idx_audit_entitas" ON "audit_log" USING btree ("entitas","entitas_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_audit_pengguna" ON "audit_log" USING btree ("pengguna_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_audit_waktu" ON "audit_log" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_batch_sppg_tgl_kode" ON "batch" USING btree ("sppg_id","tanggal_masak",UPPER(TRIM("kode_batch")));--> statement-breakpoint
CREATE INDEX "idx_batch_perhatian" ON "batch" USING btree ("sppg_id","tanggal_masak") WHERE "batch"."perlu_perhatian" = TRUE;--> statement-breakpoint
CREATE INDEX "idx_batch_updated_at" ON "batch" USING btree ("updated_at","id");--> statement-breakpoint
CREATE INDEX "idx_laporan_dashboard" ON "laporan_masalah" USING btree ("sppg_id","status","waktu_kejadian");--> statement-breakpoint
CREATE INDEX "idx_laporan_penerima" ON "laporan_masalah" USING btree ("penerima_id","waktu_kejadian");--> statement-breakpoint
CREATE INDEX "idx_laporan_prioritas_tinggi" ON "laporan_masalah" USING btree ("waktu_kejadian") WHERE "laporan_masalah"."prioritas" = 'tinggi' AND "laporan_masalah"."status" NOT IN ('selesai', 'dibatalkan');--> statement-breakpoint
CREATE INDEX "idx_laporan_batch" ON "laporan_masalah" USING btree ("batch_id") WHERE "laporan_masalah"."batch_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_laporan_rekonsiliasi" ON "laporan_masalah" USING btree ("sppg_id",UPPER(TRIM("kode_batch_manual"))) WHERE "laporan_masalah"."status_batch" = 'menunggu_verifikasi_batch';--> statement-breakpoint
CREATE INDEX "idx_status_log_pull" ON "laporan_status_log" USING btree ("created_at","id");--> statement-breakpoint
CREATE INDEX "idx_status_log_laporan" ON "laporan_status_log" USING btree ("laporan_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_menu_updated_at" ON "menu" USING btree ("updated_at","id");--> statement-breakpoint
CREATE INDEX "idx_menu_item_menu" ON "menu_item" USING btree ("menu_id");--> statement-breakpoint
CREATE INDEX "idx_notifikasi_user_unread" ON "notifikasi" USING btree ("pengguna_id","created_at") WHERE "notifikasi"."dibaca" = FALSE;--> statement-breakpoint
CREATE INDEX "idx_notifikasi_user_all" ON "notifikasi" USING btree ("pengguna_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_penerima_kode" ON "penerima_manfaat" USING btree (UPPER(TRIM("kode")));--> statement-breakpoint
CREATE INDEX "idx_penerima_sppg" ON "penerima_manfaat" USING btree ("sppg_id") WHERE "penerima_manfaat"."status_aktif" = TRUE;--> statement-breakpoint
CREATE INDEX "idx_penerima_wilayah" ON "penerima_manfaat" USING btree ("wilayah") WHERE "penerima_manfaat"."status_aktif" = TRUE;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_pengguna_username" ON "pengguna" USING btree (LOWER(TRIM("username")));--> statement-breakpoint
CREATE INDEX "idx_pengguna_sppg" ON "pengguna" USING btree ("sppg_id") WHERE "pengguna"."peran" = 'sppg' AND "pengguna"."status_aktif" = TRUE;--> statement-breakpoint
CREATE INDEX "idx_pengguna_penerima" ON "pengguna" USING btree ("penerima_id") WHERE "pengguna"."peran" = 'penerima' AND "pengguna"."status_aktif" = TRUE;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_sesi_refresh_hash" ON "sesi_perangkat" USING btree ("refresh_token_hash");--> statement-breakpoint
CREATE INDEX "idx_sesi_pengguna_device" ON "sesi_perangkat" USING btree ("pengguna_id","device_id") WHERE "sesi_perangkat"."dicabut_pada" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_sppg_kode" ON "sppg" USING btree (UPPER(TRIM("kode")));--> statement-breakpoint
CREATE INDEX "idx_sppg_wilayah" ON "sppg" USING btree ("wilayah") WHERE "sppg"."status_aktif" = TRUE;--> statement-breakpoint
CREATE INDEX "idx_uji_dashboard" ON "uji_organoleptik" USING btree ("sppg_id","tipe","keputusan","waktu_uji");--> statement-breakpoint
CREATE INDEX "idx_uji_penerima" ON "uji_organoleptik" USING btree ("penerima_id","waktu_uji") WHERE "uji_organoleptik"."penerima_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_uji_batch" ON "uji_organoleptik" USING btree ("batch_id") WHERE "uji_organoleptik"."batch_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_uji_rekonsiliasi" ON "uji_organoleptik" USING btree ("sppg_id",UPPER(TRIM("kode_batch_manual"))) WHERE "uji_organoleptik"."status_batch" = 'menunggu_verifikasi_batch';--> statement-breakpoint
CREATE UNIQUE INDEX "uq_versi_form_aktif" ON "versi_form" USING btree ("aktif") WHERE "versi_form"."aktif" = TRUE;