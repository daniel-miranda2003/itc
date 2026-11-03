/**
 * Controlador de la app Flutter Web para Playwright.
 *
 * ---------------------------------------------------------------------------
 * Cómo levantar el servidor que Playwright engancha (Fase 4)
 * ---------------------------------------------------------------------------
 *   1) cd mobile && flutter build web
 *      (NO usar --web-renderer: Flutter lo eliminó en 3.29+; en 3.44 el build
 *       termina en CanvasKit y el `<canvas>` vive dentro del shadow root de
 *       `<flt-glass-pane>`, así que document.querySelector no lo ve.)
 *   2) cd e2e && npm run flutter:serve        → http://localhost:5000
 *      (src/serve-flutter-web.ts: estático sin dependencias, MIME .wasm correcto
 *       y Cache-Control no-store para que un rebuild se vea al instante.)
 *   3) La API debe seguir en :3000 con NODE_ENV=development: api_config.dart:12-13
 *      resuelve http://localhost:3000/api cuando kIsWeb y server/src/app.ts:26-40
 *      abre CORS a cualquier origen localhost:* en desarrollo. No hace falta
 *      --dart-define=API_BASE_URL.
 *
 * ---------------------------------------------------------------------------
 * Por qué se maneja así (todo medido, no supuesto)
 * ---------------------------------------------------------------------------
 * · El árbol `<flt-semantics>` NO existe por defecto: 0 nodos. Se activa clicando
 *   el `<flt-semantics-placeholder>` que el motor inserta en <body>
 *   (DesktopSemanticsEnabler mira event.target, no coordenadas) — de 0 a 35 nodos
 *   con texto real ("Bienvenido/a", "Notificaciones", "Alerta de Deserción").
 *   Por eso se usa un UA de escritorio con viewport 390x844: con UA móvil entra
 *   MobileSemanticsEnabler y exige un toque a <1 px del placeholder.
 * · La capa de semántica INTERCEPTA los clicks: sin neutralizarla el pointerdown
 *   llega a <flutter-view> pero el pointerup muere en un <flt-semantics> y Flutter
 *   abandona el gesto. Se corta con una hoja de estilos
 *   `flt-semantics, flt-semantics * { pointer-events: none !important }`: el estilo
 *   en línea que escribía un MutationObserver no servía, porque Flutter reescribe el
 *   atributo style de esos nodos en cada frame y sólo un !important de hoja gana.
 * · CON la semántica encendida el toque ya NO enfoca un campo de texto (sin ella sí:
 *   activeElement=INPUT y page.keyboard.type funciona, pero la pantalla queda ciega).
 *   El <input> de semántica está disabled y es intocable para Playwright (fill/click
 *   dan TimeoutError). La vía que funciona, medida: toque real en el campo para armar
 *   el modo edición + `el.value = ...; el.dispatchEvent(new Event("input"))` sobre ese
 *   <input>. El texto sube al TextEditingController, el canvas lo pinta y el
 *   placeholder desaparece del árbol: esa es la aserción de escribirFlutter().
 * · Nada de flechas con nombre dentro de page.evaluate: esbuild inyecta `__name()`
 *   y revienta en la página ("ReferenceError: __name is not defined"). Se usan
 *   addScriptTag con JS crudo o bucles planos.
 */
import type { Page } from "@playwright/test";
import { MOVIL } from "./demo.config";

const ESPERA_FRAME = 5_000;

/** Carga el build y espera el primer frame real (canvas con tamaño de layout). */
export async function abrirFlutter(page: Page, url: string): Promise<void> {
  await page.addInitScript(() => {
    /* shared_preferences_web guarda con prefijo "flutter." y json.encode del valor
       (storage_service.dart:22): sin esta clave la app arranca en /onboarding. */
    localStorage.setItem("flutter.onboarding_seen", "true");
    localStorage.setItem("flutter.app_language", '"es"');
  });

  let ancho = 0;
  for (let intento = 1; intento <= 3 && ancho === 0; intento++) {
    await page.goto(url, { waitUntil: "load", timeout: 45_000 });
    for (let i = 0; i < 8 && ancho === 0; i++) {
      await page.waitForTimeout(ESPERA_FRAME);
      /* El locator atraviesa el shadow root; un selector CSS plano no. */
      const caja = await page.locator("flt-glass-pane canvas").first().boundingBox().catch(() => null);
      ancho = caja && caja.width > 100 ? caja.width : 0;
    }
    if (ancho === 0) console.log(`   · Flutter sin primer frame (intento ${intento}), recargando`);
  }
  if (ancho === 0) {
    throw new Error(
      "El build de Flutter Web no pinta. Verifica `flutter build web`, `npm run flutter:serve` " +
        "y que haya salida a fonts.gstatic.com (google_fonts) y www.gstatic.com (firebase_core_web).",
    );
  }
  /* splash_view.dart:59 tarda 2600 ms antes de navegar a /login. */
  await page.waitForTimeout(3_500);
}

