CREATE EXTENSION IF NOT EXISTS pgcrypto;--> statement-breakpoint

CREATE OR REPLACE FUNCTION reject_mutation()
RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'Operasi % pada tabel % dilarang (append-only/no-delete).', TG_OP, TG_TABLE_NAME
    USING ERRCODE = '55000';
END;
$$ LANGUAGE plpgsql;--> statement-breakpoint

DROP TRIGGER IF EXISTS trg_audit_log_immutable ON "audit_log";--> statement-breakpoint
CREATE TRIGGER trg_audit_log_immutable
  BEFORE UPDATE OR DELETE ON "audit_log"
  FOR EACH ROW EXECUTE FUNCTION reject_mutation();--> statement-breakpoint

DROP TRIGGER IF EXISTS trg_laporan_status_log_immutable ON "laporan_status_log";--> statement-breakpoint
CREATE TRIGGER trg_laporan_status_log_immutable
  BEFORE UPDATE OR DELETE ON "laporan_status_log"
  FOR EACH ROW EXECUTE FUNCTION reject_mutation();--> statement-breakpoint

DROP TRIGGER IF EXISTS trg_laporan_no_delete ON "laporan_masalah";--> statement-breakpoint
CREATE TRIGGER trg_laporan_no_delete
  BEFORE DELETE ON "laporan_masalah"
  FOR EACH ROW EXECUTE FUNCTION reject_mutation();--> statement-breakpoint

DROP TRIGGER IF EXISTS trg_uji_no_delete ON "uji_organoleptik";--> statement-breakpoint
CREATE TRIGGER trg_uji_no_delete
  BEFORE DELETE ON "uji_organoleptik"
  FOR EACH ROW EXECUTE FUNCTION reject_mutation();--> statement-breakpoint

DROP TRIGGER IF EXISTS trg_uji_detail_no_delete ON "uji_detail";--> statement-breakpoint
CREATE TRIGGER trg_uji_detail_no_delete
  BEFORE DELETE ON "uji_detail"
  FOR EACH ROW EXECUTE FUNCTION reject_mutation();--> statement-breakpoint

CREATE OR REPLACE FUNCTION touch_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;--> statement-breakpoint

DROP TRIGGER IF EXISTS trg_sppg_updated_at ON "sppg";--> statement-breakpoint
CREATE TRIGGER trg_sppg_updated_at
  BEFORE UPDATE ON "sppg"
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();--> statement-breakpoint

DROP TRIGGER IF EXISTS trg_penerima_manfaat_updated_at ON "penerima_manfaat";--> statement-breakpoint
CREATE TRIGGER trg_penerima_manfaat_updated_at
  BEFORE UPDATE ON "penerima_manfaat"
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();--> statement-breakpoint

DROP TRIGGER IF EXISTS trg_pengguna_updated_at ON "pengguna";--> statement-breakpoint
CREATE TRIGGER trg_pengguna_updated_at
  BEFORE UPDATE ON "pengguna"
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();--> statement-breakpoint

DROP TRIGGER IF EXISTS trg_menu_updated_at ON "menu";--> statement-breakpoint
CREATE TRIGGER trg_menu_updated_at
  BEFORE UPDATE ON "menu"
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();--> statement-breakpoint

DROP TRIGGER IF EXISTS trg_batch_updated_at ON "batch";--> statement-breakpoint
CREATE TRIGGER trg_batch_updated_at
  BEFORE UPDATE ON "batch"
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();--> statement-breakpoint

DROP TRIGGER IF EXISTS trg_uji_organoleptik_updated_at ON "uji_organoleptik";--> statement-breakpoint
CREATE TRIGGER trg_uji_organoleptik_updated_at
  BEFORE UPDATE ON "uji_organoleptik"
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();--> statement-breakpoint

DROP TRIGGER IF EXISTS trg_laporan_masalah_updated_at ON "laporan_masalah";--> statement-breakpoint
CREATE TRIGGER trg_laporan_masalah_updated_at
  BEFORE UPDATE ON "laporan_masalah"
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
