import { expect, test, type Page } from "@playwright/test";

// Isi menunya dari src/mocks/menu.ts. Kalau nanti sudah pakai API asli,
// sesuaikan lagi dengan data seed.

// Tombol harinya bernama "Sen 28", "Sel 29", dst. Tanggalnya ganti terus,
// jadi dicari dari nama harinya aja.
function dayButton(page: Page, day: string) {
  return page.getByRole("button", { name: new RegExp(`^${day}`) });
}

test.beforeEach(async ({ page }) => {
  await page.goto("/menu");
  // tunggu datanya masuk dulu, baru halamannya bisa diklik
  await expect(page.getByText("Memuat menu...")).toBeHidden();
});

test("nampilin menu dan alergen", async ({ page }) => {
  await dayButton(page, "Jum").click();

  await expect(dayButton(page, "Jum")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Ayam goreng tepung")).toBeVisible();
  await expect(page.getByText("Mengandung alergen")).toBeVisible();
  await expect(page.getByText("telur", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Siswa alergi telur/gluten disarankan"),
  ).toBeVisible();
});

test("ganti hari, menunya ikut ganti", async ({ page }) => {
  await dayButton(page, "Sen").click();
  await expect(page.getByText("Ikan bumbu kuning")).toBeVisible();

  await dayButton(page, "Sab").click();
  await expect(page.getByText("Telur balado")).toBeVisible();
  await expect(page.getByText("Ikan bumbu kuning")).toBeHidden();
});

test("alergen kosong ditulis belum ada info, bukan tidak ada alergen", async ({
  page,
}) => {
  await dayButton(page, "Sel").click();

  await expect(page.getByText("Belum ada informasi alergen")).toBeVisible();
  await expect(page.getByText("Mengandung alergen")).toBeHidden();
});

test("hari yang belum diisi nampilin pesan kosong", async ({ page }) => {
  await dayButton(page, "Rab").click();
  await expect(page.getByText("Belum ada menu")).toBeVisible();
});

test("ganti SPPG", async ({ page }) => {
  await dayButton(page, "Sen").click();
  await expect(page.getByText("Ikan bumbu kuning")).toBeVisible();

  await page.getByLabel("Pilih SPPG").selectOption("SPPG Temon 02");

  await expect(page.getByText("Belum ada menu")).toBeVisible();
  await expect(page.getByText("Ikan bumbu kuning")).toBeHidden();
});

test("halaman nggak melebar di HP kecil", async ({ page }) => {
  await dayButton(page, "Jum").click();

  const isTooWide = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(isTooWide).toBe(false);
});
