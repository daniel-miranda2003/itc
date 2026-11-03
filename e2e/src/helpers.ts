import { Page, expect, APIRequestContext } from "@playwright/test";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { ACTORES, PASSWORD, API_URL, BASE_URL } from "./demo.config";

/** Timeout por defecto para respuestas de API (el axios del cliente usa 10 s). */
const T = 30_000;

/* ------------------------------------------------------------------ *
 * Estado compartido entre actos
 * La matrícula creada por la secretaria debe poder encontrarse luego por
 * el docente, el modelo y la app del estudiante: se anota aquí.
 * ------------------------------------------------------------------ */

const ARCHIVO_ESTADO = join(dirname(fileURLToPath(import.meta.url)), ".demo-state.json");

export function anotar(clave: string, valor: unknown): void {
  const actual = existsSync(ARCHIVO_ESTADO) ? JSON.parse(readFileSync(ARCHIVO_ESTADO, "utf-8")) : {};
  actual[clave] = valor;
  writeFileSync(ARCHIVO_ESTADO, JSON.stringify(actual, null, 2), "utf-8");
  console.log(`   ◆ ${clave} = ${JSON.stringify(valor)}`);
}

export function leer<T = any>(clave: string): T {
  const actual = existsSync(ARCHIVO_ESTADO) ? JSON.parse(readFileSync(ARCHIVO_ESTADO, "utf-8")) : {};
  if (!(clave in actual)) throw new Error(`Falta "${clave}" en .demo-state.json (¿se saltó un acto?)`);
  return actual[clave] as T;
}

/* ------------------------------------------------------------------ *
 * Ritmo de la demostración
 * ------------------------------------------------------------------ */

export async function pausa(ms = 900): Promise<void> {
  await new Promise((r) => setTimeout(r, ms));
}

/** Pausa narrativa: deja leer el dato en pantalla durante la grabación. */
export async function beat(page: Page, texto: string, ms = 2000): Promise<void> {
  console.log(`   ▶ ${texto}`);
  await page.waitForTimeout(ms);
}

/** Foto fija de un hito, fuera del outputDir de Playwright (que se vacía en cada
 *  corrida): demo-videos/<nombre>.png sobrevive a las corridas siguientes. */
export async function capturar(page: Page, nombre: string): Promise<void> {
  await page.screenshot({ path: join(process.cwd(), "demo-videos", `${nombre}.png`) });
}

/**
 * Barrido con rueda real del mouse sobre <main> (MainLayout.vue:612 es el
 * contenedor con overflow-y-auto, así que window.scrollBy no serviría).
 * Baja en pasos cortos y sube rápido: los canvas de ECharts se re-pintan y el
 * video registra los gráficos en movimiento.
 */
export async function recorrer(
  page: Page,
  pasos = 6,
  delta = 240,
  ms = 550,
  x = 1100,
): Promise<void> {
  await page.mouse.move(x, 540);
  for (let i = 0; i < pasos; i++) {
    await page.mouse.wheel(0, delta);
    await pausa(ms);
  }
  await page.mouse.wheel(0, -delta * pasos);
  await pausa(400);
}

/* La primera navegación de cada corrida puede tardar más de 15 s: Vite compila el
   módulo on-demand y el navegador aún no tiene el bundle de Login/Router. Se reintenta
   una vez con holgura en lugar de tirar toda la grabación. */
export async function ir(page: Page, ruta: string): Promise<void> {
  const url = `${BASE_URL}${ruta}`;
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30_000 });
  } catch {
    await page.waitForTimeout(1500);
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
  }
  await page.waitForLoadState("networkidle").catch(() => {});
}

/* ------------------------------------------------------------------ *
 * LOGIN
 * La sesión viaja en una cookie httpOnly `jwt` (auth.controller.ts:40-46),
 * no en localStorage: hay que autenticarse por interfaz o con storageState
 * capturado tras un login real. Sembrar tokenTemporal no funciona.
 * ------------------------------------------------------------------ */

