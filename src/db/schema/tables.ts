import { sql } from "drizzle-orm";
import {
  boolean,
  char,
  check,
  date,
  inet,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import {
  jenisPenerimaEnum,
  kategoriLaporanEnum,
  keputusanUjiEnum,
  peranEnum,
  platformPushEnum,
  prioritasEnum,
  statusBatchRecordEnum,
  statusLaporanEnum,
  tipeNotifikasiEnum,
  tipeUjiEnum,
} from "./enums";

export interface IndikatorDefinition {
  kunci: string;
  label: string;
  pilihan: string[];
}

export const sppg = pgTable(
  "sppg",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    kode: varchar("kode", { length: 20 }).notNull(),
    nama: varchar("nama", { length: 150 }).notNull(),
    kepalaSppg: varchar("kepala_sppg", { length: 150 }).notNull(),
    alamat: text("alamat").notNull(),
    wilayah: varchar("wilayah", { length: 100 }).notNull(),
    statusAktif: boolean("status_aktif").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("uq_sppg_kode").on(sql`UPPER(TRIM(${t.kode}))`),
    index("idx_sppg_wilayah")
      .on(t.wilayah)
      .where(sql`${t.statusAktif} = TRUE`),
  ],
);

export const penerimaManfaat = pgTable(
  "penerima_manfaat",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    kode: varchar("kode", { length: 20 }).notNull(),
    sppgId: uuid("sppg_id")
      .notNull()
      .references(() => sppg.id, { onDelete: "restrict" }),
    nama: varchar("nama", { length: 150 }).notNull(),
    jenis: jenisPenerimaEnum("jenis").notNull(),
    alamat: text("alamat").notNull(),
    wilayah: varchar("wilayah", { length: 100 }).notNull(),
    jumlahPenerima: integer("jumlah_penerima").notNull().default(0),
    statusAktif: boolean("status_aktif").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("uq_penerima_kode").on(sql`UPPER(TRIM(${t.kode}))`),
    index("idx_penerima_sppg")
      .on(t.sppgId)
      .where(sql`${t.statusAktif} = TRUE`),
    index("idx_penerima_wilayah")
      .on(t.wilayah)
      .where(sql`${t.statusAktif} = TRUE`),
    check("chk_penerima_jumlah", sql`${t.jumlahPenerima} >= 0`),
  ],
);

