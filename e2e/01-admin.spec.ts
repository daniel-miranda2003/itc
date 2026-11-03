import { expect, test } from "./src/video";
import { API_URL, TIEMPOS } from "./src/demo.config";
import {
  anotar,
  beat,
  capturar,
  clicBoton,
  cookieJwt,
  dialogo,
  esperarToast,
  filaCon,
  ir,
  iniciarSesion,
  recorrer,
} from "./src/helpers";
import { cerrarSesion } from "./src/pases";

/**
 * VIDEO PROTEGIDO: demo-videos/01-Administrador-Respaldos.webm
 *
 * `video: "on"` en lugar del "retain-on-failure" del pedido: con retain-on-failure una
 * corrida VERDE descarta el video, y así se perdió esta demostración la vez pasada.
 * El copiado con nombre estático ocurre en el teardown del fixture `pagina`
 * (src/video.ts) — en un `test.afterEach` el .webm todavía no está finalizado porque
 * Playwright cierra el contexto después de los hooks.
 */
test.use({ video: "on", viewport: { width: 1920, height: 1080 } });
test.use({ videoDestino: "01-Administrador-Respaldos" });

test("01 · Administrador: respaldo COMPLETO y su huella en auditoría", async ({ pagina: page, request }) => {
  await iniciarSesion(page, "administrador");

  /* ---- Sistema > Respaldos ------------------------------------------ *
     /backups (router/index.ts:229, permission "backups:listar"). "Nuevo Respaldo"
     está DESHABILITADO mientras exista un IN_PROGRESS (useBackups.ts:65-69): si la
     prueba anterior dejó uno colgado, esto falla rápido y dice por qué. */
  await ir(page, "/backups");
  await expect(page.getByRole("button", { name: /Nuevo Respaldo/ }),
    "Hay un respaldo EN PROGRESO: el botón está deshabilitado").toBeEnabled({
    timeout: TIEMPOS.peticion,
  });
  await beat(page, "Sistema · Respaldos (pg_dump dentro del contenedor itc-server)", 2200);

  await clicBoton(page, /Nuevo Respaldo/);
  const cuadro = dialogo(page, "Nuevo Respaldo");
  /* El tipo NO es radio ni select: son dos tarjetas <button> ("Completo"/"Incremental"). */
  await cuadro.getByRole("button", { name: /Completo/ }).click();
  await beat(page, "Tipo seleccionado: FULL (volcado completo de la base)", 1800);

  const creando = page.waitForResponse(
    (r) => /\/api\/backups$/.test(r.url()) && r.request().method() === "POST",
    { timeout: TIEMPOS.peticion },
  );
  await cuadro.getByRole("button", { name: /Iniciar Respaldo/ }).click();
  const cuerpo = await (await creando).json();
  const respaldo = cuerpo.data ?? cuerpo;
  anotar("backupId", respaldo.id);
  expect(respaldo?.id, `POST /api/backups no devolvió el registro: ${JSON.stringify(cuerpo).slice(0, 200)}`)
    .toBeTruthy();
  await esperarToast(page, /Respaldo iniciado exitosamente/);
  await beat(page, `Respaldo ${String(respaldo.id).slice(0, 8)} · estado IN_PROGRESS`, 2000);

  /* ---- Espera larga hasta "Completado" ------------------------------- *
     El server corre pg_dump en background (backup.service.ts:158-174) y la vista hace
     polling cada 5 s sólo mientras hay un IN_PROGRESS, así que la póliza de espera la
     pone la prueba consultando el endpoint con la cookie de la sesión.
     OJO con la forma de la respuesta: GET /api/backups devuelve
     { data: { backups: [...], total } } — NO un array plano en `data`. */
  let nombreRespaldo = String(respaldo.nombre ?? "");
  await expect
    .poll(
      async () => {
        const lista = await (
          await request.get(`${API_URL}/backups`, { headers: { Cookie: await cookieJwt(page) } })
        ).json();
        const filas: any[] = lista.data?.backups ?? lista.data ?? [];
        const registro = filas.find((b: any) => b.id === respaldo.id);
        /* El nombre (backup_full_<ISO>.dump) es lo único identificable que pinta la
           fila (BackupsView.vue:442); se guarda para buscarla tras el refresco. */
        if (registro?.nombre) nombreRespaldo = registro.nombre;
        return registro?.estado ?? "AUSENTE";
      },
      {
        message: `El respaldo ${String(respaldo.id).slice(0, 8)} no llegó a COMPLETED`,
        timeout: TIEMPOS.respaldo,
        intervals: [3_000],
      },
    )
    .toBe("COMPLETED");

  /* La vista pinta el estado en un <Tag> con !uppercase: en el DOM dice "Completado". */
  await page.reload({ waitUntil: "networkidle" });
  await expect(
    filaCon(page, nombreRespaldo || String(respaldo.id).slice(0, 8)),
    "Tras el refresco la fila no muestra Completado",
  ).toContainText(/completado/i, { timeout: TIEMPOS.peticion });
  await beat(page, "Estado COMPLETADO: el .dump quedó escrito en el servidor", 2600);
  await capturar(page, "01-admin-respaldo-completo");

  /* ---- Monitoreo > Auditoria ----------------------------------------- *
     /auditoria. El evento tiene accion="POST_BACKUPS" y ruta="/api/backups"
     (auditoria.middleware.ts:46) y la vista lo traduce a "Creó respaldo"
     (describeAccion, AuditoriaView.vue:348). El SSE reenvía lo que el server escanea
     cada 10 s; se recarga la vista para no depender de la ventana de push. */
  await ir(page, "/auditoria");
  await page.reload({ waitUntil: "networkidle" });
  await beat(page, "Monitoreo · Auditoría (SSE /api/auditoria/sse)", 2200);

  const evento = page
    .locator("table tbody tr")
    .filter({ hasText: /Cre[oó] respaldo|POST_BACKUPS/i })
    .first();
  await expect(evento, "Auditoría no registró la creación del respaldo").toBeVisible({
    timeout: TIEMPOS.peticion,
  });
  await beat(page, "El evento quedó auditado con usuario, IP y fecha", 2800);
  await capturar(page, "01-admin-auditoria");

  await recorrer(page, 3, 240, 500);
  await cerrarSesion(page);
});