export async function iniciarSesion(page: Page, claveRol: keyof typeof ACTORES): Promise<void> {
  const { correo } = ACTORES[claveRol];
  await ir(page, "/login");

  await page.locator("#email").fill(correo);
  /* `<Password id="password">` pone el id en el DIV raíz (LoginView.vue:90): el
     input real es un descendiente, y fill() sobre el div lanza
     "Element is not an <input>". */
  await page.locator("#password").locator("input").first().fill(PASSWORD);
  await page.getByRole("button", { name: "Iniciar Sesión" }).click();

  /* Dos desenlaces posibles y en orden impredecible:
     - sesión directa -> la SPA navega fuera de /login
     - requiereSetup  -> el form pasa a step 'setup' (useAuth.ts:39-48) porque los
       14 docentes sembrados nacen con contrasenaCambiadaEn = NULL
       (data/04_docentes_usuarios.py no lo escribe; 15_reset_passwords.py solo toca
       estudiantes). Se espera CUALIQUIERA aparezca primero: un isVisible con
       ventana corta veía el botón cuando ya era tarde y el login se colgaba. */
  const botonSetup = page.getByRole("button", { name: "Completar configuración" });
  const haySetup = botonSetup
    .waitFor({ state: "visible", timeout: 20_000 })
    .then(() => "setup" as const)
    .catch(() => null);
  const haySesion = page
    .waitForURL((u) => !u.pathname.includes("login"), { timeout: 20_000 })
    .then(() => "sesion" as const)
    .catch(() => null);
  /* step 'mfa': InputOtp de 6 dígitos (LoginView.vue:117). Nadie del seed lo trae
     activo, pero si se enciende hay que decirlo en vez de esperar el timeout. */
  const hayMfa = page
    .getByText("Verificación en dos pasos")
    .waitFor({ state: "visible", timeout: 20_000 })
    .then(() => "mfa" as const)
    .catch(() => null);

  const desenlace = await Promise.race([haySetup, haySesion, hayMfa]);
  if (desenlace === "setup") {
    console.log("   ▶ Cambio de contraseña obligatorio: se completa el setup");
    await page.locator("#setupPassword").locator("input").first().fill(PASSWORD);
    await botonSetup.click();
    await page.waitForURL((u) => !u.pathname.includes("login"), { timeout: 20_000 });
  } else if (desenlace === "mfa") {
    throw new Error(`${correo} tiene MFA activo: desactívalo para poder grabar la defensa`);
  } else if (desenlace !== "sesion") {
    const aviso = await page.locator(".p-toast-message").first().innerText().catch(() => "");
    throw new Error(
      `Login de ${claveRol} (${correo}) no avanzó. ${aviso || "Revisa PASSWORD/DEMO_DOCENTE y que el usuario exista."}`,
    );
  }

  await beat(page, `Sesión iniciada como ${claveRol}`, 1400);
}

/* ------------------------------------------------------------------ *
 * PRIMEVUE 4.5.5 — clases verificadas inspeccionando la app en ejecución
 *   Select      .p-select  ->  .p-select-overlay > ul.p-select-list > li.p-select-option[role=option]
 *               (los overlays se teletransportan a <body>: nunca scopear dentro del campo)
 *   DatePicker  .p-datepicker-panel > .p-datepicker-header
 *                 .p-datepicker-prev-button · .p-datepicker-select-month
 *                 .p-datepicker-select-year · .p-datepicker-next-button
 *               td.p-datepicker-day-cell[aria-label="<dia>"]:not(.p-datepicker-other-month)
 *   Toast       .p-toast-message
 * ------------------------------------------------------------------ */

/**
 * Localiza el `.p-select` de una etiqueta visible.
 *
 * El ancla SIEMPRE es el <label>: buscar `//*[contains(text(),"Programa")]` sin más
 * también atrapa el link "Programas" del sidebar, cuyo `following::div.p-select[1]`
 * es el Select de Gestión -> el smoke lo demostró abriendo el overlay equivocado.
 *
 * Dos maquetados conviven en el código y hay que cubrir ambos:
 *   - label envoltorio -> PrediccionView.vue:301-316 `<label><span>Programa</span><Select/></label>`
 *   - label hermano    -> PasoMatricula.vue:172-177 `<div><label>Curso *</label><Select/></div>`
 * Como los dos candidatos nacen del MISMO label, `.first()` por orden de documento
 * pica el descendiente cuando existe y el siguiente cuando no.
 * Los `*` de los obligatorios van dentro de un <span>, por eso `^etiqueta` y no `===`.
 */
