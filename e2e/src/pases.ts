import { expect, type Page } from "@playwright/test";
import { ALCANCE, TIEMPOS } from "./demo.config";
import {
  beat,
  clicBoton,
  confirmar,
  dialogo,
  elegirFecha,
  elegirOpcion,
  esperarToast,
  filaCon,
  ir,
} from "./helpers";

/** Pasos que comparten los cuatro archivos de la defensa. */

/**
 * Cierre de sesión en los DOS layouts que recorre la demo.
 *
 * - MainLayout (administrador, secretaria, gerente): el pie del sidebar tiene
 *   <button @click="confirmLogout"> que abre un Dialog plano "Confirmar Cierre de
 *   Sesion" (sin tilde) y recién entonces redirige.
 * - DocentePanelLayout (/docente/*): no hay sidebar; el cierre vive en el menú de
 *   perfil que abre el avatar del header (:140) y su ítem "Cerrar Sesión" CON tilde
 *   navega a /login sin confirmación.
 */
export async function cerrarSesion(page: Page): Promise<void> {
  const pie = page.locator('button[class*="hover:text-red-500"]').last();
  if (await pie.isVisible().catch(() => false)) {
    await pie.click();
    const cuadro = page
      .locator(".p-dialog")
      .filter({ hasText: /Confirmar Cierre de Sesion/ })
      .first();
    await expect(cuadro, "No abrió el diálogo de cierre de sesión").toBeVisible({
      timeout: TIEMPOS.peticion,
    });
    await cuadro.getByRole("button", { name: "Cerrar Sesion" }).click();
  } else {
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
  await beat(page, "Sesión cerrada: la cookie httpOnly `jwt` queda invalidada", 2000);
}

/** Un día de asistencia: fecha -> buscar -> AUSENTE -> guardar. */
export async function registrarFalta(page: Page, fecha: string, estudiante: string): Promise<void> {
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
  await beat(page, `${fecha} · ${estudiante} marcado AUSENTE`, 1800);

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
 * Actividad nueva + nota reprobatoria + publicación.
 *
 * El guardado manda TODAS las filas con `puntaje: c.puntaje || 0`
 * (CalificacionesView.vue:456), así que se carga primero el mínimo aprobatorio del
 * paralelo y sólo después se pisa la nota del estudiante. Isolation Forest promedia
 * únicamente notas con publicada = true (features.py:68): sin publicar, la nota no
 * existe para el modelo.
 */
export async function calificarYPublicar(
  page: Page,
  estudiante: string,
  sello: string,
): Promise<string> {
  await elegirOpcion(page, "Curso", ALCANCE.cursoNombre);
  const actividades = /\/api\/docente-panel\/paralelos\/[0-9a-f-]+\/actividades/;
  await elegirOpcion(page, "Paralelo", ALCANCE.paraleloNombre, actividades);

  const titulo = `Evaluación demo ${sello}`;
  await clicBoton(page, "Nueva Actividad");
  const cuadro = dialogo(page, "Nueva Actividad");
  await cuadro.getByPlaceholder("Ej: Examen Parcial 1").fill(titulo);
  await beat(page, `Actividad "${titulo}" (tipo OTRO, aún sin publicar)`, 1600);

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
  await expect(filaActividad, `La actividad "${titulo}" no aparece`).toBeVisible({
    timeout: TIEMPOS.peticion,
  });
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
  await beat(page, "Mínimo aprobatorio cargado en el paralelo (no se escriben ceros)", 1500);

  const puntaje = filaNota.locator(".p-inputnumber input");
  await puntaje.fill(String(ALCANCE.puntajeReprobado));
  await puntaje.press("Tab");
  await beat(
    page,
    `${estudiante}: ${ALCANCE.puntajeReprobado} sobre ${ALCANCE.puntajeMinAprobacion} = reprobado`,
    2200,
  );

  const guardada = page.waitForResponse(
    (r) => /\/api\/docente-panel\/actividades\/[0-9a-f-]+\/calificaciones/.test(r.url())
      && r.request().method() === "POST",
    { timeout: TIEMPOS.peticion },
  );
  await clicBoton(page, "Guardar");
  await confirmar(page, /Confirmar guardado/);
  await guardada;
  await esperarToast(page, /Calificaciones guardadas/);

  const publicando = page.waitForResponse(
    (r) => /\/api\/docente-panel\/actividades\/[0-9a-f-]+\/publicar/.test(r.url()),
    { timeout: TIEMPOS.peticion },
  );
  await clicBoton(page, "Publicar");
  await publicando;
  await esperarToast(page, /Calificaciones publicadas/);
  await beat(page, "Nota publicada: ya es insumo del modelo predictivo", 2000);
  return titulo;
}
