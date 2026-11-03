import { test, expect, type Page } from "@playwright/test";
import {
  ACTORES,
  ALCANCE,
  APP_ESTUDIANTE,
  ESTUDIANTE_DEMO,
  GESTION,
  LOGIN_MOVIL,
  MOBILE_WEB_URL,
  MOVIL,
  NAV_MOVIL,
  TIEMPOS,
} from "./src/demo.config";
import {
  anotar,
  beat,
  buscarEnSelect,
  clicBoton,
  confirmar,
  cookieJwt,
  dialogo,
  elegirFecha,
  elegirOpcion,
  elegirOpcionSiNo,
  esperarToast,
  esperarVersionModelo,
  filaCon,
  ir,
  iniciarSesion,
  pausa,
  recorrer,
} from "./src/helpers";
import {
  abrirFlutter,
  activarSemantica,
  capturarMovil,
  escribirFlutter,
  escribirOtp,
  esperarTextoFlutter,
  puntoFlutter,
  textosFlutter,
  tocarCoordenada,
  tocarTexto,
} from "./src/flutter";

/**
 * HAPPY PATH DE LA DEFENSA — 4 fases, un actor por fase, grabado en video.
 *
 *   Fase 1  Administrador  /inicio          el escenario ya centralizado        ~3 min
 *   Fase 2  Docente        /docente/*       3 faltas + nota reprobatoria        ~4 min
 *   Fase 3  Gerente        /predicciones    Isolation Forest + SHAP + alerta    ~8 min
 *   Fase 4  Estudiante     Flutter Web      la alerta en el teléfono            ~5 min
 *
 * Serial por construcción: las faltas y la nota de la Fase 2 son 2 de las 14 variables
 * que el modelo lee en la Fase 3, y la alerta que la Fase 3 despacha es la notificación
 * que la Fase 4 abre. Cada fase recibe un BrowserContext nuevo del fixture: la sesión
 * viaja en la cookie httpOnly `jwt` (auth.controller.ts:40-46), así que contexto nuevo
 * = cookie nueva y sin arrastrar el localStorage de Pinia del rol anterior.
 *
 * La Fase 4 NO usa el `page` del fixture: abre su propio contexto en 390x844 con
 * `recordVideo` explícito (Playwright sólo graba los contextos del fixture). Necesita
 * `flutter build web` + `npm run flutter:serve`; el porqué de cada truco está en
 * src/flutter.ts.
 */
test.describe.configure({ mode: "serial" });

const estudiante = ESTUDIANTE_DEMO.apellido; // "VEIZAGA"

/* =================================================================== *
 * FASE 1 · ADMINISTRADOR — el escenario inicial
 * =================================================================== */
test("Fase 1 · Administrador: dashboard general y cierre de sesión", async ({ page }) => {
  await iniciarSesion(page, "administrador");

  /* /inicio = MainLayout > DashboardView (core/router/index.ts:33-41), protegido por
     dashboard:listar, que el seed sólo da a ADMINISTRADOR y GERENTE. */
  await expect(page).toHaveURL(/\/inicio/, { timeout: TIEMPOS.peticion });
  await expect(page.getByText("Panel de control académico")).toBeVisible();
  await beat(page, `${ACTORES.administrador.nombre} en /inicio · dashboard:listar`, 2200);

  /* Los gráficos son ECharts sobre <canvas>: AsistenciaChart, DistribucionRiesgoChart
     y RendimientoChart (importados en DashboardView.vue:18-20). Se barre con rueda
     real sobre <main> porque el overflow-y-auto vive ahí (MainLayout.vue:612). */
  await expect(page.locator("canvas").first(), "El dashboard no pintó ningún gráfico").toBeVisible({
    timeout: TIEMPOS.peticion,
  });
  const lienzos = await page.locator("canvas").count();
  anotar("canvasDashboard", lienzos);

  await beat(page, "Matriculados, asistencia y distribución de riesgo en una sola vista", 1800);
  await recorrer(page, 5, 260, 650);
  await beat(page, `Evolución de asistencia · riesgo · rendimiento (${lienzos} gráficos)`, 2400);
  await recorrer(page, 4, 260, 650);
  await beat(page, "La información transaccional ya está centralizada", 2000);

  await capturarFase(page, "fase1-inicio");

  /* El control está en el propio sidebar (MainLayout.vue:528, span "Cerrar Sesion"
     con @click="confirmLogout") y el Dialog header="Confirmar Cierre de Sesion"
     acepta con el último botón del pie, que repite el mismo rótulo. */
  await cerrarSesion(page);
});

