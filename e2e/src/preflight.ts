import { request } from "@playwright/test";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import {
  API_URL, BASE_URL, PASSWORD, ACTORES, GESTION, ALCANCE, ESTUDIANTE_DEMO,
  APP_ESTUDIANTE, MOBILE_WEB_URL,
} from "./demo.config";

/**
 * PREFLIGHT — deja el terreno listo y FALLA rápido si algo cambió.
 *
 * Corre una sola vez antes de los 5 actos y verifica las cuatro dependencias
 * duras que el análisis del código encontró:
 *
 *  1. Sin `periodos_academicos.esActual`, `GET /docente-panel/mis-paralelos`
 *     devuelve [] (panel.repository.ts:9-12) y TODOS los actos 3-4 mueren.
 *  2. Los 14 docentes sembrados tienen `contrasenaCambiadaEn` NULL
 *     (data/04_docentes_usuarios.py nunca lo escribe; 15_reset_passwords.py
 *     solo toca estudiantes) => el login devuelve `requiereSetup` y no hay JWT.
 *  3. La fecha de la falta debe ser día de cursada, estar dentro de la vigencia
 *     del curso y no ser feriado (asistencias.service.ts:40-67).
 *  4. El CI del estudiante demo no puede existir: matricula.service.ts:200
 *     responde "Ya existe un estudiante con esta cédula".
 */

const cookies = join(dirname(fileURLToPath(import.meta.url)), ".demo-state.json");

/* Playwright resuelve "/x" contra el ORIGEN del baseURL (new URL("/x",
   "http://h:3000/api") pierde el prefijo /api), así que el contexto apunta al origen
   y cada ruta del preflight lleva /api escrito. */
const ORIGIN = API_URL.replace(/\/api$/, "");

