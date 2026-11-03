import { expect, test } from "./src/video";
import { ALCANCE, TIEMPOS, estudianteEnJuego } from "./src/demo.config";
import { beat, capturar, elegirOpcion, ir, iniciarSesion } from "./src/helpers";
import { calificarYPublicar, cerrarSesion, registrarFalta } from "./src/pases";

/**
 * VIDEO PROTEGIDO: demo-videos/03-Docente-Asistencia-Nota.webm
 *
 * Consume al estudiante que inscribió 02-secretaria (se lee de src/.demo-state.json,
 * con el candidato base como respaldo si 02 no corrió).
 *
 * REQUISITO PREVIO: `npm run abrir-nomina`. La lista de asistencia del panel se arma
 * con las filas que YA existen para la fecha (panel.service.ts:465-487) y sólo cae a la
 * nómina de matrícula cuando no hay ninguna (:493); como el paralelo viene sembrado,
 * el recién matriculado no aparecería hasta abrir el hueco (respaldo CSV + DELETE,
 * reversible con `npm run restaurar-nomina`).
 */
test.use({ video: "on", viewport: { width: 1920, height: 1080 } });
test.use({ videoDestino: "03-Docente-Asistencia-Nota" });

test("03 · Docente: falta del estudiante nuevo y nota reprobatoria publicada", async ({ pagina: page }) => {
  const alumno = estudianteEnJuego();
  /* La nómina de asistencias arma "PATERNO MATERNO NOMBRES" (estudianteNombre en
     panel.service.ts) y la de calificaciones "APELLIDO NOMBRES": el primer apellido es
     subcadena de las dos, así que es la única etiqueta que sirve para ambos barridos. */
  const nombre = alumno.apellido;

  await iniciarSesion(page, "docente");

  /* ---- Asistencias --------------------------------------------------- *
     /docente/asistencias. La gestión la fija el server (esActual=true); el docente
     elige curso y paralelo, y la fecha debe ser día de cursada dentro de la vigencia
     y no feriado (asistencias.service.ts:40-67). */
  await ir(page, "/docente/asistencias");
  await expect(page.getByText(/Gestión Actual:/)).toContainText("GESTIÓN I-2025", {
    timeout: TIEMPOS.peticion,
  });
  await beat(page, "Panel docente · gestión actual (esActual=true)", 2000);

  await registrarFalta(page, ALCANCE.fechasFaltas[0], nombre);
  await capturar(page, "03-asistencia-ausente");
  await beat(page, "El sistema admite una sola fila por día y estudiante: falta del día de cursada", 2200);

  /* ---- Calificaciones ------------------------------------------------- *
     /docente/calificaciones. Se CREA una actividad propia en vez de reutilizar una
     sembrada: el guardado manda todas las filas con `puntaje: c.puntaje || 0`
     (CalificacionesView.vue:456) y tocar una actividad del seed pisaría notas reales
     del paralelo. */
  await ir(page, "/docente/calificaciones");
  const sello = new Date().toTimeString().slice(0, 5).replace(":", "");
  const actividad = await calificarYPublicar(page, nombre, `${ALCANCE.fechasFaltas[0]} ${sello}`);
  await capturar(page, "03-nota-reprobatoria");
  await beat(page, `Actividad "${actividad}" publicada con 30/${ALCANCE.puntajeMinAprobacion}`, 2400);

  await cerrarSesion(page);
});