/* =================================================================== *
 * FASE 2 · DOCENTE — se construye el comportamiento de riesgo
 * =================================================================== */
test("Fase 2 · Docente: tres inasistencias consecutivas y nota reprobatoria", async ({ page }) => {
  await iniciarSesion(page, "docente");
  await ir(page, "/docente/asistencias");

  /* La gestión la fija el servidor (periodos_academicos.esActual); el docente sólo
     baja curso -> paralelo -> fecha. */
  await expect(page.getByText(/Gestión Actual:/)).toContainText(GESTION.nombre, {
    timeout: TIEMPOS.peticion,
  });
  await beat(page, `Panel docente · ${GESTION.nombre} · ${ALCANCE.paraleloNombre}`, 2000);

  /* El panel guarda UN día por operación (panel.service.ts:498-548), así que las 3
     faltas del relato son 3 recorridos del mismo formulario. Cada fecha necesita su
     hueco abierto: `npm run abrir-nomina` (respaldo CSV + DELETE reversible). */
  for (const fecha of ALCANCE.fechasFaltas) {
    await registrarFalta(page, fecha);
  }
  anotar("faltasRegistradas", ALCANCE.fechasFaltas);

  /* ---- Calificaciones ---------------------------------------------- *
     Actividad propia para no pisar las notas sembradas: el guardado manda TODAS las
     filas con `puntaje: c.puntaje || 0` (CalificacionesView.vue:456), así que primero
     se carga el mínimo aprobatorio en el paralelo y sólo después se pisa la nota demo. */
  await ir(page, "/docente/calificaciones");
  await elegirOpcion(page, "Curso", ALCANCE.cursoNombre);
  const actividades = /\/api\/docente-panel\/paralelos\/[0-9a-f-]+\/actividades/;
  await elegirOpcion(page, "Paralelo", ALCANCE.paraleloNombre, actividades);

  /* Sello de corrida: los reintentos crean actividades nuevas y el filtro por título
     (.first()) terminaría apuntando a la de una corrida anterior. */
  const titulo = `Evaluación demo ${ALCANCE.fechasFaltas[0]} ${new Date()
    .toTimeString()
    .slice(0, 5)
    .replace(":", "")}`;
  await clicBoton(page, "Nueva Actividad");
  const cuadro = dialogo(page, "Nueva Actividad");
  await cuadro.getByPlaceholder("Ej: Examen Parcial 1").fill(titulo);
  await beat(page, `Actividad "${titulo}" (tipo OTRO, aún sin publicar)`, 1800);

  const creando = page.waitForResponse(
    (r) => actividades.test(r.url()) && r.request().method() === "POST",
    { timeout: TIEMPOS.peticion },
  );
  await cuadro.getByRole("button", { name: "Crear" }).click();
  await creando;
  await esperarToast(page, /Actividad creada/);

  /* La fila no es un <tr>: es un div hijo de .divide-y con @click="toggleActividad". */
  const filaActividad = page
    .locator("div.divide-y > div.cursor-pointer")
    .filter({ hasText: titulo })
    .first();
  const cargandoNotas = page.waitForResponse(
    (r) => /\/api\/docente-panel\/actividades\/[0-9a-f-]+\/calificaciones/.test(r.url()),
    { timeout: TIEMPOS.peticion },
  );
  await filaActividad.click();
  await cargandoNotas;

  await page.getByPlaceholder(/Buscar estudiante/).fill(estudiante);
  const filaNota = filaCon(page, estudiante);
  await expect(filaNota, `${estudiante} no aparece para calificar`).toBeVisible({
    timeout: TIEMPOS.peticion,
  });

  await clicBoton(page, /^Mín/);
  await beat(page, "Mínimo aprobatorio cargado en el paralelo (no se escriben ceros)", 1600);

  const puntaje = filaNota.locator(".p-inputnumber input");
  await puntaje.fill(String(ALCANCE.puntajeReprobado));
  await puntaje.press("Tab");
  await beat(page, `${estudiante}: ${ALCANCE.puntajeReprobado} sobre ${ALCANCE.puntajeMinAprobacion} = reprobado`, 2400);

  const guardada = page.waitForResponse(
    (r) => /\/api\/docente-panel\/actividades\/[0-9a-f-]+\/calificaciones/.test(r.url())
      && r.request().method() === "POST",
    { timeout: TIEMPOS.peticion },
  );
  await clicBoton(page, "Guardar");
  await confirmar(page, /Confirmar guardado/);
  await guardada;
  await esperarToast(page, /Calificaciones guardadas/);

  /* ISOLATION FOREST sólo promedia notas con publicada = true (features.py:68): sin
     este clic la Fase 3 seguiría viendo un promedio lleno. */
  const publicando = page.waitForResponse(
    (r) => /\/api\/docente-panel\/actividades\/[0-9a-f-]+\/publicar/.test(r.url()),
    { timeout: TIEMPOS.peticion },
  );
  await clicBoton(page, "Publicar");
  await publicando;
  await esperarToast(page, /Calificaciones publicadas/);
  anotar("notaPublicada", { actividad: titulo, puntaje: ALCANCE.puntajeReprobado });
  await beat(page, "Nota publicada: ya es insumo del modelo predictivo", 2400);

  await capturarFase(page, "fase2-docente");
  await cerrarSesion(page);
});

