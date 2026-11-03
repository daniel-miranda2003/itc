import { expect, test } from "./src/video";
import {
  ALCANCE,
  GESTION,
  TIEMPOS,
  estudianteEnJuego,
} from "./src/demo.config";
import {
  anotar,
  beat,
  buscarEnSelect,
  capturar,
  clicBoton,
  cookieJwt,
  elegirOpcion,
  elegirOpcionSiNo,
  esperarToast,
  esperarVersionModelo,
  filaCon,
  ir,
  iniciarSesion,
  leer,
  recorrer,
} from "./src/helpers";

/**
 * VIDEO PROTEGIDO: demo-videos/04-Gerente-Prediccion-SHAP.webm
 *
 * El clímax: Isolation Forest sobre el paralelo, los gráficos ECharts, el diagnóstico
 * SHAP individual del estudiante que inscribió 02 y quedó reprobado en 03, y el disparo
 * de la alerta que llega a la app móvil.
 *
 * Corre DESPUÉS de 02 y 03: lee de src/.demo-state.json la identidad elegida allí.
 */
test.use({ video: "on", viewport: { width: 1920, height: 1080 } });
test.use({ videoDestino: "04-Gerente-Prediccion-SHAP" });

test("04 · Gerente: predicción ML, SHAP y alerta inmediata", async ({ pagina: page, request }) => {
  const alumno = estudianteEnJuego();
  const nombre = `${alumno.apellido} ${alumno.nombre}`;

  await iniciarSesion(page, "gerente");
  await ir(page, "/predicciones");
  await beat(page, "Alertas Inteligentes > Alertas (dashboard:listar: ADMIN y GERENTE)", 2200);

  /* Cascada Periodo -> Programa -> Curso -> Paralelo, esperando el GET de cada eslabón.
     El periodo viene preseleccionado por esActual (PrediccionView.vue:95) y PrimeVue no
     emite update:modelValue al re-elegir el mismo valor: se valida, no se vuelve a pulsar. */
  await elegirOpcionSiNo(page, "Gestión académica", GESTION.nombre, /programas-prediccion/);
  await elegirOpcion(page, "Programa", ALCANCE.programaNombre, /cursos-prediccion/);
  await buscarEnSelect(page, "Curso", ALCANCE.cursoNombre, /paralelos-prediccion/);
  await buscarEnSelect(page, "Paralelo", ALCANCE.paraleloNombre, /predicciones-paralelo/);
  await beat(page, `Alcance: ${ALCANCE.cursoNombre} · ${ALCANCE.paraleloNombre}`, 2000);

  /* POST /dashboard/predecir responde en ~1.4 s pero NO persiste: FastAPI publica en
     RabbitMQ y el consumidor del server escribe las filas -> se sondea la versión. */
  const corrida = page.waitForResponse(
    (r) => /\/api\/dashboard\/predecir/.test(r.url()) && r.request().method() === "POST",
    { timeout: TIEMPOS.peticion },
  );
  await clicBoton(page, "Ejecutar predicción");
  const cuerpo = await (await corrida).json();
  const version: string =
    cuerpo.data?.modeloVersion ?? cuerpo.data?.versionModelo ?? cuerpo.data?.version;
  expect(version, `El motor no devolvió versión de modelo: ${JSON.stringify(cuerpo).slice(0, 200)}`)
    .toBeTruthy();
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

  /* Barrido de los canvas: la cascada ocupa la primera pantalla y los gráficos de
     ECharts viven debajo (PrediccionView.vue:324 y :346-405). */
  await recorrer(page, 5, 260, 600);
  await beat(page, "Resumen: dispersión inliers/outliers y distribución de riesgo", 2400);
  await page.getByRole("button", { name: "Modelo", exact: true }).click();
  await recorrer(page, 4, 300, 600);
  await beat(page, "Modelo: importancia global SHAP sobre las 14 variables", 2600);
  await page.getByRole("button", { name: "Validación", exact: true }).click();
  await beat(page, `Validación de la corrida · ${filas.length} estudiantes`, 2200);
  await page.getByRole("button", { name: "Resumen", exact: true }).click();
  await capturar(page, "04-graficos-echarts");

  /* El objetivo es el estudiante recién inscrito: falta + nota reprobatoria son 2 de
     las 14 variables, así que debe aparecer como anomalía. */
  await page.getByPlaceholder(/Buscar estudiante o mat/).fill(alumno.nombre);
  const filaObjetivo = filaCon(page, nombre);
  await expect(filaObjetivo, `${nombre} no aparece en los resultados de la corrida`).toBeVisible({
    timeout: TIEMPOS.peticion,
  });
  await expect(
    filaObjetivo,
    `${nombre} no quedó marcado Alto/Crítico (¿la falta y la nota de 03 no se persistieron?)`,
  ).toContainText(/Crítico|Alto/);

  const nuestra = filas.find((f: any) => String(f.matricula ?? "") === String(alumno.ci));
  const riesgo = Number(nuestra?.riesgo01 ?? 1);
  anotar("alerta", {
    prediccionId: nuestra?.id ?? null,
    nombre,
    ci: alumno.ci,
    appUsuario: leer<string | null>("appUsuarioDemo") ?? `est_${alumno.ci}`,
    contrasena: leer<string | null>("passwordDemo"),
    riesgo01: riesgo,
    versionModelo: version,
  });
  await beat(page, `${nombre} · riesgo ${(riesgo * 100).toFixed(1)}%`, 3000);

  await page
    .getByRole("button", { name: `Acciones para ${nombre}` })
    .or(page.getByRole("button", { name: /Acciones para/ }).first())
    .click();
  const menu = page.locator(".p-menu-overlay").last();
  await menu.waitFor({ state: "visible", timeout: 10_000 });
  await menu.getByText("Diagnóstico SHAP", { exact: true }).first().click();

  const drawer = page.getByRole("dialog", { name: "Diagnóstico causal individual" });
  await expect(drawer).toBeVisible();
  /* El aside del drawer es su propio contenedor con overflow-y-auto (:39): la rueda se
     posa sobre él (x=1700 de 1920) para que entren las barras de contribución marginal
     (ShapIndividualChart, :78) — inasistencias y promedio empujando el aislamiento. */
  await recorrer(page, 4, 220, 650, 1700);
  await expect(drawer.locator("canvas").first(), "El drawer no pintó el gráfico SHAP").toBeVisible();
  await beat(page, "SHAP individual: inasistencias y promedio empujan el riesgo hacia arriba", 3600);
  await capturar(page, "04-diagnostico-shap");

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
  await capturar(page, "04-alerta-disparada");
});