function selectPorEtiqueta(page: Page, etiqueta: string) {
  const patron = new RegExp(`^\\s*${etiqueta.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i");
  const label = page.locator("label").filter({ hasText: patron }).first();
  return label
    .locator("div.p-select")
    .first()
    .or(
      label.locator(
        'xpath=following::div[contains(concat(" ", normalize-space(@class), " "), " p-select ")][1]',
      ),
    )
    .first();
}

/** Texto que el Select muestra hoy (valor elegido o placeholder). */
export async function textoSelect(page: Page, etiqueta: string): Promise<string> {
  return (await selectPorEtiqueta(page, etiqueta).locator(".p-select-label").first().innerText()).trim();
}

/**
 * Elige la opción solo si todavía no está elegida.
 * PrimeVue NO emite `update:modelValue` al re-pulsar el valor vigente
 * (select/index.mjs:923 -> writeValue -> if isChangedValue): tocar "Gestión
 * académica" cuando el view ya la preseleccionó en onMounted (PrediccionView.vue:95)
 * no dispara GET /programas-prediccion y el waitForResponse muere de viejo.
 */
export async function elegirOpcionSiNo(
  page: Page,
  etiqueta: string,
  opcion: string,
  alEsperar?: RegExp,
): Promise<void> {
  const actual = await textoSelect(page, etiqueta);
  if (actual.localeCompare(opcion, "es", { sensitivity: "base" }) === 0) {
    console.log(`   ▶ "${etiqueta}" ya está en "${actual}": no se vuelve a seleccionar`);
    return;
  }
  await elegirOpcion(page, etiqueta, opcion, alEsperar);
}

/**
 * Abre un Select, elige una opción y espera la respuesta que dispara la cascade.
 * `alEsperar` se arma ANTES del click: si se espera después, la respuesta ya
 * voló y waitForResponse cuelga (causa típica de clics prematuros).
 */
export async function elegirOpcion(
  page: Page,
  etiqueta: string,
  opcion: string,
  alEsperar?: RegExp,
): Promise<void> {
  const campo = selectPorEtiqueta(page, etiqueta);
  await expect(campo, `Select "${etiqueta}" no encontrado`).toBeVisible({ timeout: T });

  const espera = alEsperar
    ? page.waitForResponse((r) => alEsperar.test(r.url()) && r.status() < 400, { timeout: T })
    : null;

  await campo.click();
  const overlay = page.locator(".p-select-overlay").last();
  await overlay.waitFor({ state: "visible", timeout: 10_000 });

  const item = overlay.locator(".p-select-option").filter({ hasText: opcion }).first();
  await expect(item, `La opción "${opcion}" no está en "${etiqueta}"`).toBeVisible({ timeout: 10_000 });
  await item.click();

  if (espera) await espera;
  await overlay.waitFor({ state: "hidden", timeout: 10_000 }).catch(() => {});
  await pausa(500);
}

/** Para Selects con `filter` (cursos, paralelos): teclea y elige. */
export async function buscarEnSelect(
  page: Page,
  etiqueta: string,
  texto: string,
  alEsperar?: RegExp,
): Promise<void> {
  const campo = selectPorEtiqueta(page, etiqueta);
  await expect(campo).toBeVisible({ timeout: T });

  const espera = alEsperar
    ? page.waitForResponse((r) => alEsperar.test(r.url()) && r.status() < 400, { timeout: T })
    : null;

  await campo.click();
  const overlay = page.locator(".p-select-overlay").last();
  await overlay.waitFor({ state: "visible", timeout: 10_000 });
  await overlay.locator(".p-select-filter").fill(texto);
  await pausa(700);
  await overlay.locator(".p-select-option").filter({ hasText: texto }).first().click();

  if (espera) await espera;
  await pausa(500);
}

/**
 * Navega el DatePicker hasta `iso` y pulsa el día.
 * Ojo: maxDate = hoy en /docente/asistencias, así que solo sirven fechas pasadas
 * que además sean día de cursada, estén en la vigencia del curso y no sean feriado.
 */
export async function elegirFecha(page: Page, iso: string): Promise<void> {
  const [anio, mes, dia] = iso.split("-").map(Number);
  const panel = page.locator(".p-datepicker-panel").first();
  await panel.waitFor({ state: "visible", timeout: 10_000 });

  const meses = Array.from({ length: 12 }, (_, i) =>
    new Intl.DateTimeFormat("es", { month: "long" }).format(new Date(2000, i, 1)),
  );

  for (let i = 0; i < 300; i++) {
    const anioVisto = Number(await panel.locator(".p-datepicker-select-year").innerText());
    const mesVisto = (await panel.locator(".p-datepicker-select-month").innerText()).toLowerCase();
    const mesIdx = meses.findIndex((m) => m.toLowerCase() === mesVisto) + 1;
    if (!mesIdx) throw new Error(`Mes no reconocido en el header: "${mesVisto}"`);

    const delta = (anio - anioVisto) * 12 + (mes - mesIdx);
    if (delta === 0) break;

    await panel.locator(delta < 0 ? ".p-datepicker-prev-button" : ".p-datepicker-next-button").click();
    if (Math.abs(delta) > 6) await page.waitForTimeout(40);
  }

  /* El click real es el <span class="p-datepicker-day"> del <td aria-label="27">.
     Con showOtherMonths=false (default PV4) PrimeVue pinta los días de los meses
     vecinos como <td> VACÍOS: el aria-label coincide pero no tienen span pulsable,
     así que clicar el td "first" no selecciona nada y el waitForResponse cuelga. */
  const celda = panel
    .locator(`td.p-datepicker-day-cell[aria-label="${dia}"]:not(.p-datepicker-other-month)`)
    .locator("span")
    .first();
  await expect(celda, `El día ${iso} no es seleccionable en el calendario`).toBeVisible({ timeout: 10_000 });
  await celda.click();
}

/** Click en un botón por rol+nombre, con la respuesta que provoca ya siendo esperada. */
export async function clicBoton(page: Page, nombre: RegExp | string, alEsperar?: RegExp): Promise<void> {
  const boton = page.getByRole("button", { name: nombre }).last();
  await expect(boton, `Botón ${nombre} no está habilitado`).toBeEnabled({ timeout: T });

  const espera = alEsperar
    ? page.waitForResponse((r) => alEsperar.test(r.url()), { timeout: T })
    : null;

  await boton.click();
  if (espera) await espera;
}

/** El header del Dialog de PrimeVue es el ancla estable para localizarlo. */
export function dialogo(page: Page, titulo: string) {
  return page.locator(".p-dialog").filter({ hasText: titulo }).first();
}

/**
 * Botón de InputText localizado por su etiqueta hermana.
 * `following::input[1]` desde la <label> cae en el campo correcto: los ancestros que
 * también contienen el texto devuelven campos posteriores y `.first()` gana por orden
 * de documento.
 */
export function campoPorEtiqueta(page: Page, etiqueta: string) {
  return page
    .locator(`//*[contains(normalize-space(),"${etiqueta}")]/following::input[1]`)
    .first();
}

export async function escribirPorEtiqueta(page: Page, etiqueta: string, valor: string): Promise<void> {
  const campo = campoPorEtiqueta(page, etiqueta);
  await expect(campo, `Campo "${etiqueta}" no encontrado`).toBeVisible({ timeout: T });
  await campo.fill(valor);
}

/**
 * DatePicker con input (formato dd/mm/yy): se teclea en vez de navegar meses.
 * Navegar 264 meses con slowMo 800 tardaría más de 3 minutos en la fecha de nacimiento.
 * PV4 parsea "dd/mm/yy" con getNumber('y') de hasta 4 dígitos, así que el año
 * completo se lee bien; si el input no devuelve la fecha esperada se cae al calendario.
 */
export async function escribirFecha(
  page: Page,
  etiqueta: string,
  iso: string,
  porInput = true,
): Promise<void> {
  if (!porInput) return elegirFecha(page, iso);

  const esperado = `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
  /* Al re-formatear, PV4 aplica dateFormat="dd/mm/yy" => el año puede volver como "04". */
  const esperadoCorto = `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(2, 4)}`;
  const campo = page
    .locator(`//*[contains(normalize-space(),"${etiqueta}")]/following::input[1]`)
    .first();
  await expect(campo, `DatePicker "${etiqueta}" no encontrado`).toBeVisible({ timeout: T });
  await campo.click();
  await campo.fill(esperado);
  await campo.press("Enter");
  await pausa(400);

  const valor = (await campo.inputValue()).trim();
  if (valor !== esperado && valor !== esperadoCorto) {
    console.log(`   ▶ "${etiqueta}" quedó en "${valor}", se corrige con el calendario`);
    await campo.click();
    await elegirFecha(page, iso);
  }
}

