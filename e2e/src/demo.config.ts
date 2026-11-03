/**
 * Datos de la demostracion, VERIFICADOS contra la BD y los contenedores en ejecucion
 * el 2026-11-02 (docker: itc-postgres:5433, itc-server:3000, itc-client:5173,
 * itc-rabbitmq, itc-iforest:8000).
 *
 * Cada valor tiene una consulta SQL o de API para re-validarlo si cambia la data.
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
export const API_URL = process.env.API_URL ?? "http://localhost:3000/api";

/** slowMo global; 800 ms = ritmo legible para un tribunal. */
export const SLOW_MO = Number(process.env.SLOW_MO ?? 800);

export const PASSWORD = process.env.DEMO_PASSWORD ?? "Itcedu123*";

export const ACTORES = {
  administrador: { correo: "admin@itc.edu.bo", nombre: "Administrador" },
  gerente: { correo: "gerente@itc.edu.bo", nombre: "Gerente" },
  secretaria: { correo: "secretaria@itc.edu.bo", nombre: "Secretaría" },
  /**
   * Docente del paralelo objetivo. `contrasenaCambiadaEn` está NULL en los 14
   * docentes sembrados, por eso el preflight completa el flujo "setup" una sola vez.
   */
  docente: {
    correo: process.env.DEMO_DOCENTE ?? "orfa.yapura@itc.edu.bo",
    nombre: "ORFA LUZ YAPURA",
  },
} as const;

/** Gestión marcada esActual=true. Verificar:
 *  SELECT id,nombre,"fechaInicio"::date,"fechaFin"::date FROM periodos_academicos WHERE "esActual";
 */
export const GESTION = {
  id: "2153948e-4980-49c7-baf2-96ffa7b74f03",
  nombre: "GESTIÓN I-2025",
};

/**
 * Alcance académico único para los actos 2-4.
 *
 *  curso    TRIBUTACION EMPRESARIAL   (vigencia 2025-02-03 .. 2025-08-03)
 *  paralelo PARALELO A                (cap 35, 12 matriculados al 2026-11-02)
 *  programa CONT-GEN / Contaduría General
 *  horarios LUNES · MIERCOLES · VIERNES 19:00-21:00
 *
 * El DatePicker del panel docente tiene maxDate = hoy, así que la fecha de la
 * falta debe ser PASADA y además: día de cursada + dentro de la vigencia del
 * curso + no feriado (feriados son mes/dia sin año: 1-1, 22-1, 1-5, 3-6, 21-6,
 * 16-7, 6-8, 2-11, 25-12, 31-12).
 */
export const ALCANCE = {
  cursoId: "4e332ad7-7e62-4bfd-bee2-1107ddec995f",
  cursoNombre: "TRIBUTACION EMPRESARIAL",
  paraleloId: "b6eda3ad-1e82-44d4-b5f3-9c5ab5c947c3",
  paraleloNombre: "PARALELO A",
  programaCodigo: "CONT-GEN",
  programaNombre: "Contaduría General",
  /** 2025-06-27 = viernes, dentro de vigencia, no es feriado. */
  /** Día del que se parte para las faltas: tiene que ser día de cursada del curso
   *  (L/M/V), estar dentro de la vigencia del curso y no ser feriado. */
  fechaFalta: process.env.DEMO_FECHA ?? "2025-06-27",
  /** Las 3 inasistencias consecutivas del relato. El panel docente guarda UN día por
   *  operación (panel.service.ts guardarAsistencias), así que la Fase 2 itera esta
   *  lista; cada día necesita su hueco abierto con `npm run abrir-nomina`.
   *  DEMO_FECHAS="2025-06-23,2025-06-25,2025-06-27" para fijarlas a mano. */
  fechasFaltas: String(
    process.env.DEMO_FECHAS ??
      /* Retrocediendo sobre la rutina L-M-V desde fechaFalta: 27/6 (V), 25/6 (Mi), 23/6 (L). */
      [process.env.DEMO_FECHA ?? "2025-06-27", "2025-06-25", "2025-06-23"].join(","),
  )
    .split(",")
    .map((d: string) => d.trim()),
  /** Nota reprobatoria en la escala 0-100 de la política del curso
   *  (SELECT "puntajeMinAprobacion" FROM politicas_calificacion WHERE "cursoId"=cursoId = 51). */
  puntajeReprobado: Number(process.env.DEMO_PUNTAJE ?? 30),
  /** Pisos de aprobación del curso; el Acto 3 lo usa para no escribir ceros. */
  puntajeMinAprobacion: 51,
};