/* =================================================================== *
 * FASE 3 · GERENTE — el clímax: predicción, SHAP y alerta
 * =================================================================== */
test("Fase 3 · Gerente: Isolation Forest, diagnóstico SHAP y alerta disparada", async ({
  page,
  request,
}) => {
  await iniciarSesion(page, "gerente");
  await ir(page, "/predicciones");
  await beat(page, "Alertas Inteligentes > Alertas (dashboard:listar: ADMIN y GERENTE)", 2200);

  /* Cascada Periodo -> Programa -> Curso -> Paralelo. El periodo VIENE preseleccionado
     por esActual (PrediccionView.vue:95) y PrimeVue no emite update:modelValue al
     re-elegir el mismo valor, así que "Gestión académica" se valida sin volver a
     pulsarlo. Cada eslabón espera su GET antes de tocar el siguiente. */
  await elegirOpcionSiNo(page, "Gestión académica", GESTION.nombre, /programas-prediccion/);
  await elegirOpcion(page, "Programa", ALCANCE.programaNombre, /cursos-prediccion/);
  await buscarEnSelect(page, "Curso", ALCANCE.cursoNombre, /paralelos-prediccion/);
  await buscarEnSelect(page, "Paralelo", ALCANCE.paraleloNombre, /predicciones-paralelo/);
  await beat(page, `Alcance: ${ALCANCE.cursoNombre} · ${ALCANCE.paraleloNombre}`, 2000);

  /* El POST /dashboard/predecir responde en ~1.4 s pero NO persiste: FastAPI publica
     en RabbitMQ y el consumidor del server escribe las filas -> se sondea. */
  const corrida = page.waitForResponse(
    (r) => /\/api\/dashboard\/predecir/.test(r.url()) && r.request().method() === "POST",
    { timeout: TIEMPOS.peticion },
  );
  await clicBoton(page, "Ejecutar predicción");
  const cuerpo = await (await corrida).json();
  const version: string = cuerpo.data?.modeloVersion ?? cuerpo.data?.versionModelo ?? cuerpo.data?.version;
  expect(version, `El motor no devolvió versión de modelo: ${JSON.stringify(cuerpo).slice(0, 200)}`).toBeTruthy();
  anotar("versionModelo", version);
  await beat(page, `Isolation Forest ejecutado sobre 14 variables · ${version}`, 2600);

  const filas = await esperarVersionModelo(
    request,
    await cookieJwt(page),
    ALCANCE.paraleloId,
    version,
    TIEMPOS.inferencia,
  );
  anotar("totalPredicciones", filas.length);
  await beat(page, `${filas.length} estudiantes evaluados y persistidos por el consumidor`, 2000);

  /* Refresco: recargar la vista re-ejecuta la cascada con lo ya persistido. */
  await ir(page, "/predicciones");
  await elegirOpcion(page, "Programa", ALCANCE.programaNombre, /cursos-prediccion/);
  await buscarEnSelect(page, "Curso", ALCANCE.cursoNombre, /paralelos-prediccion/);
  const refresco = page.waitForResponse((r) => /predicciones-paralelo/.test(r.url()), {
    timeout: TIEMPOS.peticion,
  });
  await buscarEnSelect(page, "Paralelo", ALCANCE.paraleloNombre);
  await refresco;

  /* Barrido de los gráficos: la cascada ocupa la primera pantalla y los canvas de
     ECharts viven debajo (PrediccionView.vue:324 y :346-405). */
  await recorrer(page, 5, 260, 600);
  await beat(page, "Resumen: dispersión inliers/outliers y distribución de riesgo", 2400);
  await page.getByRole("button", { name: "Modelo", exact: true }).click();
  await recorrer(page, 4, 300, 600);
  await beat(page, "Modelo: importancia global SHAP sobre las 14 variables", 2600);
  await page.getByRole("button", { name: "Validación", exact: true }).click();
  await beat(page, `Validación de la corrida · ${filas.length} estudiantes`, 2200);
  await page.getByRole("button", { name: "Resumen", exact: true }).click();

  /* El estudiante de prueba es la anomalía del relato: 3 faltas + nota reprobatoria. */
  await page.getByPlaceholder(/Buscar estudiante o mat/).fill(ESTUDIANTE_DEMO.nombre);
  const filaObjetivo = filaCon(page, estudiante);
  await expect(filaObjetivo, `${estudiante} no aparece en los resultados`).toBeVisible({
    timeout: TIEMPOS.peticion,
  });
  /* El badge pinta NIVELES_RIESGO.label (riesgo.ts:38 y :46). */
  await expect(filaObjetivo, `${estudiante} no quedó marcado Alto/Crítico`).toContainText(/Crítico|Alto/);

  const nuestra = filas.find(
    (f: any) => String(f.matricula ?? "") === String(ESTUDIANTE_DEMO.ciBase),
  );
  const riesgo = Number(nuestra?.riesgo01 ?? 1);
  anotar("alerta", {
    prediccionId: nuestra?.id ?? null,
    nombre: `${ESTUDIANTE_DEMO.apellido} ${ESTUDIANTE_DEMO.nombre}`,
    appUsuario: APP_ESTUDIANTE.appUsuario,
    contrasena: APP_ESTUDIANTE.contrasena,
    riesgo01: riesgo,
    versionModelo: version,
  });
  await beat(page, `${ESTUDIANTE_DEMO.apellido} ${ESTUDIANTE_DEMO.nombre} · riesgo ${(riesgo * 100).toFixed(1)}%`, 3000);

  await page
    .getByRole("button", { name: `Acciones para ${ESTUDIANTE_DEMO.apellido} ${ESTUDIANTE_DEMO.nombre}` })
    .or(page.getByRole("button", { name: /Acciones para/ }).first())
    .click();
  const menu = page.locator(".p-menu-overlay").last();
  await menu.waitFor({ state: "visible", timeout: 10_000 });
  await menu.getByText("Diagnóstico SHAP", { exact: true }).first().click();

  const drawer = page.getByRole("dialog", { name: "Diagnóstico causal individual" });
  await expect(drawer).toBeVisible();
  /* El aside del drawer es su propio contenedor con overflow-y-auto (:39): la rueda se
     posa sobre él (x=1700 de 1920) para que entren las barras de contribución marginal
     (ShapIndividualChart, :78) — aquí inasistencias y promedio empujan el aislamiento. */
  await recorrer(page, 4, 220, 650, 1700);
  await expect(drawer.locator("canvas").first(), "El drawer no pintó el gráfico SHAP").toBeVisible();
  await beat(page, "SHAP individual: inasistencias y promedio empujan el riesgo hacia arriba", 3600);

  const notificando = page.waitForResponse(
    (r) => /\/api\/dashboard\/predicciones\/[0-9a-f-]+\/notificar/.test(r.url())
      && r.request().method() === "POST",
    { timeout: TIEMPOS.peticion },
  );
  await drawer.getByRole("button", { name: "Disparar alerta inmediata" }).click();
  const alerta = await (await notificando).json();
  expect(alerta.success, `Alerta no despachada: ${alerta.message}`).toBeTruthy();
  await esperarToast(page, /alerta|Notificación/i);
  anotar("alertaDespachadaEn", new Date().toISOString());
  await beat(page, "Intervención escrita en app_notificaciones del estudiante", 3000);

  await capturarFase(page, "fase3-prediccion");
});

