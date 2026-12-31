import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq, sql as dsql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const DEFAULT_DEV_PASSWORD_SENTINEL = "AmanPangan2026!";
const BCRYPT_ROUNDS = 10;

const WILAYAH_KULON_PROGO = [
  "Wates",
  "Temon",
  "Panjatan",
  "Galur",
  "Lendah",
  "Sentolo",
  "Pengasih",
  "Kokap",
  "Girimulyo",
  "Nanggulan",
  "Samigaluh",
  "Kalibawang",
] as const;

const NAMA_DEPAN = [
  "Budi",
  "Siti",
  "Ahmad",
  "Dewi",
  "Eko",
  "Sri",
  "Hendra",
  "Rina",
  "Agus",
  "Wati",
  "Joko",
  "Lestari",
];

const NAMA_BELAKANG = [
  "Santoso",
  "Rahmawati",
  "Pratama",
  "Wulandari",
  "Nugroho",
  "Handayani",
  "Saputra",
  "Puspita",
  "Wijaya",
  "Mulyani",
  "Kurniawan",
  "Setyowati",
];

function validateSeedPassword(): string {
  const password = process.env.SEED_DEFAULT_PASSWORD;
  const isProd = process.env.NODE_ENV === "production";

  if (!password || password.trim().length < 8) {
    throw new Error(
      "SEED_DEFAULT_PASSWORD wajib diisi minimal 8 karakter sebelum menjalankan seed.",
    );
  }

  // Cegah penggunaan kredensial default dev di lingkungan produksi.
  if (
    isProd &&
    (password === DEFAULT_DEV_PASSWORD_SENTINEL || password.length < 12)
  ) {
    throw new Error(
      "SEED_DEFAULT_PASSWORD default/lemah dilarang digunakan ketika NODE_ENV=production.",
    );
  }

  return password;
}

