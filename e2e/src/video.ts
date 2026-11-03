import { test as base, expect, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { BASE_URL } from "./demo.config";

/**
 * Fixture que garantiza UN video por archivo de prueba, con nombre estático y a salvo.
 *
 * Dos decisiones que parecen contradecir el pedido, pero son la razón por la que los
 * videos se perdían:
 *
 * 1. `video: "retain-on-failure"` no sirve para una defensa: si la prueba PASA (que es
 *    el objetivo) Playwright descarta el video. Acá se graba siempre.
 * 2. Copiar desde `test.afterEach` tampoco funciona: el contexto se cierra DESPUÉS de
 *    los hooks, así que en el afterEach el .webm todavía no está finalizado y
 *    `testInfo.video.path()` lanza "Video is not finished". El lugar correcto es el
 *    teardown de un fixture dueño del contexto — que es lo que hace `pagina`.
 *
 * Tercera trampa, la que borró las demostraciones: el `outputDir` de Playwright se
 * VACÍA al comienzo de cada corrida. Si los videos está vivieran ahí, correr `02`
 * borraría el video de `01`. Por eso playwright.config.ts mueve el outputDir a
 * `test-results/` y estos videos se escriben en `demo-videos/`, que la corrida no toca.
 */
type Opciones = { videoDestino: string };

const CARPETA_PROTEGIDA = join(process.cwd(), "demo-videos");

/* `videoDestino` se declara como opción dentro del MISMO type argument (así lo muestra
   la doc de Playwright en test.d.ts:6854): si se pasa como segundo parámetro
   (`extend<Args, Options>`) TS lo interpreta como fixture de worker y `option: true`
   termina en `never`. */
export const test = base.extend<Opciones & { pagina: Page }>({
  /** Opción por archivo: test.use({ videoDestino: "01-Administrador-Backups" }). */
  videoDestino: ["", { option: true }],

  pagina: async ({ browser, videoDestino }, use, testInfo) => {
    mkdirSync(CARPETA_PROTEGIDA, { recursive: true });
    const contexto = await browser.newContext({
      baseURL: BASE_URL,
      viewport: { width: 1920, height: 1080 },
      locale: "es-BO",
      timezoneId: "America/La_Paz",
      recordVideo: { dir: testInfo.outputDir, size: { width: 1920, height: 1080 } },
    });
    const page = await contexto.newPage();
    page.setDefaultTimeout(15_000);

    try {
      await use(page);
    } finally {
      const video = page.video();
      await contexto.close();
      if (video) {
        const destino = join(CARPETA_PROTEGIDA, `${videoDestino || testInfo.title}.webm`);
        await video.saveAs(destino);
        await testInfo.attach("video protegido", { path: destino, contentType: "video/webm" });
        console.log(`   🎬 video a salvo → demo-videos/${videoDestino || testInfo.title}.webm`);
      }
    }
  },
});

export { expect };