/** PrimeVue ConfirmDialog: el botón accept es el último del pie (reject se renderiza antes). */
export async function confirmar(page: Page, header: RegExp): Promise<void> {
  const cuadro = page.locator(".p-confirmdialog").first();
  await expect(cuadro, `ConfirmDialog ${header} no apareció`).toBeVisible({ timeout: T });
  await expect(cuadro).toContainText(header, { timeout: T });
  await cuadro
    .locator(".p-confirmdialog-accept-button")
    .or(cuadro.locator(".p-dialog-footer button").last())
    .first()
    .click();
}

/** Fila de tabla (DataTable o <table>) que contiene un texto, p. ej. los apellidos. */
export function filaCon(page: Page, texto: RegExp | string) {
  return page.locator("tr").filter({ hasText: texto }).first();
}

export async function esperarToast(page: Page, texto: RegExp): Promise<void> {
  await expect(
    page.locator(".p-toast-message").filter({ hasText: texto }).first(),
    `Toast ${texto} no apareció`,
  ).toBeVisible({ timeout: T });
}

/* ------------------------------------------------------------------ *
 * Soporte API del Acto 4 / 5
 * ------------------------------------------------------------------ */

/**
 * La sesión NO vive en localStorage: el server la entrega como cookie httpOnly
 * `jwt` (auth.controller.ts:40-46). Para hacer llamadas API hermanas desde el
 * mismo actor (pollear el respaldo, leer predicciones) se extrae del contexto.
 */