function getTodayWib(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function buildSppgRows() {
  return Array.from({ length: 57 }, (_, idx) => {
    const num = idx + 1;
    const kode = `KP-${pad2(num)}`;
    const wilayah = WILAYAH_KULON_PROGO[idx % WILAYAH_KULON_PROGO.length];
    const kepala = `${NAMA_DEPAN[idx % NAMA_DEPAN.length]} ${
      NAMA_BELAKANG[(idx * 5) % NAMA_BELAKANG.length]
    }`;
    return {
      kode,
      nama: `SPPG ${wilayah} ${pad2(num)}`,
      kepalaSppg: kepala,
      alamat: `Jl. Kapanewon ${wilayah} No. ${num}, Kulon Progo, DIY`,
      wilayah,
      statusAktif: true,
    };
  });
}

function buildPenerimaRows(
  sppgMap: Map<string, typeof schema.sppg.$inferSelect>,
) {
  const rows: (typeof schema.penerimaManfaat.$inferInsert)[] = [];

  for (let i = 1; i <= 57; i++) {
    const sppgKode = `KP-${pad2(i)}`;
    const sppgRow = sppgMap.get(sppgKode);
    if (!sppgRow) {
      throw new Error(`SPPG ${sppgKode} tidak ditemukan saat seed penerima.`);
    }

    rows.push(
      {
        kode: `${sppgKode}-SCH`,
        sppgId: sppgRow.id,
        nama: `SDN ${sppgRow.wilayah} ${pad2(i)}`,
        jenis: "sekolah",
        alamat: `Jl. Pendidikan ${sppgRow.wilayah} No. ${i}, Kulon Progo`,
        wilayah: sppgRow.wilayah,
        jumlahPenerima: 180 + ((i * 17) % 240),
        statusAktif: true,
      },
      {
        kode: `${sppgKode}-POS`,
        sppgId: sppgRow.id,
        nama: `Posyandu Melati ${sppgRow.wilayah} ${pad2(i)}`,
        jenis: "posyandu",
        alamat: `Dusun Tengah ${sppgRow.wilayah} RT ${(i % 9) + 1}, Kulon Progo`,
        wilayah: sppgRow.wilayah,
        jumlahPenerima: 45 + ((i * 7) % 65),
        statusAktif: true,
      },
      {
        kode: `${sppgKode}-PAUD`,
        sppgId: sppgRow.id,
        nama: `PAUD Harapan ${sppgRow.wilayah} ${pad2(i)}`,
        jenis: "paud",
        alamat: `Jl. Ceria ${sppgRow.wilayah} No. ${i + 10}, Kulon Progo`,
        wilayah: sppgRow.wilayah,
        jumlahPenerima: 28 + ((i * 5) % 42),
        statusAktif: true,
      },
    );
  }

  return rows;
}

async function seed() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL wajib diisi sebelum menjalankan seed.");
  }

  const seedPassword = validateSeedPassword();
  const passwordHash = await bcrypt.hash(seedPassword, BCRYPT_ROUNDS);

  const client = postgres(databaseUrl, { max: 2, connect_timeout: 10 });
  const db = drizzle(client, { schema });

  try {
    // 1. Seed 57 SPPG
    const sppgRows = buildSppgRows();
    await db.insert(schema.sppg).values(sppgRows).onConflictDoNothing();

    const allSppg = await db.select().from(schema.sppg);
    const sppgMap = new Map(allSppg.map((r) => [r.kode.trim().toUpperCase(), r]));

    // 2. Seed 171 penerima manfaat (3 per SPPG)
    const penerimaRows = buildPenerimaRows(sppgMap);
    await db
      .insert(schema.penerimaManfaat)
      .values(penerimaRows)
      .onConflictDoNothing();

    const allPenerima = await db.select().from(schema.penerimaManfaat);
    const penerimaMap = new Map(
      allPenerima.map((r) => [r.kode.trim().toUpperCase(), r]),
    );

    const kp01 = sppgMap.get("KP-01");
    const kp02 = sppgMap.get("KP-02");
    const kp01Sch = penerimaMap.get("KP-01-SCH");
    const kp01Pos = penerimaMap.get("KP-01-POS");

    if (!kp01 || !kp02 || !kp01Sch || !kp01Pos) {
      throw new Error(
        "Data induk KP-01/KP-02/penerima KP-01 tidak lengkap setelah seed.",
      );
    }

    // 3. Seed akun dev untuk semua 5 peran
    const penggunaRows: (typeof schema.pengguna.$inferInsert)[] = [
      {
        username: "admin",
        passwordHash,
        nama: "Administrator Sistem AMANPangan",
        peran: "admin",
        sppgId: null,
        penerimaId: null,
        statusAktif: true,
      },
      {
        username: "dinkes_kp",
        passwordHash,
        nama: "Petugas Dinkes Kulon Progo",
        peran: "dinkes",
        sppgId: null,
        penerimaId: null,
        statusAktif: true,
      },
      {
        username: "pimpinan_kp",
        passwordHash,
        nama: "Pimpinan Daerah Kulon Progo",
        peran: "pimpinan",
        sppgId: null,
        penerimaId: null,
        statusAktif: true,
      },
      {
        username: "sppg_kp01",
        passwordHash,
        nama: `Petugas ${kp01.nama}`,
        peran: "sppg",
        sppgId: kp01.id,
        penerimaId: null,
        statusAktif: true,
      },
      {
        username: "sppg_kp02",
        passwordHash,
        nama: `Petugas ${kp02.nama}`,
        peran: "sppg",
        sppgId: kp02.id,
        penerimaId: null,
        statusAktif: true,
      },
      {
        username: "penerima_kp01_sch",
        passwordHash,
        nama: `Petugas ${kp01Sch.nama}`,
        peran: "penerima",
        sppgId: null,
        penerimaId: kp01Sch.id,
        statusAktif: true,
      },
      {
        username: "penerima_kp01_pos",
        passwordHash,
        nama: `Kader ${kp01Pos.nama}`,
        peran: "penerima",
        sppgId: null,
        penerimaId: kp01Pos.id,
        statusAktif: true,
      },
    ];

    await db.insert(schema.pengguna).values(penggunaRows).onConflictDoNothing();

    const allPengguna = await db.select().from(schema.pengguna);
    const penggunaMap = new Map(
      allPengguna.map((u) => [u.username.trim().toLowerCase(), u]),
    );

    const adminUser = penggunaMap.get("admin");
    const dinkesUser = penggunaMap.get("dinkes_kp");
    const sppgKp01User = penggunaMap.get("sppg_kp01");

    if (!adminUser || !dinkesUser || !sppgKp01User) {
      throw new Error("Akun dev inti tidak lengkap setelah seed.");
    }

    // 4. Seed versi_form v1 aktif (hanya jika belum ada versi aktif & v1 belum ada)
    const activeForms = await db
      .select({ versi: schema.versiForm.versi })
      .from(schema.versiForm)
      .where(eq(schema.versiForm.aktif, true))
      .limit(1);

    const existingV1 = await db
      .select({ versi: schema.versiForm.versi })
      .from(schema.versiForm)
      .where(eq(schema.versiForm.versi, 1))
      .limit(1);

    if (activeForms.length === 0 && existingV1.length === 0) {
      await db
        .insert(schema.versiForm)
        .values({
          versi: 1,
          komponen: ["nasi", "sayur", "lauk", "buah", "lainnya"],
          indikator: [
            {
              kunci: "warna",
              label: "Warna",
              pilihan: ["segar_alami", "tidak_segar_basi"],
            },
            {
              kunci: "aroma",
              label: "Aroma",
              pilihan: ["normal", "tidak_wajar", "busuk"],
            },
          ],
          aktif: true,
          dibuatOleh: dinkesUser.id,
        })
        .onConflictDoNothing();
    }

    // 5. Seed ambang_perhatian default aktif (hanya jika belum ada yang aktif)
    const activeAmbang = await db
      .select({ id: schema.ambangPerhatian.id })
      .from(schema.ambangPerhatian)
      .where(eq(schema.ambangPerhatian.aktif, true))
      .limit(1);

    if (activeAmbang.length === 0) {
      await db
        .insert(schema.ambangPerhatian)
        .values({
          jumlahLaporanMin: 3,
          porsiTerdampakMin: 10,
          aktif: true,
          diubahOleh: adminUser.id,
        })
        .onConflictDoNothing();
    }

    // 6. Seed minimal menu (+ menu_item) & batch hari ini (WIB) untuk KP-01
    const todayWib = getTodayWib();

    await db
      .insert(schema.menu)
      .values({
        sppgId: kp01.id,
        tanggal: todayWib,
        alergen: ["telur", "kedelai"],
        catatanAlergi: "Lauk mengandung kecap kedelai dan telur.",
        versiRevisi: 1,
        dibuatOleh: sppgKp01User.id,
      })
      .onConflictDoNothing();

    const [kp01Menu] = await db
      .select()
      .from(schema.menu)
      .where(
        dsql`${schema.menu.sppgId} = ${kp01.id} AND ${schema.menu.tanggal} = ${todayWib}`,
      )
      .limit(1);

    if (kp01Menu) {
      const existingItems = await db
        .select({ id: schema.menuItem.id })
        .from(schema.menuItem)
        .where(eq(schema.menuItem.menuId, kp01Menu.id))
        .limit(1);

      if (existingItems.length === 0) {
        await db.insert(schema.menuItem).values([
          {
            menuId: kp01Menu.id,
            komponen: "nasi",
            nama: "Nasi Putih Pulen",
            deskripsi: "Beras lokal Kulon Progo",
            urutan: 1,
          },
          {
            menuId: kp01Menu.id,
            komponen: "sayur",
            nama: "Sayur Bening Bayam & Jagung",
            deskripsi: "Dimasak pagi tanpa pengawet",
            urutan: 2,
          },
          {
            menuId: kp01Menu.id,
            komponen: "lauk",
            nama: "Telur Semur Kecap & Tempe Goreng",
            deskripsi: "Sumber protein hewani dan nabati",
            urutan: 3,
          },
          {
            menuId: kp01Menu.id,
            komponen: "buah",
            nama: "Pisang Ambon",
            deskripsi: "Buah segar lokal",
            urutan: 4,
          },
          {
            menuId: kp01Menu.id,
            komponen: "lainnya",
            nama: "Susu UHT Tanpa Gula",
            deskripsi: "Kemasan kotak 125ml",
            urutan: 5,
          },
        ]);
      }
    }

    const kp01Paud = penerimaMap.get("KP-01-PAUD");
    const totalPorsiKp01 =
      kp01Sch.jumlahPenerima +
      kp01Pos.jumlahPenerima +
      (kp01Paud?.jumlahPenerima ?? 0);

    await db
      .insert(schema.batch)
      .values({
        sppgId: kp01.id,
        tanggalMasak: todayWib,
        kodeBatch: "B-KP01-001",
        menuId: kp01Menu?.id ?? null,
        jumlahPorsi: totalPorsiKp01,
        perluPerhatian: false,
        dibuatOleh: sppgKp01User.id,
      })
      .onConflictDoNothing();

    console.log(
      JSON.stringify({
        event: "seed_done",
        tanggal_wib: todayWib,
        sppg_count: allSppg.length,
        penerima_count: allPenerima.length,
        pengguna_count: allPengguna.length,
      }),
    );
  } finally {
    await client.end();
  }
}

seed().catch((err) => {
  console.error("Seed gagal:", err);
  process.exit(1);
});
