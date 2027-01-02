import { defineConfig, devices } from "@playwright/test";

const url = "http://localhost:3000";

// Tes lewat browser beneran. Jalankan: npm run test:e2e
export default defineConfig({
  testDir: "./tests/e2e",
  // *.test.ts punyanya Vitest, jadi tes browser pakai *.spec.ts
  testMatch: "*.spec.ts",
  // test.only yang kelupaan dihapus bikin CI gagal
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  use: {
    baseURL: url,
    // kalau tes gagal, screenshot-nya ada di folder test-results
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "hp-android",
      use: {
        ...devices["Pixel 5"],
        // disamakan dengan HP layar kecil
        viewport: { width: 360, height: 740 },
        // pakai Chrome yang sudah terpasang, jadi nggak perlu download lagi
        channel: "chrome",
      },
    },
  ],
  webServer: {
    command: "npm run dev",
    url: `${url}/menu`,
    timeout: 60_000,
    // kalau "npm run dev" sudah jalan, pakai yang itu
    reuseExistingServer: !process.env.CI,
  },
});
