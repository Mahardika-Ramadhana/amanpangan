import fs from "node:fs";
import path from "node:path";
import { load as parseYaml } from "js-yaml";
import { describe, expect, it } from "vitest";
import {
  ambangPerhatianSchema,
  auditLogQuerySchema,
  batchQuerySchema,
  batchRefSchema,
  createBatchSchema,
  createInsidenSchema,
  createMenuSchema,
  createOrganoleptikSchema,
  createPenerimaSchema,
  createPenggunaSchema,
  createSppgSchema,
  dashboardRingkasanQuerySchema,
  eksporQuerySchema,
  errorResponseSchema,
  healthResponseSchema,
  insidenQuerySchema,
  isoDateSchema,
  isoDateTimeSchema,
  kategoriLaporanSchema,
  keputusanUjiSchema,
  kodeErrorSchema,
  loginRequestSchema,
  logoutRequestSchema,
  menuQuerySchema,
  notifikasiQuerySchema,
  organoleptikQuerySchema,
  paginationQuerySchema,
  penggunaProfilSchema,
  peranSchema,
  platformPushSchema,
  prioritasSchema,
  publishVersiFormSchema,
  refreshRequestSchema,
  registerPushTokenSchema,
  rekapQuerySchema,
  statusBatchRecordSchema,
  statusLaporanSchema,
  syncPullQuerySchema,
  syncPushRequestSchema,
  tipeNotifikasiSchema,
  tipeUjiSchema,
  updateInsidenStatusSchema,
  updateMenuSchema,
  updatePenggunaSchema,
  jenisPenerimaSchema,
} from "@/contracts";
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
} from "@/db/schema/enums";
import { KODE_ERROR, zodIssuesToDetails } from "@/lib/api/errors";

const UUID_1 = "550e8400-e29b-41d4-a716-446655440000";
const UUID_2 = "660e8400-e29b-41d4-a716-446655440001";
const UUID_3 = "770e8400-e29b-41d4-a716-446655440002";
const UUID_4 = "880e8400-e29b-41d4-a716-446655440003";
const NOW_WIB = "2026-10-23T09:15:00+07:00";

const validDetail = [{ komponen: "nasi", indikator: "aroma", nilai: "normal" }];

function collectLocalRefs(node: unknown, out: string[] = []): string[] {
  if (Array.isArray(node)) {
    for (const item of node) {
      collectLocalRefs(item, out);
    }
    return out;
  }
  if (node !== null && typeof node === "object") {
    for (const [key, value] of Object.entries(node)) {
      if (key === "$ref" && typeof value === "string") {
        out.push(value);
      } else {
        collectLocalRefs(value, out);
      }
    }
  }
  return out;
}