/**
 * Estudiante que se matricula en el Acto 2.
 *
 * `ci` y `correo` tienen UNIQUE en estudiantes (schema.prisma:227-228), así que una
 * segunda corrida con el mismo CI ya no es "Nuevo Estudiante": el server responde
 * "Ya existe un estudiante con esta cédula" (matricula.service.ts:200) y el flujo
 * "Estudiante Existente" NO devuelve contraseña de app, rompiendo el Acto 5.
 *
 * El preflight busca el primer CI libre a partir de CI_BASE y anota en el estado
 * `ciDemo`/`correoDemo`; los actos leen de ahí, nunca de esta constante.
 */
export const ESTUDIANTE_DEMO = {
  apellido: "VEIZAGA",
  segundoApellido: "MIRANDA",
  nombre: "DANTE ANDRÉS",
  /** CI de 8 dígitos (validarCiBoliviano: solo dígitos, 4-15). */
  ciBase: Number(process.env.DEMO_CI ?? 99202611),
  telefono: "77712345",
  genero: "MASCULINO",
  /** > 12 años: el validador lo exige. */
  fechaNacimiento: "2004-05-15",
  /** DEPARTAMENTOS_BOLIVIA usa el nombre propio, no el enum en mayúsculas. */
  departamento: "La Paz",
  contacto: { nombreCompleto: "MARIA ELENA MIRANDA", relacion: "MADRE", telefono: "70011223" },
};

/** ------------------------------------------------------------------ *
 * Identidades candidatas para la matrícula (02-secretaria)
 * ------------------------------------------------------------------ *
 * Cada corrida inscribe un estudiante NUEVO (CI dinámico, como pide la defensa).
 * La identidad es dinámica también para que el docente de 03 y el gerente de 04
 * puedan señalar a "recién creado" sin ambigüedad: si el nombre se repitiera entre
 * corridas, la lista de asistencia mostraría varios VEIZAGA y el .first() del
 * locator elegiría al azar. El preflight/la prueba toman la primera whose CI esté
 * libre (GET /api/estudiantes/check-ci/{ci}) y la anotan en el estado `estudianteDemo`.
 */
export const CANDIDATOS_ESTUDIANTE = [
  {
    apellido: "QUIROGA", segundoApellido: "SAAVEDRA", nombre: "MARCELO IVÁN",
    ci: 99301457, telefono: "77412035",
    contacto: { nombreCompleto: "NORMA SAAVEDRA RUIZ", relacion: "MADRE", telefono: "70041258" },
  },
  {
    apellido: "CONDORI", segundoApellido: "MAMANI", nombre: "YULIANA ROSARIO",
    ci: 99302318, telefono: "77620814",
    contacto: { nombreCompleto: "RENE CONDORI APAZA", relacion: "PADRE", telefono: "70152368" },
  },
  {
    apellido: "FLORES", segundoApellido: "ROJAS", nombre: "SAMUEL ELIAS",
    ci: 99303726, telefono: "77831405",
    contacto: { nombreCompleto: "GLORIA ROJAS PEÑA", relacion: "MADRE", telefono: "70263479" },
  },
  {
    apellido: "MACHICA", segundoApellido: "TORREZ", nombre: "ANTONELLA NICOL",
    ci: 99304189, telefono: "77940526",
    contacto: { nombreCompleto: "JORGE MACHICA SILVA", relacion: "PADRE", telefono: "70374581" },
  },
  {
    apellido: "VEIZAGA", segundoApellido: "MIRANDA", nombre: "DANTE ANDRÉS",
    ci: Number(process.env.DEMO_CI ?? 99202611), telefono: "77712345",
    contacto: { nombreCompleto: "MARIA ELENA MIRANDA", relacion: "MADRE", telefono: "70011223" },
  },
];

