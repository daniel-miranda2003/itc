import { expect, test } from "./src/video";
import {
  ALCANCE,
  API_URL,
  CANDIDATOS_ESTUDIANTE,
  GESTION,
  TIEMPOS,
} from "./src/demo.config";
import {
  anotar,
  beat,
  buscarEnSelect,
  capturar,
  clicBoton,
  elegirOpcion,
  escribirFecha,
  escribirPorEtiqueta,
  esperarToast,
  filaCon,
  ir,
  iniciarSesion,
} from "./src/helpers";
import { cerrarSesion } from "./src/pases";

/**
 * VIDEO PROTEGIDO: demo-videos/02-Secretaria-Matricula.webm
 *
 * Matrícula COMPLETA de un estudiante nuevo: ficha personal con CI dinámico, contacto
 * de emergencia obligatorio, cascada curso -> paralelo -> método de pago y resumen.
 *
 * El CI es dinámico y también la IDENTIDAD (apellido + nombre) elegida de
 * CANDIDATOS_ESTUDIANTE: si el nombre se repitiera entre corridas, la lista de
 * asistencia de 03 mostraría varios estudiantes homónimos y el .first() del locator
 * marcaría la falta de un compañero cualquiera, no la del recién creado.
 *
 * La elección se hace contra GET /api/estudiantes/check-ci/{ci} (responde
 * { success, exists }) usando page.request, que comparte la cookie `jwt` del contexto
 * recién logueado. Lo elegido se anota en src/.demo-state.json y lo leen 03 y 04.
 */
test.use({ video: "on", viewport: { width: 1920, height: 1080 } });
test.use({ videoDestino: "02-Secretaria-Matricula" });

