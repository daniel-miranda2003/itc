import { defineConfig } from "@playwright/test";
import { BASE_URL, SLOW_MO } from "./src/demo.config";

/**
 * Configuración pensada para GRABAR la defensa, no para CI:
 *  - un solo worker y orden serial: los actos comparten estado del dominio
 *    (la matrícula del acto 2 la consume el docente del 3 y el modelo del 4)
 *  - headless false + 1920x1080 + slowMo para que el movimiento de mouse se vea
 *  - video por prueba, formato listo para editar
 */
export default defineConfig({
  testDir: ".",
  /* Los 4 archivos numerados graban en paralelo-cero y en serie, cada uno con su
     propio video protegido (ver src/video.ts). demo-defensa.spec.ts es la versión
     integral de 4 fases y se mantiene seleccionable con `npm run demo`. */
  testMatch: [
    "01-admin.spec.ts",
    "02-secretaria.spec.ts",
    "03-docente.spec.ts",
    "04-gerente-ml.spec.ts",
    "demo-defensa.spec.ts",
  ],
  timeout: 10 * 60 * 1000,
  expect: { timeout: 30_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  /* outputDir NUNCA puede ser demo-videos: Playwright borra el outputDir al inicio de
     cada corrida y así fue como se perdieron los videos del Administrador y la
     Secretaría. Los videos definitivos viven en demo-videos/ y los escribe
     src/video.ts con saveAs(); aquí solo caen trazas, capturas de fallo y los videos
     temporales de cada prueba. */
  outputDir: "test-results",

  globalSetup: "./src/preflight.ts",

  use: {
    baseURL: BASE_URL,
    headless: false,
    viewport: { width: 1920, height: 1080 },
    trace: "retain-on-failure",
    video: { mode: "on", size: { width: 1920, height: 1080 } },
    screenshot: "only-on-failure",
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    locale: "es-BO",
    timezoneId: "America/La_Paz",
  },

  projects: [
    {
      name: "demo",
      use: {
        launchOptions: {
          slowMo: SLOW_MO,
          args: [
            "--window-size=1920,1080",
            // Evita que Chrome reduzca el framerate del canvas de ECharts al grabar.
            "--disable-gpu-vsync",
            "--start-maximized",
          ],
        },
      },
    },
  ],
});