export default async function preflight(): Promise<void> {
  /* Corridas de depuración de una sola fase (p. ej. --grep="Fase 4") no necesitan el
     hueco de nómina ni el CI libre: DEMO_SIN_PREFLIGHT=1 salta las comprobaciones que
     sólo competen a la Fase 2 y deja grabar sin borrar filas de asistencia. */
  const soloDepuracion = process.env.DEMO_SIN_PREFLIGHT === "1";

  /* DEMO_FASES lista qué specs se van a grabar (ver los scripts demo:01…demo:04 de
     package.json). Cada bloque del preflight sólo exige lo que esa corrida consume,
     así `npm run demo:01` no reclama el hueco de nómina ni el servidor de Flutter.
     Sin la variable se asume la defensa completa ("todo"). */
  const fases = (process.env.DEMO_FASES ?? "todo").split(",").map((f) => f.trim());
  const incluye = (...claves: string[]) =>
    claves.some((c) => fases.includes("todo") || fases.includes(c));

  const api = await request.newContext({ baseURL: ORIGIN, extraHTTPHeaders: { "Content-Type": "application/json" } });
  const fallos: string[] = [];
  const ok = (m: string) => console.log(`  ✓ ${m}`);
  const mal = (m: string) => { fallos.push(m); console.log(`  ✗ ${m}`); };

  console.log("\n\x1b[1mPREFLIGHT DE LA DEMO\x1b[0m");

  /* 0 · Servicios vivos --------------------------------------------- */
  const arrancar: Array<[string, string]> = [
    ["API", `${API_URL.replace(/\/api$/, "")}/health`],
    ["Cliente", BASE_URL],
  ];
  if (incluye("gerente")) {
    arrancar.push(["Motor iForest", (process.env.IFOREST_URL ?? "http://localhost:8000") + "/health"]);
  }

  for (const [nombre, url] of arrancar) {
    const r = await api.get(url).catch(() => null);
    if (r && r.ok()) ok(`${nombre} en línea (${url})`);
    else mal(`${nombre} NO responde en ${url} — levanta docker compose up -d`);
  }
  if (fallos.length) { await api.dispose(); throw new Error(fallos.join(" | ")); }

  /* 1 · Administrador: gestión actual y alcance ---------------------- */
  const admin = await entrar(api, ACTORES.administrador.correo);
  ok(`admin autenticado · rol ${admin.rol}`);

  const periodos = (await (await api.get("/api/periodos-academicos?estado=true", admin)).json()).data;
  const actual = periodos.find((p: any) => p.esActual);
  if (!actual) {
    mal("Ningún periodo tiene esActual=true. Ejecuta como admin: " +
      "PATCH /api/periodos-academicos/<id>/establecer-actual (permiso periodos_academicos:establecer_actual)");
  } else if (actual.id !== GESTION.id) {
    mal(`La gestión actual es "${actual.nombre}", el config apunta a "${GESTION.nombre}". ` +
      `Actualiza ALCANCE/GESTION en demo.config.ts o marca la otra como actual.`);
  } else {
    /* fechaInicio/fechaFin llegan formateadas en español ("03 de febrero de 2025");
       el ISO usable está en los campos *Raw (curso.service / periodo.service). */
    ok(`Gestión actual = ${actual.nombre} (${String(actual.fechaInicioRaw).slice(0, 10)} → ${String(actual.fechaFinRaw).slice(0, 10)})`);
  }

  if (actual && (incluye("secretaria") || incluye("docente"))) {
    const curso = (await (await api.get(`/api/cursos/${ALCANCE.cursoId}`, admin)).json()).data;
    if (!curso) mal(`Curso ${ALCANCE.cursoId} no existe`);
    else {
      const dentro = new Date(ALCANCE.fechaFalta) >= new Date(curso.fechaInicioRaw)
        && new Date(ALCANCE.fechaFalta) <= new Date(curso.fechaFinRaw);
      dentro
        ? ok(`Curso "${curso.nombre}" vigente para ${ALCANCE.fechaFalta}`)
        : mal(`"${ALCANCE.fechaFalta}" cae fuera de la vigencia del curso (${curso.fechaInicioRaw} → ${curso.fechaFinRaw}). ` +
              "El server responde 'La fecha está fuera de la vigencia del curso'.");

      const paralelo = (curso.paralelos ?? []).find((p: any) => p.id === ALCANCE.paraleloId);
      if (!paralelo) mal(`El paralelo ${ALCANCE.paraleloId} no pertenece al curso configurado`);
      else {
        const llenos = (paralelo.matriculasCount ?? paralelo._count?.matriculas ?? 0) >= paralelo.capacidadMaxima;
        llenos
          ? mal(`"${paralelo.nombre}" está lleno (${paralelo.capacidadMaxima}) — la matrícula del Acto 2 fallará`)
          : ok(`Paralelo "${paralelo.nombre}" con cupo (capacidad ${paralelo.capacidadMaxima})`);

        const dias: string[] = (paralelo.horarios ?? []).map((h: any) => h.diaSemana);
        // Date#getDay: 0=domingo. El enum DiaSemana del schema es español sin tildes.
        const DIA_SEMANA = ["DOMINGO", "LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES", "SABADO"] as const;
        const diaIso = DIA_SEMANA[new Date(`${ALCANCE.fechaFalta}T12:00:00Z`).getUTCDay()];
        dias.includes(diaIso)
          ? ok(`${ALCANCE.fechaFalta} (${diaIso}) es día de cursada: ${dias.join(", ")}`)
          : mal(`${ALCANCE.fechaFalta} cae en ${diaIso}, sin clase. Este paralelo dicta: ${dias.join(", ")}. Cambia DEMO_FECHA.`);
      }
    }

    const feriados: any[] = (await (await api.get("/api/feriados-academicos?estado=true", admin)).json()).data ?? [];
    const [, mesFer, diaFer] = ALCANCE.fechaFalta.split("-").map(Number);
    const golpe = feriados.find((f: any) => f.mes === mesFer && f.dia === diaFer);
    golpe ? mal(`${ALCANCE.fechaFalta} es feriado: "${golpe.nombre}" — el server bloquea la asistencia`)
          : ok(`${ALCANCE.fechaFalta} no es feriado académico`);
  }

  /* 2 · Secretaria con permiso real de matrícula --------------------- */
  const sec = await entrar(api, ACTORES.secretaria.correo).catch(() => null);
  if (!sec) {
    mal(`No se puede iniciar sesión como ${ACTORES.secretaria.correo}. El seed 14_permisos_roles.py crea el ROL ` +
        "SECRETARIA pero NINGÚN usuario: créalo desde /usuarios como administrador.");
  } else {
    const permisos: string[] = sec.permisos;
    for (const p of ["matriculas:crear", "estudiantes:crear", "estudiantes:editar"]) {
      permisos.includes(p) ? ok(`Secretaría tiene ${p}`) : mal(`A la Secretaría le falta ${p}`);
    }
    permisos.includes("dashboard:listar")
      ? mal("La Secretaría SÍ tiene dashboard:listar: podría entrar a /predicciones y el Acto 4 perdería valor demostrativo")
      : ok("La Secretaría NO tiene dashboard:listar (no ve Alertas Inteligentes: el relato de roles se mantiene)");
  }

  /* 3 · Normaliza el setup obligatorio del docente ------------------- */
  const intento = await api.post("/api/auth/iniciar-sesion", { data: { correo: ACTORES.docente.correo, contrasena: PASSWORD } });
  const cuerpo = await intento.json();
  if (cuerpo.data?.requiereSetup ?? cuerpo.requiereSetup) {
    const tokenTemporal = cuerpo.tokenTemporal ?? cuerpo.data?.tokenTemporal;
    if (process.env.DOCENTE_SETUP === "0") {
      mal(`El docente ${ACTORES.docente.correo} exige cambio de contraseña y DOCENTE_SETUP=0.`);
    } else {
      const r = await api.post("/api/auth/completar-setup", {
        data: { tokenTemporal, contrasenaNueva: PASSWORD, activarMfa: false },
      });
      r.ok()
        ? ok(`Setup del docente normalizado (contraseña Itcedu123* , MFA desactivado)` +
             ` — re-escrito con la MISMA contraseña, solo cambia contrasenaCambiadaEn`)
        : mal(`completar-setup falló: ${r.status()} ${await r.text()}`);
    }
  } else if (intento.ok() && cuerpo.success) {
    ok(`Docente ${ACTORES.docente.correo} inicia sesión sin paso de setup`);
  } else {
    mal(`Login docente rechazado: ${JSON.stringify(cuerpo).slice(0, 200)}`);
  }

  /* 4 · El docente ve el paralelo objetivo ---------------------------- */
  const docente = await entrar(api, ACTORES.docente.correo).catch(() => null);
  if (docente) {
    const paralelos: any[] = (await (await api.get("/api/docente-panel/mis-paralelos", docente)).json()).data ?? [];
    const objetivo = paralelos.find((p: any) => p.id === ALCANCE.paraleloId);
    objetivo
      ? ok(`Docente "${docente.nombre}" tiene "${objetivo.nombre} · ${objetivo.cursoNombre ?? ""}" en la gestión actual`)
      : mal(`El docente no ve el paralelo ${ALCANCE.paraleloId}. Ve: ` +
            paralelos.map((p: any) => `${p.nombre}(${p.cursoNombre ?? "?"})`).join(", ") || "ninguno");

    if (objetivo) {
      const actividades: any[] = (await (await api.get(`/api/docente-panel/paralelos/${ALCANCE.paraleloId}/actividades`, docente)).json()).data ?? [];
      actividades.length
        ? ok(`${actividades.length} actividades existentes (no falta crear una para calificar)`)
        : mal("Sin actividades: el Acto 3 debe crear una antes de guardar la nota");

      /* El panel docente lista solo quienes ya tienen fila de asistencia ese día
         (panel.service.ts:465-487); con el día vacío el mismo endpoint devuelve la
         nómina de matrícula con id="" (:493-500), así que la señal de "día ocupado"
         son las filas CON id. La Fase 2 necesita las 3 fechas abiertas a la vez. */
      for (const fecha of ALCANCE.fechasFaltas) {
        const nomina: any[] = (await (await api.get(
          `/api/docente-panel/paralelos/${ALCANCE.paraleloId}/asistencias?fecha=${fecha}`,
          docente,
        )).json()).data ?? [];
        const registradas = nomina.filter((n: any) => n.id);
        registradas.length
          ? soloDepuracion || !incluye("docente")
            ? ok(`(esta corrida no graba al docente) Nómina de ${fecha} ocupada (${registradas.length} filas)`)
            : mal(`La nómina de ${fecha} tiene ${registradas.length} filas ya registradas: ${ESTUDIANTE_DEMO.apellido} no aparecerá. ` +
                `Ejecuta "npm run abrir-nomina" (respaldo CSV + DELETE, reversible con "npm run restaurar-nomina").`)
          : ok(`Nómina de ${fecha} abierta: la Fase 2 lista la matrícula completa (${nomina.length} estudiantes)`);
      }
    }
  }

  /* 5 · Estado de la demo + identidad de app para la Fase 4 ------------ */
  /* Se limpia la corrida anterior PERO se conserva la identidad que inscribió
     02-secretaria: los 4 archivos se graban en corridas separadas y 03-docente /
     04-gerente necesitan saber a qué estudiante buscar. */
  const PERSISTENTES = ["estudianteDemo", "appUsuarioDemo", "passwordDemo", "estudianteIdDemo"];
  const previo = existsSync(cookies) ? JSON.parse(readFileSync(cookies, "utf-8")) : {};
  writeFileSync(
    cookies,
    JSON.stringify(
      Object.fromEntries(PERSISTENTES.filter((k) => previo[k] !== undefined).map((k) => [k, previo[k]])),
      null,
      2,
    ),
    "utf-8",
  );
  previo.estudianteDemo
    ? ok(`Estado conservado: ${previo.estudianteDemo.apellido} ${previo.estudianteDemo.nombre} · app ${previo.appUsuarioDemo}`)
    : console.log("  · sin estudianteDemo (02 lo escribirá; 03/04 usan el último de CANDIDATOS_ESTUDIANTE)");

  // La Fase 3 sondea la persistencia asíncrona con la cookie del gerente; globalSetup
  // corre en otro proceso que los workers, por eso se guarda en disco.
  const gerente = await entrar(api, ACTORES.gerente.correo);
  guardar("jwtGerente", gerente.jwt);
  guardar("gestionActualId", actual?.id ?? null);

  /* La Fase 4 entra a la app Flutter con las credenciales de ALUMNO (appUsuario +
     contraseña de app), no con las del panel web. Si el login falla aquí, la Fase 4
     está condenada: se corta la preflight con el mensaje accionable. */
  if (incluye("movil")) {
    const app = await api.post("/api/mobile/estudiantes/iniciar-sesion", {
      data: { appUsuario: APP_ESTUDIANTE.appUsuario, contrasena: APP_ESTUDIANTE.contrasena },
    });
    const cuerpoApp = await app.json().catch(() => ({}) as any);
    app.ok() && cuerpoApp.success
      ? ok(`Fase 4 entra a la app como ${APP_ESTUDIANTE.appUsuario} · ${cuerpoApp.data?.nombre ?? ""} ${cuerpoApp.data?.apellido ?? ""}`)
      : mal(`Login móvil falló para ${APP_ESTUDIANTE.appUsuario}: ${JSON.stringify(cuerpoApp).slice(0, 140)}. ` +
            `Usá DEMO_APP_USUARIO/DEMO_APP_PASSWORD de un alumno con appHabilitada=true y dosFactorHabilitado=false.`);
  } else {
    console.log("  · login de la app móvil no comprobado (ningún spec seleccionado graba al estudiante)");
  }

  /* El build de Flutter se sirve aparte (npm run flutter:serve). Si no responde, la
     Fase 4 se salta con test.skip y la defensa pierde su cierre visual. */
  if (!incluye("movil")) {
    console.log("  · Flutter Web no hace falta en esta corrida (no se graba al estudiante)");
  } else if (!MOBILE_WEB_URL) {
    ok("MOBILE_WEB_URL vacío: la Fase 4 se omite");
  } else {
    const bootstrap = await api
      .get(`${MOBILE_WEB_URL.replace(/\/$/, "")}/flutter_bootstrap.js`)
      .catch(() => null);
    bootstrap?.ok()
      ? ok(`Flutter Web servido en ${MOBILE_WEB_URL}`)
      : mal(`Flutter Web no responde en ${MOBILE_WEB_URL}: ` +
            `"cd mobile && flutter build web" (sin --web-renderer) y luego "npm run flutter:serve".`);
  }

  await api.dispose();
  if (fallos.length) throw new Error(`\nPreflight fallido:\n - ${fallos.join("\n - ")}`);
  console.log("  ✓ Todo listo para grabar la defensa\n");
}