export const pengguna = pgTable(
  "pengguna",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    username: varchar("username", { length: 64 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    nama: varchar("nama", { length: 150 }).notNull(),
    peran: peranEnum("peran").notNull(),
    sppgId: uuid("sppg_id").references(() => sppg.id, { onDelete: "restrict" }),
    penerimaId: uuid("penerima_id").references(() => penerimaManfaat.id, {
      onDelete: "restrict",
    }),
    statusAktif: boolean("status_aktif").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("uq_pengguna_username").on(sql`LOWER(TRIM(${t.username}))`),
    index("idx_pengguna_sppg")
      .on(t.sppgId)
      .where(sql`${t.peran} = 'sppg' AND ${t.statusAktif} = TRUE`),
    index("idx_pengguna_penerima")
      .on(t.penerimaId)
      .where(sql`${t.peran} = 'penerima' AND ${t.statusAktif} = TRUE`),
    // Kunci integritas relasi peran-institusi di level DB, bukan hanya validasi aplikasi.
    check(
      "chk_pengguna_institusi",
      sql`(${t.peran} = 'sppg' AND ${t.sppgId} IS NOT NULL AND ${t.penerimaId} IS NULL) OR (${t.peran} = 'penerima' AND ${t.penerimaId} IS NOT NULL AND ${t.sppgId} IS NULL) OR (${t.peran} IN ('admin', 'dinkes', 'pimpinan') AND ${t.sppgId} IS NULL AND ${t.penerimaId} IS NULL)`,
    ),
  ],
);

// Dipisah dari push token karena refresh token wajib hashed & punya lifecycle revoke sendiri.
export const sesiPerangkat = pgTable(
  "sesi_perangkat",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    penggunaId: uuid("pengguna_id")
      .notNull()
      .references(() => pengguna.id, { onDelete: "cascade" }),
    deviceId: varchar("device_id", { length: 128 }).notNull(),
    refreshTokenHash: char("refresh_token_hash", { length: 64 }).notNull(),
    kedaluwarsaPada: timestamp("kedaluwarsa_pada", {
      withTimezone: true,
    }).notNull(),
    dicabutPada: timestamp("dicabut_pada", { withTimezone: true }),
    terakhirDipakai: timestamp("terakhir_dipakai", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("uq_sesi_refresh_hash").on(t.refreshTokenHash),
    index("idx_sesi_pengguna_device")
      .on(t.penggunaId, t.deviceId)
      .where(sql`${t.dicabutPada} IS NULL`),
  ],
);

export const perangkatPushToken = pgTable(
  "perangkat_push_token",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    penggunaId: uuid("pengguna_id")
      .notNull()
      .references(() => pengguna.id, { onDelete: "cascade" }),
    deviceId: varchar("device_id", { length: 128 }).notNull(),
    platform: platformPushEnum("platform").notNull(),
    tokenPayload: jsonb("token_payload").$type<Record<string, unknown>>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [unique("uq_push_token_user_device").on(t.penggunaId, t.deviceId)],
);

export const versiForm = pgTable(
  "versi_form",
  {
    versi: integer("versi").primaryKey(),
    komponen: jsonb("komponen").$type<string[]>().notNull(),
    indikator: jsonb("indikator").$type<IndikatorDefinition[]>().notNull(),
    aktif: boolean("aktif").notNull().default(false),
    aktifSejak: timestamp("aktif_sejak", { withTimezone: true })
      .notNull()
      .defaultNow(),
    dibuatOleh: uuid("dibuat_oleh").references(() => pengguna.id, {
      onDelete: "restrict",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    check("chk_versi_form_positif", sql`${t.versi} >= 1`),
    uniqueIndex("uq_versi_form_aktif")
      .on(t.aktif)
      .where(sql`${t.aktif} = TRUE`),
  ],
);

export const ambangPerhatian = pgTable(
  "ambang_perhatian",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    jumlahLaporanMin: integer("jumlah_laporan_min").notNull(),
    porsiTerdampakMin: integer("porsi_terdampak_min").notNull(),
    aktif: boolean("aktif").notNull().default(true),
    diubahOleh: uuid("diubah_oleh").references(() => pengguna.id, {
      onDelete: "restrict",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    check("chk_ambang_laporan_min", sql`${t.jumlahLaporanMin} >= 1`),
    check("chk_ambang_porsi_min", sql`${t.porsiTerdampakMin} >= 1`),
    uniqueIndex("uq_ambang_aktif")
      .on(t.aktif)
      .where(sql`${t.aktif} = TRUE`),
  ],
);

export const menu = pgTable(
  "menu",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sppgId: uuid("sppg_id")
      .notNull()
      .references(() => sppg.id, { onDelete: "restrict" }),
    tanggal: date("tanggal").notNull(),
    alergen: text("alergen")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    catatanAlergi: text("catatan_alergi"),
    versiRevisi: integer("versi_revisi").notNull().default(1),
    dibuatOleh: uuid("dibuat_oleh")
      .notNull()
      .references(() => pengguna.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    unique("uq_menu_sppg_tanggal").on(t.sppgId, t.tanggal),
    index("idx_menu_updated_at").on(t.updatedAt, t.id),
    check("chk_menu_versi_revisi", sql`${t.versiRevisi} >= 1`),
  ],
);

export const menuItem = pgTable(
  "menu_item",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    menuId: uuid("menu_id")
      .notNull()
      .references(() => menu.id, { onDelete: "cascade" }),
    komponen: varchar("komponen", { length: 50 }).notNull(),
    nama: varchar("nama", { length: 150 }).notNull(),
    deskripsi: text("deskripsi"),
    urutan: smallint("urutan").notNull().default(0),
  },
  (t) => [index("idx_menu_item_menu").on(t.menuId)],
);

export const batch = pgTable(
  "batch",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sppgId: uuid("sppg_id")
      .notNull()
      .references(() => sppg.id, { onDelete: "restrict" }),
    tanggalMasak: date("tanggal_masak").notNull(),
    kodeBatch: varchar("kode_batch", { length: 30 }).notNull(),
    menuId: uuid("menu_id").references(() => menu.id, { onDelete: "set null" }),
    jumlahPorsi: integer("jumlah_porsi"),
    perluPerhatian: boolean("perlu_perhatian").notNull().default(false),
    perluPerhatianSejak: timestamp("perlu_perhatian_sejak", {
      withTimezone: true,
    }),
    dibuatOleh: uuid("dibuat_oleh")
      .notNull()
      .references(() => pengguna.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("uq_batch_sppg_tgl_kode").on(
      t.sppgId,
      t.tanggalMasak,
      sql`UPPER(TRIM(${t.kodeBatch}))`,
    ),
    index("idx_batch_perhatian")
      .on(t.sppgId, t.tanggalMasak)
      .where(sql`${t.perluPerhatian} = TRUE`),
    index("idx_batch_updated_at").on(t.updatedAt, t.id),
    check("chk_batch_kode_format", sql`${t.kodeBatch} ~ '^[A-Z0-9_-]{3,30}$'`),
    check(
      "chk_batch_jumlah_porsi",
      sql`${t.jumlahPorsi} IS NULL OR ${t.jumlahPorsi} >= 1`,
    ),
  ],
);

export const ujiOrganoleptik = pgTable(
  "uji_organoleptik",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    clientId: uuid("client_id").notNull().unique("uq_uji_client_id"),
    tipe: tipeUjiEnum("tipe").notNull(),
    sppgId: uuid("sppg_id")
      .notNull()
      .references(() => sppg.id, { onDelete: "restrict" }),
    penerimaId: uuid("penerima_id").references(() => penerimaManfaat.id, {
      onDelete: "restrict",
    }),
    batchId: uuid("batch_id").references(() => batch.id, {
      onDelete: "restrict",
    }),
    kodeBatchManual: varchar("kode_batch_manual", { length: 30 }),
    statusBatch: statusBatchRecordEnum("status_batch").notNull(),
    versiForm: integer("versi_form")
      .notNull()
      .references(() => versiForm.versi, { onDelete: "restrict" }),
    waktuTerima: timestamp("waktu_terima", { withTimezone: true }),
    jamPemorsian: timestamp("jam_pemorsian", { withTimezone: true }),
    waktuUji: timestamp("waktu_uji", { withTimezone: true }).notNull(),
    namaPenguji: varchar("nama_penguji", { length: 150 }).notNull(),
    kepalaSppgSnapshot: varchar("kepala_sppg_snapshot", { length: 150 }),
    suhuCelsius: numeric("suhu_celsius", { precision: 4, scale: 1 }),
    keputusan: keputusanUjiEnum("keputusan").notNull(),
    alasan: text("alasan"),
    catatan: text("catatan"),
    versiRevisi: integer("versi_revisi").notNull().default(1),
    dibuatOleh: uuid("dibuat_oleh")
      .notNull()
      .references(() => pengguna.id, { onDelete: "restrict" }),
    waktuSinkron: timestamp("waktu_sinkron", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("idx_uji_dashboard").on(t.sppgId, t.tipe, t.keputusan, t.waktuUji),
    index("idx_uji_penerima")
      .on(t.penerimaId, t.waktuUji)
      .where(sql`${t.penerimaId} IS NOT NULL`),
    index("idx_uji_batch")
      .on(t.batchId)
      .where(sql`${t.batchId} IS NOT NULL`),
    index("idx_uji_rekonsiliasi")
      .on(t.sppgId, sql`UPPER(TRIM(${t.kodeBatchManual}))`)
      .where(sql`${t.statusBatch} = 'menunggu_verifikasi_batch'`),
    check(
      "chk_uji_suhu",
      sql`${t.suhuCelsius} IS NULL OR ${t.suhuCelsius} BETWEEN -10 AND 100`,
    ),
    check(
      "chk_uji_tipe_field",
      sql`(${t.tipe} = 'penerimaan' AND ${t.penerimaId} IS NOT NULL AND ${t.waktuTerima} IS NOT NULL AND ${t.keputusan} IN ('diterima', 'ditolak') AND (${t.keputusan} <> 'ditolak' OR (${t.alasan} IS NOT NULL AND LENGTH(TRIM(${t.alasan})) > 0))) OR (${t.tipe} = 'pra_distribusi' AND ${t.penerimaId} IS NULL AND ${t.jamPemorsian} IS NOT NULL AND ${t.kepalaSppgSnapshot} IS NOT NULL AND ${t.keputusan} IN ('didistribusikan', 'tidak_didistribusikan') AND (${t.keputusan} <> 'tidak_didistribusikan' OR (${t.alasan} IS NOT NULL AND LENGTH(TRIM(${t.alasan})) > 0)))`,
    ),
    check(
      "chk_uji_batch_ref",
      sql`(${t.statusBatch} = 'terverifikasi' AND ${t.batchId} IS NOT NULL) OR (${t.statusBatch} = 'menunggu_verifikasi_batch' AND ${t.batchId} IS NULL AND ${t.kodeBatchManual} IS NOT NULL)`,
    ),
  ],
);

export const ujiDetail = pgTable(
  "uji_detail",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ujiId: uuid("uji_id")
      .notNull()
      .references(() => ujiOrganoleptik.id, { onDelete: "restrict" }),
    komponen: varchar("komponen", { length: 50 }).notNull(),
    indikator: varchar("indikator", { length: 50 }).notNull(),
    nilai: varchar("nilai", { length: 64 }).notNull(),
  },
  (t) => [unique("uq_uji_detail_key").on(t.ujiId, t.komponen, t.indikator)],
);

export const laporanMasalah = pgTable(
  "laporan_masalah",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    clientId: uuid("client_id").notNull().unique("uq_laporan_client_id"),
    sppgId: uuid("sppg_id")
      .notNull()
      .references(() => sppg.id, { onDelete: "restrict" }),
    penerimaId: uuid("penerima_id")
      .notNull()
      .references(() => penerimaManfaat.id, { onDelete: "restrict" }),
    batchId: uuid("batch_id").references(() => batch.id, {
      onDelete: "restrict",
    }),
    kodeBatchManual: varchar("kode_batch_manual", { length: 30 }),
    statusBatch: statusBatchRecordEnum("status_batch").notNull(),
    komponen: text("komponen").array().notNull(),
    kategori: kategoriLaporanEnum("kategori").notNull(),
    jumlahPorsiTerdampak: integer("jumlah_porsi_terdampak").notNull(),
    waktuKejadian: timestamp("waktu_kejadian", {
      withTimezone: true,
    }).notNull(),
    deskripsi: text("deskripsi"),
    prioritas: prioritasEnum("prioritas").notNull().default("normal"),
    status: statusLaporanEnum("status").notNull().default("terkirim"),
    tanggapanTerakhir: text("tanggapan_terakhir"),
    versiRevisi: integer("versi_revisi").notNull().default(1),
    dibuatOleh: uuid("dibuat_oleh")
      .notNull()
      .references(() => pengguna.id, { onDelete: "restrict" }),
    waktuSinkron: timestamp("waktu_sinkron", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("idx_laporan_dashboard").on(t.sppgId, t.status, t.waktuKejadian),
    index("idx_laporan_penerima").on(t.penerimaId, t.waktuKejadian),
    index("idx_laporan_prioritas_tinggi")
      .on(t.waktuKejadian)
      .where(
        sql`${t.prioritas} = 'tinggi' AND ${t.status} NOT IN ('selesai', 'dibatalkan')`,
      ),
    index("idx_laporan_batch")
      .on(t.batchId)
      .where(sql`${t.batchId} IS NOT NULL`),
    index("idx_laporan_rekonsiliasi")
      .on(t.sppgId, sql`UPPER(TRIM(${t.kodeBatchManual}))`)
      .where(sql`${t.statusBatch} = 'menunggu_verifikasi_batch'`),
    check("chk_laporan_komponen", sql`cardinality(${t.komponen}) >= 1`),
    check(
      "chk_laporan_porsi",
      sql`${t.jumlahPorsiTerdampak} BETWEEN 1 AND 10000`,
    ),
    check(
      "chk_laporan_deskripsi_len",
      sql`${t.deskripsi} IS NULL OR LENGTH(${t.deskripsi}) <= 1000`,
    ),
    check("chk_laporan_versi_revisi", sql`${t.versiRevisi} >= 1`),
    check(
      "chk_laporan_lainnya_desc",
      sql`${t.kategori} <> 'lainnya' OR (${t.deskripsi} IS NOT NULL AND LENGTH(TRIM(${t.deskripsi})) > 0)`,
    ),
    check(
      "chk_laporan_batch_ref",
      sql`(${t.statusBatch} = 'terverifikasi' AND ${t.batchId} IS NOT NULL) OR (${t.statusBatch} = 'menunggu_verifikasi_batch' AND ${t.batchId} IS NULL AND ${t.kodeBatchManual} IS NOT NULL)`,
    ),
  ],
);

export const laporanStatusLog = pgTable(
  "laporan_status_log",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    laporanId: uuid("laporan_id")
      .notNull()
      .references(() => laporanMasalah.id, { onDelete: "restrict" }),
    statusLama: statusLaporanEnum("status_lama"),
    statusBaru: statusLaporanEnum("status_baru").notNull(),
    tanggapan: text("tanggapan"),
    alasanBatal: text("alasan_batal"),
    diubahOleh: uuid("diubah_oleh")
      .notNull()
      .references(() => pengguna.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("idx_status_log_pull").on(t.createdAt, t.id),
    index("idx_status_log_laporan").on(t.laporanId, t.createdAt),
    check(
      "chk_status_log_selesai",
      sql`${t.statusBaru} <> 'selesai' OR (${t.tanggapan} IS NOT NULL AND LENGTH(TRIM(${t.tanggapan})) > 0)`,
    ),
    check(
      "chk_status_log_batal",
      sql`${t.statusBaru} <> 'dibatalkan' OR (${t.alasanBatal} IS NOT NULL AND LENGTH(TRIM(${t.alasanBatal})) > 0)`,
    ),
  ],
);

export const laporanFoto = pgTable(
  "laporan_foto",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    laporanId: uuid("laporan_id")
      .notNull()
      .unique("uq_laporan_foto_laporan")
      .references(() => laporanMasalah.id, { onDelete: "restrict" }),
    objectKey: text("object_key").notNull(),
    mimeType: varchar("mime_type", { length: 32 }).notNull(),
    ukuranByte: integer("ukuran_byte").notNull(),
    exifRemoved: boolean("exif_removed").notNull().default(true),
    waktuUpload: timestamp("waktu_upload", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    check(
      "chk_foto_mime",
      sql`${t.mimeType} IN ('image/jpeg', 'image/png', 'image/webp')`,
    ),
    check("chk_foto_ukuran", sql`${t.ukuranByte} BETWEEN 1 AND 5242880`),
    check("chk_foto_exif", sql`${t.exifRemoved} = TRUE`),
  ],
);

export const notifikasi = pgTable(
  "notifikasi",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    penggunaId: uuid("pengguna_id")
      .notNull()
      .references(() => pengguna.id, { onDelete: "cascade" }),
    tipe: tipeNotifikasiEnum("tipe").notNull(),
    judul: varchar("judul", { length: 200 }).notNull(),
    isi: text("isi").notNull(),
    refJenis: varchar("ref_jenis", { length: 32 }).notNull(),
    refId: uuid("ref_id").notNull(),
    prioritas: prioritasEnum("prioritas").notNull().default("normal"),
    dibaca: boolean("dibaca").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("idx_notifikasi_user_unread")
      .on(t.penggunaId, t.createdAt)
      .where(sql`${t.dibaca} = FALSE`),
    index("idx_notifikasi_user_all").on(t.penggunaId, t.createdAt),
  ],
);

export const rekapHarian = pgTable(
  "rekap_harian",
  {
    tanggal: date("tanggal").notNull(),
    sppgId: uuid("sppg_id")
      .notNull()
      .references(() => sppg.id, { onDelete: "restrict" }),
    ujiDiterima: integer("uji_diterima").notNull().default(0),
    ujiDitolak: integer("uji_ditolak").notNull().default(0),
    praDidistribusikan: integer("pra_didistribusikan").notNull().default(0),
    praTidakDidistribusikan: integer("pra_tidak_didistribusikan")
      .notNull()
      .default(0),
    laporanTotal: integer("laporan_total").notNull().default(0),
    laporanPrioritasTinggi: integer("laporan_prioritas_tinggi")
      .notNull()
      .default(0),
    porsiTerdampak: integer("porsi_terdampak").notNull().default(0),
    terakhirSinkron: timestamp("terakhir_sinkron", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ name: "pk_rekap_harian", columns: [t.tanggal, t.sppgId] })],
);

export const auditLog = pgTable(
  "audit_log",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    penggunaId: uuid("pengguna_id").references(() => pengguna.id, {
      onDelete: "restrict",
    }),
    aksi: varchar("aksi", { length: 40 }).notNull(),
    entitas: varchar("entitas", { length: 40 }).notNull(),
    entitasId: uuid("entitas_id").notNull(),
    nilaiSebelum: jsonb("nilai_sebelum").$type<Record<string, unknown> | null>(),
    nilaiSesudah: jsonb("nilai_sesudah").$type<Record<string, unknown> | null>(),
    ipAddress: inet("ip_address"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("idx_audit_entitas").on(t.entitas, t.entitasId, t.createdAt),
    index("idx_audit_pengguna").on(t.penggunaId, t.createdAt),
    index("idx_audit_waktu").on(t.createdAt),
  ],
);