/* =================================================================== *
 * FASE 4 · ESTUDIANTE — la app Flutter Web real, en viewport de celular
 * =================================================================== */
test("Fase 4 · Estudiante: la alerta llega a la app Flutter Web", async ({ browser }, testInfo) => {
  test.skip(!MOBILE_WEB_URL, "Sin MOBILE_WEB_URL: levanta `npm run flutter:serve` (ver src/flutter.ts)");

  /* Contexto propio: viewport 390x844 y video propio. Se conserva el UA de escritorio
     a propósito: con UA móvil el motor usa MobileSemanticsEnabler y la semántica só
     se enciende con un toque a <1 px del placeholder (semantics_helper.dart:326-377). */
  const contexto = await browser.newContext({
    viewport: MOVIL,
    recordVideo: { dir: testInfo.outputDir, size: MOVIL },
  });
  const page = await contexto.newPage();

  try {
    await abrirFlutter(page, MOBILE_WEB_URL);
    await activarSemantica(page);

    /* login_view.dart:374 y :388 -> "Bienvenido/a" / "Inicia sesión para continuar". */
    await esperarTextoFlutter(page, /Bienvenido\/a/);
    await beat(page, `ITC Mobile · ${MOBILE_WEB_URL} · 390x844`, 2200);
    await capturarMovil(page, "fase4-01-login");

    /* ShadInput, no TextFormField: la semántica no les pone role=textbox. Con el árbol
       de accesibilidad encendido el toque además deja de enfocar el campo, así que
       escribirFlutter() toca el field para armar el modo edición y luego teclea sobre
       el <input> que Flutter expone en el nodo de semántica (ver src/flutter.ts). */
    await escribirFlutter(page, /Ingresa tu usuario/, APP_ESTUDIANTE.appUsuario, LOGIN_MOVIL.usuario);
    await escribirFlutter(page, /Ingresa tu contraseña/, APP_ESTUDIANTE.contrasena, LOGIN_MOVIL.contrasena);
    await beat(page, `Credenciales de app: ${APP_ESTUDIANTE.appUsuario}`, 2000);
    await capturarMovil(page, "fase4-02-credenciales");

    await tocarTexto(page, /^Iniciar Sesión$/, LOGIN_MOVIL.boton);

    /* MFA (login_view.dart:103-234) es un bottom sheet con 6 slots OTP. El seed deja
       dosFactorHabilitado=false, así que la ruta normal va directo a /home. */
    const pideMfa = await esperarTextoFlutter(page, /Verificación en dos pasos/, 6_000)
      .then(() => true)
      .catch(() => false);
    if (pideMfa) {
      const codigo = process.env.DEMO_MFA_CODIGO;
      if (!codigo) {
        throw new Error(
          "La app pidió MFA. El código se envía por SMTP (mail.service.ts:61-79, bandeja Mailtrap) y " +
            "nunca viaja en la respuesta. Pasalo con DEMO_MFA_CODIGO=123456 o desactivá el factor: " +
            'UPDATE estudiantes SET "dosFactorHabilitado"=false WHERE ci=\'99202611\';',
        );
      }
      await escribirOtp(page, codigo);
      await tocarTexto(page, /^Verificar$/);
      await beat(page, "Segundo factor verificado", 2000);
    }

    /* home_content_view.dart: saludo + nombre + bloque "Horario" + "Acciones rápidas". */
    await esperarTextoFlutter(page, /Acciones rápidas/);
    const cabecera = (await textosFlutter(page)).find((t) => /¡Buenas/.test(t)) ?? "Inicio";
    await beat(page, `${cabecera} · ${ESTUDIANTE_DEMO.nombre}`, 2400);
    await capturarMovil(page, "fase4-03-inicio");

    /* Horario: NO hay pantalla propia, es la sección "Horario" del home
       (home_content_view.dart:189-215) alimentada por GET /mobile/estudiantes/horario-hoy. */
    await esperarTextoFlutter(page, /Horario/);
    await beat(page, "Sección Horario · GET /mobile/estudiantes/horario-hoy", 2600);

    /* Calificaciones: tarjeta de acceso rápido con texto real (:140-168). */
    await tocarTexto(page, /^Calificaciones$/);
    await esperarTextoFlutter(page, /^Calificaciones$/);
    await beat(page, "Pantalla Calificaciones", 2400);
    await capturarMovil(page, "fase4-04-calificaciones");
    await page.goBack().catch(() => {});
    await pausa(1_800);

    /* Barra flotante: 3 `Icon` sin semanticLabel (floating_nav_bar.dart:43-45) => sólo
       coordenadas. Orden visual: campana(103) · casa(195) · engranaje(287), y=792. */
    await tocarCoordenada(page, NAV_MOVIL.notificaciones, NAV_MOVIL.y);
    await esperarTextoFlutter(page, /Notificaciones/);
    await beat(page, "Buzón de notificaciones", 2200);

    /* La alerta de la Fase 3 llega como "Alerta de Deserción" con el riesgo en el cuerpo
       (prediccion.repository.ts:65-79). Tocar la fila SÓLO marca leída
       (notifications_view.dart:243): la app no tiene pantalla de detalle de notificación. */
    await esperarTextoFlutter(page, /Alerta de Deserción/, TIEMPOS.peticion);
    const alerta = (await textosFlutter(page)).find((t) => /Alerta de Deserción/.test(t)) ?? "";
    anotar("notificacionMovil", alerta.slice(0, 180));
    await beat(page, "Alerta crítica en el teléfono del estudiante", 3200);
    await capturarMovil(page, "fase4-05-alerta");

    const pAlerta = await puntoFlutter(page, /Alerta de Deserción/);
    if (pAlerta) {
      await tocarCoordenada(page, pAlerta.x, pAlerta.y);
      await pausa(2_000);
      await beat(page, "Leída: PATCH /mobile/notificaciones/{id}/leer", 2200);
      await capturarMovil(page, "fase4-06-leida");
    }

    /* Cierre: Configuración (Perfil, Tema, Verificación en dos pasos, Cerrar sesión). */
    await tocarCoordenada(page, NAV_MOVIL.configuracion, NAV_MOVIL.y);
    await esperarTextoFlutter(page, /Configuración/);
    await beat(page, "Configuración · perfil, tema y verificación en dos pasos", 2400);
    await capturarMovil(page, "fase4-07-configuracion");

    console.log(
      `   ✓ Ciclo cerrado: ${ESTUDIANTE_DEMO.apellido} ${ESTUDIANTE_DEMO.nombre} recibió en la app ` +
        `Flutter la alerta disparada en la Fase 3`,
    );
  } finally {
    /* El video vive en la PÁGINA (context.video no existe en los tipos de Playwright);
       se captura la referencia antes de cerrar el contexto. */
    const video = page.video();
    await contexto.close();
    if (video) {
      const destino = testInfo.outputPath("video.movil.webm");
      await video.saveAs(destino);
      await testInfo.attach("Fase 4 · video móvil", { path: destino, contentType: "video/webm" });
    }
  }
});