/** Enciende el árbol de accesibilidad y deja de que estorbe a los toques. */
export async function activarSemantica(page: Page): Promise<void> {
  await page.evaluate(() => (document.querySelector("flt-semantics-placeholder") as HTMLElement)?.click());

  let nodos = 0;
  for (let i = 0; i < 12 && nodos === 0; i++) {
    await page.waitForTimeout(500);
    nodos = await page.locator("flt-semantics").count();
  }
  if (nodos === 0) throw new Error("El placeholder de semántica no activó el árbol <flt-semantics>.");

  /* El overlay de semántica queda POR ENCIMA del canvas y se traga los toques: si no
     se neutraliza, el pointerdown llega a <flutter-view> pero el pointerup muere en un
     <flt-semantics> y Flutter abandona el gesto (el campo nunca enfoca).
     No basta con escribir style.pointerEvents en cada nodo: Flutter reescribe el
     atributo style de los flt-semantics en cada frame y borra el nuestro. Una regla
     !important en una hoja de estilos gana a ese estilo en línea y cubre además los
     nodos que aparezcan después, sin MutationObserver ni carrera. */
  await page.addStyleTag({
    content: "flt-semantics, flt-semantics * { pointer-events: none !important; }",
  });
}

/** Textos legibles de la pantalla actual, en orden de DOM y sin duplicados anidados. */
export async function textosFlutter(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const vistos = new Set<string>();
    const salida: string[] = [];
    document.querySelectorAll("flt-semantics").forEach(function (n) {
      const t = (n.textContent ?? "").replace(/\s+/g, " ").trim();
      if (!t || t.length > 140 || vistos.has(t)) return;
      vistos.add(t);
      salida.push(t);
    });
    return salida;
  });
}

/** Centro en CSS-pixels del nodo de semántica MÁS ESPECÍFICO que coincide. */
export async function puntoFlutter(page: Page, texto: RegExp): Promise<{ x: number; y: number } | null> {
  return page.evaluate((source: string) => {
    const re = new RegExp(source, "i");
    let x = -1;
    let y = -1;
    let area = Infinity;
    document.querySelectorAll("flt-semantics").forEach(function (n) {
      const t = (n.textContent ?? "").replace(/\s+/g, " ").trim();
      if (!re.test(t)) return;
      const r = n.getBoundingClientRect();
      if (r.width < 6 || r.height < 6) return;
      const a = r.width * r.height;
      if (a < area) {
        area = a;
        x = Math.round(r.x + r.width / 2);
        y = Math.round(r.y + r.height / 2);
      }
    });
    return x < 0 ? null : { x, y };
  }, texto.source);
}

export async function esperarTextoFlutter(page: Page, texto: RegExp, ms = 25_000): Promise<void> {
  const limite = Date.now() + ms;
  let vistos: string[] = [];
  while (Date.now() < limite) {
    vistos = await textosFlutter(page);
    if (vistos.some((t) => texto.test(t))) return;
    await page.waitForTimeout(700);
  }
  throw new Error(`La app móvil nunca mostró ${texto}. Pantalla: ${JSON.stringify(vistos.slice(0, 12))}`);
}

/** Toca por texto (semántica localiza, el canvas recibe el golpe). */
export async function tocarTexto(page: Page, texto: RegExp, respaldo?: { x: number; y: number }): Promise<void> {
  const p = (await puntoFlutter(page, texto)) ?? respaldo;
  if (!p) {
    throw new Error(`Ningún nodo de semántica coincide con ${texto}. Pantalla: ${JSON.stringify((await textosFlutter(page)).slice(0, 12))}`);
  }
  await page.mouse.click(p.x, p.y, { delay: 90 });
}

/** Toca por coordenada fija (iconos sin etiqueta: la barra flotante). */
export async function tocarCoordenada(page: Page, x: number, y: number): Promise<void> {
  await page.mouse.click(x, y, { delay: 90 });
}