function resolveJsonPointer(doc: unknown, pointer: string): unknown {
  const parts = pointer
    .replace(/^#\//, "")
    .split("/")
    .map((part) => part.replace(/~1/g, "/").replace(/~0/g, "~"));
  let current: unknown = doc;
  for (const part of parts) {
    if (current === null || typeof current !== "object" || !(part in current)) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

describe("common & enum parity", () => {
  it("matches all Postgres enum values exactly", () => {
    expect(peranSchema.options).toEqual(peranEnum.enumValues);
    expect(jenisPenerimaSchema.options).toEqual(jenisPenerimaEnum.enumValues);
    expect(tipeUjiSchema.options).toEqual(tipeUjiEnum.enumValues);
    expect(keputusanUjiSchema.options).toEqual(keputusanUjiEnum.enumValues);
    expect(statusBatchRecordSchema.options).toEqual(
      statusBatchRecordEnum.enumValues,
    );
    expect(kategoriLaporanSchema.options).toEqual(
      kategoriLaporanEnum.enumValues,
    );
    expect(statusLaporanSchema.options).toEqual(statusLaporanEnum.enumValues);
    expect(prioritasSchema.options).toEqual(prioritasEnum.enumValues);
    expect(platformPushSchema.options).toEqual(platformPushEnum.enumValues);
    expect(tipeNotifikasiSchema.options).toEqual(tipeNotifikasiEnum.enumValues);
    expect(kodeErrorSchema.options).toEqual(KODE_ERROR);
  });

  it("validates ISO date & datetime with required offset", () => {
    expect(isoDateTimeSchema.safeParse("2026-10-23T09:15:00+07:00").success).toBe(
      true,
    );
    expect(isoDateTimeSchema.safeParse("2026-10-23T02:15:00Z").success).toBe(
      true,
    );
    expect(isoDateTimeSchema.safeParse("2026-10-23T09:15:00").success).toBe(
      false,
    );
    expect(isoDateSchema.safeParse("2026-10-23").success).toBe(true);
    expect(isoDateSchema.safeParse("2026-02-30").success).toBe(false);
  });

  it("validates batchRefSchema requiring at least one identifier", () => {
    expect(batchRefSchema.safeParse({ batch_id: UUID_1 }).success).toBe(true);
    expect(
      batchRefSchema.safeParse({ batch_id: null, kode_batch_manual: "B-01" })
        .success,
    ).toBe(true);
    expect(
      batchRefSchema.safeParse({ batch_id: null, kode_batch_manual: null })
        .success,
    ).toBe(false);
    expect(
      batchRefSchema.safeParse({ batch_id: null, kode_batch_manual: "   " })
        .success,
    ).toBe(false);
    expect(batchRefSchema.safeParse({}).success).toBe(false);
  });

  it("maps Zod v4 issues via zodIssuesToDetails", () => {
    const result = batchRefSchema.safeParse({
      batch_id: null,
      kode_batch_manual: null,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const details = zodIssuesToDetails(result.error.issues);
      expect(details.length).toBeGreaterThan(0);
      expect(details[0]).toMatchObject({ field: "batch_id" });
    }
  });

  it("validates pagination, health, and error response envelopes", () => {
    expect(paginationQuerySchema.parse({})).toEqual({ limit: 20 });
    expect(paginationQuerySchema.safeParse({ limit: "101" }).success).toBe(
      false,
    );
    expect(
      healthResponseSchema.safeParse({
        status: "ok",
        db: "ok",
        waktu_server: NOW_WIB,
      }).success,
    ).toBe(true);
    expect(
      errorResponseSchema.safeParse({
        error: {
          kode: "VALIDASI_GAGAL",
          pesan: "Payload tidak valid",
          detail: [{ field: "kode_batch", masalah: "format salah" }],
        },
      }).success,
    ).toBe(true);
  });
});

describe("auth contracts", () => {
  it("accepts valid login, refresh, logout, and profile payloads", () => {
    expect(
      loginRequestSchema.safeParse({
        username: "admin_kp",
        password: "password123",
        device_id: "device-abc-123",
      }).success,
    ).toBe(true);
    expect(
      loginRequestSchema.safeParse({
        username: "ab",
        password: "short",
        device_id: "short",
      }).success,
    ).toBe(false);
    expect(
      refreshRequestSchema.safeParse({
        refresh_token: "1234567890abcdef",
        device_id: "device-abc-123",
      }).success,
    ).toBe(true);
    expect(
      logoutRequestSchema.safeParse({ device_id: "device-abc-123" }).success,
    ).toBe(true);
    expect(
      penggunaProfilSchema.safeParse({
        id: UUID_1,
        username: "admin_kp",
        nama: "Admin Sistem",
        peran: "admin",
        institusi: null,
      }).success,
    ).toBe(true);
  });
});

describe("master & pengguna role-institution rules", () => {
  it("validates SPPG, penerima, versi_form, ambang, and audit log query", () => {
    expect(
      createSppgSchema.safeParse({
        kode: "KP-01",
        nama: "SPPG Wates",
        kepala_sppg: "Budi Santoso",
        alamat: "Jl. Pemuda No. 1 Wates",
        wilayah: "Wates",
      }).success,
    ).toBe(true);
    expect(
      createPenerimaSchema.safeParse({
        kode: "SDN-01",
        sppg_id: UUID_1,
        nama: "SD Negeri 1 Wates",
        jenis: "sekolah",
        alamat: "Jl. Diponegoro No. 2",
        wilayah: "Wates",
      }).success,
    ).toBe(true);
    expect(
      publishVersiFormSchema.safeParse({
        komponen: ["nasi", "sayur"],
        indikator: [{ kunci: "aroma", label: "Aroma", pilihan: ["normal", "basi"] }],
      }).success,
    ).toBe(true);
    expect(
      ambangPerhatianSchema.safeParse({
        jumlah_laporan_min: 3,
        porsi_terdampak_min: 10,
      }).success,
    ).toBe(true);
    expect(
      auditLogQuerySchema.safeParse({
        dari: "2026-10-24T00:00:00+07:00",
        sampai: "2026-10-23T00:00:00+07:00",
      }).success,
    ).toBe(false);
  });

  it("enforces role-institution matching on createPenggunaSchema", () => {
    const base = {
      username: "user_test",
      password_awal: "password123",
      nama: "Petugas Uji",
    };

    expect(
      createPenggunaSchema.safeParse({ ...base, peran: "admin" }).success,
    ).toBe(true);
    expect(
      createPenggunaSchema.safeParse({
        ...base,
        peran: "dinkes",
        sppg_id: UUID_1,
      }).success,
    ).toBe(false);
    expect(
      createPenggunaSchema.safeParse({
        ...base,
        peran: "sppg",
        sppg_id: UUID_1,
        penerima_id: null,
      }).success,
    ).toBe(true);
    expect(
      createPenggunaSchema.safeParse({
        ...base,
        peran: "sppg",
        penerima_id: UUID_2,
      }).success,
    ).toBe(false);
    expect(
      createPenggunaSchema.safeParse({
        ...base,
        peran: "sppg",
        sppg_id: null,
      }).success,
    ).toBe(false);
    expect(
      createPenggunaSchema.safeParse({
        ...base,
        peran: "penerima",
        penerima_id: UUID_2,
      }).success,
    ).toBe(true);
    expect(
      createPenggunaSchema.safeParse({
        ...base,
        peran: "penerima",
        sppg_id: UUID_1,
        penerima_id: UUID_2,
      }).success,
    ).toBe(false);
    expect(
      updatePenggunaSchema.safeParse({
        sppg_id: UUID_1,
        penerima_id: UUID_2,
      }).success,
    ).toBe(false);
  });
});

describe("batch contracts", () => {
  it("validates kode_batch regex and date range", () => {
    expect(
      createBatchSchema.safeParse({
        sppg_id: UUID_1,
        tanggal_masak: "2026-10-23",
        kode_batch: "kp01_Batch-01",
        jumlah_porsi: 250,
      }).success,
    ).toBe(true);
    expect(
      createBatchSchema.safeParse({
        sppg_id: UUID_1,
        tanggal_masak: "2026-10-23",
        kode_batch: "AB",
      }).success,
    ).toBe(false);
    expect(
      createBatchSchema.safeParse({
        sppg_id: UUID_1,
        tanggal_masak: "2026-10-23",
        kode_batch: "BATCH 01!",
      }).success,
    ).toBe(false);
    expect(
      batchQuerySchema.safeParse({
        dari: "2026-10-23",
        sampai: "2026-10-24",
        perlu_perhatian: "true",
      }).success,
    ).toBe(true);
  });
});

describe("organoleptik contracts", () => {
  const shared = {
    client_id: UUID_1,
    sppg_id: UUID_2,
    batch: { batch_id: UUID_3 },
    waktu_uji: NOW_WIB,
    nama_penguji: "Siti Aminah",
    versi_form: 1,
    detail: validDetail,
  };

  it("accepts valid penerimaan and pra_distribusi payloads", () => {
    expect(
      createOrganoleptikSchema.safeParse({
        ...shared,
        tipe: "penerimaan",
        penerima_id: UUID_4,
        waktu_terima: NOW_WIB,
        keputusan: "diterima",
        suhu_celsius: 62.5,
      }).success,
    ).toBe(true);

    expect(
      createOrganoleptikSchema.safeParse({
        ...shared,
        tipe: "pra_distribusi",
        jam_pemorsian: NOW_WIB,
        keputusan: "didistribusikan",
        suhu_celsius: null,
      }).success,
    ).toBe(true);
  });

  it("rejects mismatched keputusan, missing alasan, non-null penerima_id on pra_distribusi, and out-of-range suhu", () => {
    expect(
      createOrganoleptikSchema.safeParse({
        ...shared,
        tipe: "penerimaan",
        penerima_id: UUID_4,
        waktu_terima: NOW_WIB,
        keputusan: "ditolak",
        alasan: "   ",
      }).success,
    ).toBe(false);

    expect(
      createOrganoleptikSchema.safeParse({
        ...shared,
        tipe: "penerimaan",
        penerima_id: UUID_4,
        waktu_terima: NOW_WIB,
        keputusan: "didistribusikan",
      }).success,
    ).toBe(false);

    expect(
      createOrganoleptikSchema.safeParse({
        ...shared,
        tipe: "pra_distribusi",
        jam_pemorsian: NOW_WIB,
        keputusan: "tidak_didistribusikan",
      }).success,
    ).toBe(false);

    expect(
      createOrganoleptikSchema.safeParse({
        ...shared,
        tipe: "pra_distribusi",
        jam_pemorsian: NOW_WIB,
        keputusan: "tidak_didistribusikan",
        alasan: "Bau asam pada sayur",
      }).success,
    ).toBe(true);

    expect(
      createOrganoleptikSchema.safeParse({
        ...shared,
        tipe: "pra_distribusi",
        penerima_id: UUID_4,
        jam_pemorsian: NOW_WIB,
        keputusan: "didistribusikan",
      }).success,
    ).toBe(false);

    expect(
      createOrganoleptikSchema.safeParse({
        ...shared,
        tipe: "pra_distribusi",
        jam_pemorsian: NOW_WIB,
        keputusan: "didistribusikan",
        suhu_celsius: 105,
      }).success,
    ).toBe(false);

    expect(
      createOrganoleptikSchema.safeParse({
        ...shared,
        tipe: "pra_distribusi",
        jam_pemorsian: NOW_WIB,
        keputusan: "didistribusikan",
        suhu_celsius: -10.1,
      }).success,
    ).toBe(false);

    expect(
      organoleptikQuerySchema.safeParse({
        tipe: "penerimaan",
        dari: NOW_WIB,
      }).success,
    ).toBe(true);
  });
});

describe("insiden contracts", () => {
  const validInsiden = {
    client_id: UUID_1,
    sppg_id: UUID_2,
    penerima_id: UUID_3,
    batch: { kode_batch_manual: "MANUAL-01" },
    komponen: ["sayur"],
    kategori: "basi_berbau",
    jumlah_porsi_terdampak: 15,
    waktu_kejadian: NOW_WIB,
  };

  it("enforces deskripsi when kategori is lainnya", () => {
    expect(createInsidenSchema.safeParse(validInsiden).success).toBe(true);
    expect(
      createInsidenSchema.safeParse({
        ...validInsiden,
        kategori: "lainnya",
      }).success,
    ).toBe(false);
    expect(
      createInsidenSchema.safeParse({
        ...validInsiden,
        kategori: "lainnya",
        deskripsi: "   ",
      }).success,
    ).toBe(false);
    expect(
      createInsidenSchema.safeParse({
        ...validInsiden,
        kategori: "lainnya",
        deskripsi: "Kemasan berlubang di sudut",
      }).success,
    ).toBe(true);
  });

  it("enforces tanggapan for selesai and alasan_batal for dibatalkan", () => {
    expect(
      updateInsidenStatusSchema.safeParse({
        status: "selesai",
        versi_revisi: 2,
      }).success,
    ).toBe(false);
    expect(
      updateInsidenStatusSchema.safeParse({
        status: "selesai",
        tanggapan: "Batch ditarik dan diganti",
        versi_revisi: 2,
      }).success,
    ).toBe(true);
    expect(
      updateInsidenStatusSchema.safeParse({
        status: "dibatalkan",
        versi_revisi: 1,
      }).success,
    ).toBe(false);
    expect(
      updateInsidenStatusSchema.safeParse({
        status: "dibatalkan",
        alasan_batal: "Salah input penerima",
        versi_revisi: 1,
      }).success,
    ).toBe(true);
  });

  it("parses comma-separated status list in insidenQuerySchema", () => {
    const ok = insidenQuerySchema.safeParse({
      status: "terkirim, diterima_sppg",
      belum_ditanggapi: "true",
    });
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.status).toEqual(["terkirim", "diterima_sppg"]);
      expect(ok.data.belum_ditanggapi).toBe(true);
    }
    expect(
      insidenQuerySchema.safeParse({ status: "terkirim,invalid_status" })
        .success,
    ).toBe(false);
  });
});

describe("sync, menu, dashboard & notifikasi contracts", () => {
  it("enforces max 50 records in syncPushRequestSchema and limit 1..200 in syncPullQuerySchema", () => {
    const makeRecord = () => ({
      tipe: "uji_organoleptik" as const,
      client_id: UUID_1,
      payload: { tipe: "penerimaan" },
    });

    expect(
      syncPushRequestSchema.safeParse({
        device_id: "device-abc-123",
        waktu_kirim: NOW_WIB,
        records: Array.from({ length: 50 }, makeRecord),
      }).success,
    ).toBe(true);
    expect(
      syncPushRequestSchema.safeParse({
        device_id: "device-abc-123",
        waktu_kirim: NOW_WIB,
        records: Array.from({ length: 51 }, makeRecord),
      }).success,
    ).toBe(false);
    expect(syncPullQuerySchema.parse({})).toEqual({
      tipe: "semua",
      limit: 100,
    });
    expect(syncPullQuerySchema.safeParse({ limit: "201" }).success).toBe(false);
  });

  it("validates menu create/update/query schemas", () => {
    expect(
      createMenuSchema.safeParse({
        sppg_id: UUID_1,
        tanggal: "2026-10-23",
        item: [{ komponen: "nasi", nama: "Nasi Putih" }],
      }).success,
    ).toBe(true);
    expect(updateMenuSchema.safeParse({ versi_revisi: 1 }).success).toBe(false);
    expect(
      updateMenuSchema.safeParse({
        catatan_alergi: "Mengandung kacang",
        versi_revisi: 1,
      }).success,
    ).toBe(true);
    expect(
      menuQuerySchema.safeParse({
        dari: "2026-10-24",
        sampai: "2026-10-23",
      }).success,
    ).toBe(false);
  });

  it("enforces CSV-only export and valid dashboard queries", () => {
    expect(
      dashboardRingkasanQuerySchema.parse({}),
    ).toMatchObject({
      granularitas: "harian",
      tampilan: "lengkap",
      tipe: "penerimaan",
    });
    expect(
      rekapQuerySchema.safeParse({ periode: "mingguan" }).success,
    ).toBe(true);
    expect(
      eksporQuerySchema.safeParse({ jenis: "rekap", format: "csv" }).success,
    ).toBe(true);
    expect(
      eksporQuerySchema.safeParse({ jenis: "rekap", format: "pdf" }).success,
    ).toBe(false);
  });

  it("validates push token and notification queries", () => {
    expect(
      registerPushTokenSchema.safeParse({
        device_id: "device-abc-123",
        platform: "webpush",
        token_payload: { endpoint: "https://push.example/sub/123" },
      }).success,
    ).toBe(true);
    expect(
      registerPushTokenSchema.safeParse({
        device_id: "device-abc-123",
        platform: "webpush",
        token_payload: {},
      }).success,
    ).toBe(false);
    expect(
      notifikasiQuerySchema.parse({ belum_dibaca: "false" }).belum_dibaca,
    ).toBe(false);
  });
});

describe("OpenAPI 3.1.0 sanity check", () => {
  it("parses docs/api/openapi.yaml with valid version, zero broken local $refs, and expected paths", () => {
    const openapiPath = path.resolve(process.cwd(), "docs/api/openapi.yaml");
    const raw = fs.readFileSync(openapiPath, "utf8");
    const doc = parseYaml(raw) as {
      openapi?: string;
      paths?: Record<string, unknown>;
    };

    expect(doc.openapi).toBe("3.1.0");
    expect(doc.paths).toBeDefined();

    const refs = collectLocalRefs(doc);
    expect(refs.length).toBeGreaterThan(0);
    const missingRefs = refs.filter(
      (ref) => ref.startsWith("#/") && resolveJsonPointer(doc, ref) === undefined,
    );
    expect(missingRefs).toEqual([]);

    const expectedPaths = [
      "/health",
      "/auth/login",
      "/auth/refresh",
      "/auth/logout",
      "/auth/me",
      "/sppg",
      "/sppg/{id}",
      "/penerima",
      "/penerima/{id}",
      "/pengguna",
      "/pengguna/{id}",
      "/master/form-versi",
      "/master/ambang-perhatian",
      "/audit-log",
      "/batch",
      "/batch/{id}/jejak",
      "/organoleptik",
      "/sync",
      "/sync/pull",
      "/insiden",
      "/insiden/{id}",
      "/insiden/{id}/foto",
      "/insiden/{id}/status",
      "/menu",
      "/menu/{id}",
      "/dashboard/ringkasan",
      "/dashboard/insiden",
      "/dashboard/rekap",
      "/dashboard/batch-perhatian",
      "/dashboard/ekspor",
      "/perangkat/token",
      "/perangkat/token/{device_id}",
      "/notifikasi",
      "/notifikasi/{id}/dibaca",
    ];
    for (const expectedPath of expectedPaths) {
      expect(doc.paths).toHaveProperty(expectedPath);
    }
  });
});