function guardar(clave: string, valor: unknown): void {
  const actual = existsSync(cookies) ? JSON.parse(readFileSync(cookies, "utf-8")) : {};
  actual[clave] = valor;
  writeFileSync(cookies, JSON.stringify(actual, null, 2), "utf-8");
}

/** Login por API. La sesión viene en la cookie httpOnly `jwt` (auth.controller.ts:40). */
async function entrar(api: any, correo: string) {
  const r = await api.post("/api/auth/iniciar-sesion", { data: { correo, contrasena: PASSWORD } });
  const body = await r.json();
  if (!r.ok() || !body.success) throw new Error(`login ${correo}: ${JSON.stringify(body).slice(0, 160)}`);

  const setCookie = r.headers()["set-cookie"] ?? "";
  const jwt = (Array.isArray(setCookie) ? setCookie.join(";") : setCookie).match(/jwt=([^;]+)/)?.[1];
  if (!jwt) throw new Error(`No se recibió la cookie jwt para ${correo}`);

  const u = body.data;
  return {
    jwt,
    headers: { Cookie: `jwt=${jwt}` },
    rol: u.rol?.nombre as string,
    nombre: u.nombreUsuario as string,
    permisos: (u.rol?.permisos ?? []).map((p: any) => (typeof p === "string" ? p : p.nombre)) as string[],
  };
}

/* `npm run preflight` ejecuta el archivo suelto; dentro de Playwright lo llama el
   globalSetup y este gancho no dispara. */
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  preflight().catch((error) => {
    console.error(error.message ?? error);
    process.exit(1);
  });
}