/**
 * Escribe en un ShadInput con la semántica ENCENDIDA. Medido en este proyecto:
 *
 * 1. Con el árbol de accesibilidad activo, el toque ya NO enfoca el campo: Flutter
 *    delega la edición en su propio <input> de semántica y `document.activeElement`
 *    se queda en <flutter-view>. Sin semántica el tap sí enfoca (activeElement=INPUT
 *    y page.keyboard.type funciona), pero entonces no hay forma de leer la pantalla.
 * 2. Ese <input> está `disabled` y con pointer-events:none, así que Playwright no
 *    puede ni click() ni fill() sobre él (TimeoutError de acción).
 * 3. Lo que sí funciona, y es lo que usa un lector de pantalla de verdad:
 *      a) un TOQUE real en el campo (golpe al canvas, que pasa por <flutter-view>)
 *         pone el editable en modo edición;
 *      b) escribir en el value del <input> de semántica y despachar un Event("input")
 *         sube el texto al TextEditingController: el canvas lo pinta y el placeholder
 *         desaparece del árbol, que es la aserción funcional.
 * Se hace de a un carácter para que el video muestre el tecleo.
 */
export async function escribirFlutter(page: Page, texto: RegExp, valor: string, respaldo?: { x: number; y: number }): Promise<void> {
  const p = (await puntoFlutter(page, texto)) ?? respaldo;
  if (!p) {
    throw new Error(`Ningún nodo de semántica coincide con ${texto} y no hay coordenadas de respaldo.`);
  }
  await tocarCoordenada(page, p.x, p.y);
  await page.waitForTimeout(600);

  /* El campo editable más cercano al punto tocado (los inputs de semántica viven en
     el nodo del field, no en el de la etiqueta). */
  const indice = await page.evaluate((centro: { x: number; y: number }) => {
    const nodos = Array.prototype.slice.call(
      document.querySelectorAll("flt-semantics input, flt-semantics textarea"),
    ) as HTMLElement[];
    let mejor = -1;
    let distancia = Infinity;
    nodos.forEach(function (n, i) {
      const r = n.getBoundingClientRect();
      const d = Math.abs(r.y + r.height / 2 - centro.y) + Math.abs(r.x + r.width / 2 - centro.x);
      if (d < distancia) {
        distancia = d;
        mejor = i;
      }
    });
    return mejor;
  }, p);
  if (indice < 0) throw new Error(`La semántica no expuso ningún <input> editable para ${texto}.`);

  for (let n = 1; n <= valor.length; n++) {
    await page.evaluate((par: { i: number; v: string }) => {
      const el = document.querySelectorAll(
        "flt-semantics input, flt-semantics textarea",
      )[par.i] as HTMLInputElement;
      el.value = par.v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, { i: indice, v: valor.slice(0, n) });
    await page.waitForTimeout(70);
  }
  await page.waitForTimeout(500);

  /* Aserción funcional: mientras el controller tenga texto, ShadInput deja de pintar
     el placeholder y el nodo correspondiente desaparece del árbol de semántica. */
  if ((await textosFlutter(page)).some((t) => texto.test(t))) {
    throw new Error(
      `El tecleo en ${texto} no llegó al controller de Flutter (el placeholder sigue en pantalla). ` +
        "¿El toque no armó el modo edición? Probar con las coordenadas de respaldo de LOGIN_MOVIL.",
    );
  }
}

/** Código MFA: el bottom sheet pone 6 ShadInputOTPSlot, cada uno con su <input> de
 *  semántica. Se arma el modo edición con un toque en el primero y se despacha un
 *  carácter por slot (la misma vía que escribirFlutter). */
export async function escribirOtp(page: Page, codigo: string): Promise<void> {
  const cajas = await page.evaluate(
    (digitos: number) => {
      const salida: Array<{ x: number; y: number }> = [];
      const nodos = Array.prototype.slice.call(
        document.querySelectorAll("flt-semantics input, flt-semantics textarea"),
      ) as HTMLElement[];
      nodos.slice(0, digitos).forEach(function (n) {
        const r = n.getBoundingClientRect();
        salida.push({ x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) });
      });
      return salida;
    },
    codigo.length,
  );
  if (cajas.length < codigo.length) {
    throw new Error(`La semántica expuso ${cajas.length} cajas OTP, se esperaban ${codigo.length}.`);
  }
  await tocarCoordenada(page, cajas[0].x, cajas[0].y);
  await page.waitForTimeout(600);
  for (let i = 0; i < codigo.length; i++) {
    await page.evaluate((par: { i: number; v: string }) => {
      const el = document.querySelectorAll(
        "flt-semantics input, flt-semantics textarea",
      )[par.i] as HTMLInputElement;
      el.value = par.v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, { i, v: codigo[i] });
    await page.waitForTimeout(90);
  }
  await page.waitForTimeout(400);
}

/** Captura de la pantalla móvil dentro de la carpeta del acto. */
export async function capturarMovil(page: Page, nombre: string): Promise<void> {
  await page.screenshot({ path: `demo-videos/${nombre}.png` });
}

export { MOVIL };