/* ------------------------------------------------------------------ *
 * pasos reutilizados
 * ------------------------------------------------------------------ */

/** Un día de asistencia: fecha -> buscar -> AUSENTE -> guardar. */
async function registrarFalta(page: Page, fecha: string): Promise<void> {
  await ir(page, "/docente/asistencias");
  await elegirOpcion(page, "Curso", ALCANCE.cursoNombre);
  await elegirOpcion(page, "Paralelo", ALCANCE.paraleloNombre, /dias-clase/);

  /* El disparador del popover cambia de rótulo según el día sea o no "hoy". */
  await page.getByRole("button").filter({ hasText: /haz clic para cambiar/i }).first().click();
  const cargandoLista = page.waitForResponse(
    (r) => /\/api\/docente-panel\/paralelos\/[0-9a-f-]+\/asistencias\?fecha=/.test(r.url()),
    { timeout: TIEMPOS.peticion },
  );
  await elegirFecha(page, fecha);
  await cargandoLista;

  await page.getByPlaceholder(/Buscar estudiante por nombre/).fill(estudiante);
  const fila = filaCon(page, estudiante);
  await expect(
    fila,
    `${estudiante} no está en la nómina de ${fecha} (¿falta "npm run abrir-nomina"?)`,
  ).toBeVisible({ timeout: TIEMPOS.peticion });
  await fila.locator('button[title="Ausente"]').click();
  await beat(page, `${fecha} · ${estudiante} AUSENTE`, 1800);

  const guardando = page.waitForResponse(
    (r) => /\/api\/docente-panel\/paralelos\/[0-9a-f-]+\/asistencias/.test(r.url())
      && r.request().method() === "POST",
    { timeout: TIEMPOS.peticion },
  );
  await clicBoton(page, "Guardar Asistencias");
  const respuesta = await (await guardando).json();
  expect(respuesta.success, `Falta de ${fecha} rechazada: ${respuesta.message}`).toBeTruthy();
  await esperarToast(page, /Asistencias guardadas/);
}