/** El estudiante de esta corrida: el que anotó 02, o el último candidato si 02 no corrió. */
export function estudianteEnJuego(): (typeof CANDIDATOS_ESTUDIANTE)[number] {
  const archivo = join(
    dirname(fileURLToPath(import.meta.url)),
    ".demo-state.json",
  );
  try {
    const guardado = JSON.parse(readFileSync(archivo, "utf-8"))?.estudianteDemo;
    if (guardado?.ci) return guardado;
  } catch {
    /* sin estado: se usará el candidato base */
  }
  return CANDIDATOS_ESTUDIANTE[CANDIDATOS_ESTUDIANTE.length - 1];
}

/** Nombre con el que el docente busca al estudiante en la lista del paralelo. */
export const estudiante = `${estudianteEnJuego().apellido} ${estudianteEnJuego().nombre}`;

/** Interfaz móvil (Flutter). Vacío = el Acto 5 se verifica solo por API. */
/** ------------------------------------------------------------------ *
 * Fase 4 · app móvil Flutter Web
 * ------------------------------------------------------------------ */

/** URL del build servido (`npm run flutter:serve` levanta mobile/build/web en :5000).
 *  api_config.dart:12-13 ya apunta a http://localhost:3000/api cuando kIsWeb, así que
 *  el build no necesita --dart-define. Vacío = la Fase 4 se documenta y se salta. */
export const MOBILE_WEB_URL = process.env.MOBILE_WEB_URL ?? "http://localhost:5000";

/** Viewport de celular real; el resto de la defensa se graba en 1920x1080. */
export const MOVIL = { width: 390, height: 844 };

/** Identidad de app del estudiante de prueba. VEIZAGA se matriculó corriendo el Acto 2
 *  de la serie anterior y el server le generó esta contraseña al crearlo
 *  (matricula.service.ts:201-207); con cualquier otro alumno se pasa por env. */
export const APP_ESTUDIANTE = {
  appUsuario: process.env.DEMO_APP_USUARIO ?? "est_99202611",
  contrasena: process.env.DEMO_APP_PASSWORD ?? "56jtt2",
};

/** Coordenadas de la barra flotante (floating_nav_bar.dart:40-45): Row spaceEvenly a
 *  16 px del borde, alto 72 → centro y=792 en 390x844. El ORDEN VISUAL es campana,
 *  casa, engranaje aunque los índices sean 1/0/2, y son `Icon` sin `semanticLabel`
 *  (icon.dart:348) → no hay texto que localizar, sólo coordenadas. */
export const NAV_MOVIL = { notificaciones: 103, inicio: 195, configuracion: 287, y: 792 };

/** Login (medido en el screenshot real del build, 390x844): son ShadInput, no
 *  TextFormField, y la semántica no les pone role=textbox. */
export const LOGIN_MOVIL = { usuario: { x: 195, y: 521 }, contrasena: { x: 195, y: 603 }, boton: { x: 195, y: 704 } };


/** Umbral de alerta visual del front (PrediccionView.vue:60) y del export crítico. */
export const UMBRAL_ALERTA = 0.4;

export const TIEMPOS = {
  /** POST /dashboard/predecir respondió en 1.37 s; el consumidor de RabbitMQ
   *  persistió antes del primer poll. 90 s dan margen sin cortar el video. */
  inferencia: 90_000,
  /** pg_dump --compress=9 + polling del cliente cada 5 s. */
  respaldo: 300_000,
  /** SSE de auditoría es un setInterval de 10 s (auditoria.service.ts:123). */
  auditoriaSse: 25_000,
  /** axios timeout del cliente (client/src/core/http/axios.ts:8). */
  peticion: 30_000,
};
