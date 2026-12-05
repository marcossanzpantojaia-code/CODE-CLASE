import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT ?? 3000);
const baseURL = `http://localhost:${PORT}`;

/**
 * Proyecto «produccion»: corre tests/e2e/produccion/ contra un build de producción recién hecho (next build +
 * next start). Hace falta porque `next dev` no precarga las rutas de los enlaces y otras cosas solo pasan en
 * producción: así se colaban los avisos de precarga de las portadas de Premium en Inicio.
 * Para una pasada rápida sin él: E2E_SIN_PRODUCCION=1 npx playwright test …
 */
const conProduccion = !process.env.E2E_SIN_PRODUCCION;
const PORT_PRODUCCION = Number(process.env.PORT_PRODUCCION ?? PORT + 1);
const baseURLProduccion = `http://localhost:${PORT_PRODUCCION}`;
const SOLO_PRODUCCION = "**/produccion/**";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "escritorio",
      testIgnore: SOLO_PRODUCCION,
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    { name: "movil", testIgnore: SOLO_PRODUCCION, use: { ...devices["Pixel 7"] } },
    ...(conProduccion
      ? [
          {
            name: "produccion",
            testMatch: `${SOLO_PRODUCCION}/*.spec.ts`,
            use: {
              ...devices["Desktop Chrome"],
              viewport: { width: 1440, height: 900 },
              baseURL: baseURLProduccion,
            },
          },
        ]
      : []),
  ],
  webServer: [
    {
      command: `npm run dev -- --port ${PORT}`,
      url: baseURL,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    ...(conProduccion
      ? [
          {
            // Siempre un build nuevo: reutilizar un servidor ya abierto probaría un build viejo. Si el puerto está
            // ocupado, Playwright para y lo dice (se cambia con PORT_PRODUCCION).
            command: `npm run build && npm run start -- --port ${PORT_PRODUCCION}`,
            url: baseURLProduccion,
            reuseExistingServer: false,
            timeout: 300_000,
          },
        ]
      : []),
  ],
});