/**
 * Cierre de sesión en los DOS layouts que recorre la demo.
 *
 * - MainLayout (administrador /inicio y gerente /predicciones): el pie del sidebar
 *   tiene <button @click="confirmLogout"> que abre un Dialog plano
 *   "Confirmar Cierre de Sesion" (sin tilde) y recién entonces redirige.
 * - DocentePanelLayout (/docente/*): no hay sidebar. El cierre vive en el menú de
 *   perfil que abre el avatar del header (:140) y su ítem "Cerrar Sesión" CON tilde
 *   (:43) navega a /login sin confirmación.
 */
async function cerrarSesion(page: Page): Promise<void> {
  const pie = page.locator('button[class*="hover:text-red-500"]').last();
  if (await pie.isVisible().catch(() => false)) {
    /* Sólo el <span>Cerrar Sesion</span> depende de isSidebarOpen (MainLayout.vue:534),
       así que en el sidebar colapsado (w-20) el texto no existe: la clase del hover
       es el ancla estable del botón (:529). */
    await pie.click();
    /* Es un Dialog plano (MainLayout.vue:631), no un ConfirmDialog: el helper confirmar()
       busca .p-confirmdialog y aquí no aparece. El pie trae [Cancelar, "Cerrar Sesion"]. */
    const cuadro = page.locator(".p-dialog").filter({ hasText: /Confirmar Cierre de Sesion/ }).first();
    await expect(cuadro, "No abrió el diálogo de cierre de sesión").toBeVisible({ timeout: TIEMPOS.peticion });
    await cuadro.getByRole("button", { name: "Cerrar Sesion" }).click();
  } else {
    /* Avatar circular del header: w-9 h-9 rounded-full con la inicial del nombre. */
    const avatar = page.locator("header div.w-9.h-9.rounded-full").last();
    await expect(avatar, "Sin sidebar ni avatar: layout de cierre no reconocido").toBeVisible({
      timeout: TIEMPOS.peticion,
    });
    await avatar.click();
    const menu = page.locator(".p-menu-overlay").last();
    await menu.waitFor({ state: "visible", timeout: TIEMPOS.peticion });
    await menu.getByText("Cerrar Sesión", { exact: true }).first().click();
  }
  await expect(page, "Tras cerrar sesión no volvió al /login").toHaveURL(/\/login/, {
    timeout: TIEMPOS.peticion,
  });
  await beat(page, "Sesión cerrada: la cookie httpOnly `jwt` queda invalidada", 2200);
}

async function capturarFase(page: Page, nombre: string): Promise<void> {
  await page.screenshot({ path: `demo-videos/${nombre}.png` });
}