test("02 · Secretaria: inscripción completa de un estudiante nuevo", async ({ pagina: page }) => {
  await iniciarSesion(page, "secretaria");

  /* ---- Estudiantes > Matrícula --------------------------------------- *
     /matricula (permission matriculas:crear). La gestión en curso la fija el server
     con periodos_academicos.esActual; la Secretaría elige curso y paralelo al matricular. */
  await ir(page, "/matricula");
  const nuevo = page.getByRole("button", { name: /Nuevo Estudiante/ });
  await expect(nuevo, "La vista de matrícula no expuso 'Nuevo Estudiante'").toBeVisible({
    timeout: TIEMPOS.peticion,
  });
  await beat(page, `Matrícula · ${GESTION.nombre} (gestión actual del servidor)`, 2200);

  /* CI dinámico: primer candidato cuya cédula esté libre. */
  let elegido = null as (typeof CANDIDATOS_ESTUDIANTE)[number] | null;
  for (const candidato of CANDIDATOS_ESTUDIANTE) {
    const chequeo = await page.request
      .get(`${API_URL}/estudiantes/check-ci/${candidato.ci}`)
      .then((r) => r.json())
      .catch(() => null);
    if (chequeo?.success && chequeo.exists === false) {
      elegido = candidato;
      break;
    }
  }
  if (!elegido) {
    throw new Error(
      "Todos los CI candidatos están tomados. Ampliar CANDIDATOS_ESTUDIANTE en src/demo.config.ts.",
    );
  }
  const correo = `est${elegido.ci}@demo.test`;
  anotar("estudianteDemo", { ...elegido, correo });
  await beat(
    page,
    `Identidad de la corrida: ${elegido.apellido} ${elegido.nombre} · CI ${elegido.ci} libre`,
    2600,
  );

  await nuevo.click();

  /* ---- Paso 1 · Datos personales ------------------------------------ */
  await escribirPorEtiqueta(page, "Primer Apellido", elegido.apellido);
  await escribirPorEtiqueta(page, "Segundo Apellido", elegido.segundoApellido);
  await escribirPorEtiqueta(page, "Nombres", elegido.nombre);

  /* Al soltar el CI la vista dispara GET /estudiantes/check-ci: hay que esperar la
     validación antes de seguir o el formulario sigue "ocupado". */
  const chequeandoCi = page.waitForResponse(
    (r) => /\/api\/estudiantes\/check-ci\//.test(r.url()) && r.status() < 400,
    { timeout: TIEMPOS.peticion },
  );
  await escribirPorEtiqueta(page, "Cédula de Identidad", String(elegido.ci));
  await page.locator("body").click({ position: { x: 5, y: 5 } });
  const validez = await (await chequeandoCi).json();
  expect(validez.exists, `El server dice que el CI ${elegido.ci} ya existe`).toBeFalsy();
  await beat(page, `CI ${elegido.ci} validado como LIBRE por el backend`, 2000);

  await escribirPorEtiqueta(page, "Correo Electrónico", correo);
  await escribirPorEtiqueta(page, "Teléfono", elegido.telefono);
  await escribirFecha(page, "Fecha de Nacimiento", "2004-05-15");
  await page.getByLabel("Masculino").click().catch(() => {});
  await elegirOpcion(page, "Departamento", "La Paz");
  await capturar(page, "02-paso1-datos-personales");

  await clicBoton(page, "Siguiente");

  /* ---- Paso 2 · Contacto de emergencia (obligatorio) ----------------- */
  await escribirPorEtiqueta(page, "Nombre Completo", elegido.contacto.nombreCompleto);
  const relacion = elegido.contacto.relacion[0] + elegido.contacto.relacion.slice(1).toLowerCase();
  await page.getByLabel(relacion).click();
  await escribirPorEtiqueta(page, "Teléfono", elegido.contacto.telefono);
  await beat(page, `Contacto de emergencia: ${elegido.contacto.nombreCompleto} (${relacion})`, 2000);
  await capturar(page, "02-paso2-contacto");

  await clicBoton(page, "Siguiente");

  /* ---- Paso 3 · Curso -> Paralelo -> método de pago ------------------ *
     El Select de curso filtra por nombre/programa/periodo y el paralelo se carga con
     GET /cursos/:id: se espera esa respuesta antes de tocar el paralelo. */
  await buscarEnSelect(page, "Curso", ALCANCE.cursoNombre, /\/api\/cursos\/[0-9a-f-]{8}/);
  await beat(page, `${ALCANCE.cursoNombre} · ${ALCANCE.programaNombre}`, 2000);

  const paralelo = page.getByText(ALCANCE.paraleloNombre, { exact: true }).first();
  await expect(paralelo, `${ALCANCE.paraleloNombre} no aparece (¿sin cupos?)`).toBeVisible({
    timeout: TIEMPOS.peticion,
  });
  await paralelo.click();
  await page.getByText("Contado", { exact: true }).first().click();
  await beat(page, `${ALCANCE.paraleloNombre} seleccionado · pago Contado`, 2400);
  await capturar(page, "02-paso3-curso-paralelo");

  await clicBoton(page, "Ver Resumen");

  /* ---- Paso 4 · Resumen y confirmación ------------------------------- */
  await beat(page, "Resumen antes de confirmar: datos, contacto, curso y cuota", 3200);

  const matriculando = page.waitForResponse(
    (r) => /\/api\/matriculas/.test(r.url()) && r.request().method() === "POST",
    { timeout: TIEMPOS.peticion },
  );
  await clicBoton(page, "Confirmar Matrícula");
  const respuesta = await (await matriculando).json();
  expect(respuesta.success, `Matrícula rechazada: ${respuesta.message}`).toBeTruthy();

  /* POST /matriculas responde con { success, data: <estudiante>, credentials }. La
     contraseña de la app móvil SÓLO existe acá (matricula.service.ts:201-207). */
  const credenciales = respuesta.credentials ?? {};
  anotar("appUsuarioDemo", credenciales.usuario ?? `est_${elegido.ci}`);
  anotar("passwordDemo", credenciales.password ?? null);
  anotar("estudianteIdDemo", respuesta.data?.id ?? null);
  await beat(
    page,
    `Credenciales de app generadas: ${credenciales.usuario ?? `est_${elegido.ci}`}`,
    2400,
  );

  await esperarToast(page, /Matrícula registrada exitosamente/);
  await page.waitForURL(/\/estudiantes/, { timeout: TIEMPOS.peticion });

  /* Prueba visual de que la ficha existe: buscarla por su CI dinámico. */
  await page.getByPlaceholder(/Buscar por nombre/).fill(String(elegido.ci));
  await expect(
    filaCon(page, elegido.apellido),
    `${elegido.apellido} ${elegido.nombre} no aparece en el listado de estudiantes`,
  ).toBeVisible({ timeout: TIEMPOS.peticion });
  await beat(page, `${elegido.apellido} ${elegido.nombre} · matrícula ACTIVA`, 2600);
  await capturar(page, "02-estudiante-en-listado");

  await cerrarSesion(page);
});