export async function cookieJwt(page: Page): Promise<string> {
  const jwt = (await page.context().cookies()).find((c) => c.name === "jwt")?.value;
  if (!jwt) throw new Error("No hay cookie `jwt`: el login de este acto no terminó de sesionar");
  return `jwt=${jwt}`;
}

/**
 * La inferencia responde en ~1.4 s pero NO persiste: iforest publica a RabbitMQ
 * y el consumidor del server escribe (prediccion.consumer.ts). El view hace el
 * refetch inmediatamente, así que la tabla puede salir con datos viejos.
 * Esto hace polling hasta ver la versión de modelo pedida.
 */
export async function esperarVersionModelo(
  request: APIRequestContext,
  cookie: string,
  paraleloId: string,
  version: string,
  timeoutMs = 90_000,
): Promise<any[]> {
  const limite = Date.now() + timeoutMs;
  let ultimo: any[] = [];
  while (Date.now() < limite) {
    const res = await request.get(
      `${API_URL}/dashboard/predicciones-paralelo/${paraleloId}`,
      { headers: { Cookie: cookie } },
    );
    if (res.ok()) {
      ultimo = (await res.json()).data ?? [];
      if (ultimo.length && ultimo[0].versionModelo === version) return ultimo;
    }
    await pausa(1_500);
  }
  throw new Error(
    `El consumidor no persistió la versión ${version} en ${timeoutMs} ms ` +
      `(vista: ${ultimo[0]?.versionModelo ?? "sin filas"})`,
  );
}

export { PASSWORD, API_URL };
