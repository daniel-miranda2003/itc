import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ALCANCE } from "./demo.config";

/**
 * Abre (o cierra) el HUECO DE NÓMINA que necesita el Acto 3.
 *
 * Por qué existe: la lista de asistencia del panel docente se arma con las filas de
 * `asistencias` que YA existen para la fecha (panel.service.ts:465-487) y solo cae a
 * la nómina de matrícula cuando no hay ninguna (panel.service.ts:493). El seed llenó
 * los 77 días de cursada del paralelo, así que un matriculado nuevo nunca aparece.
 *
 * Qué hace: respalda en CSV las filas de (paralelo, fecha) con COPY y las borra con
 * psql dentro de itc-postgres. Con --restore vuelve a cargar ese mismo CSV.
 *
 * Efecto secundario conocido: las filas sembradas viven a 04:00Z (medianoche La Paz)
 * y la app escribe a 00:00Z, así que el upsert compuesto
 * (estudianteId_paraleloId_fecha) no las coincide. Sin hueco abierto, cada guardado
 * de la UI duplica el día; con el hueco abierto el día queda con las filas limpias
 * que escribe el propio Acto 3.
 */

/** Fechas del relato: ALCANCE.fechasFaltas (3 días consecutivos de cursada). */
const FECHAS = (process.env.DEMO_FECHAS ?? ALCANCE.fechasFaltas.join(",")).split(",").map((d) => d.trim());
for (const f of FECHAS) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f)) throw new Error(`Fecha inválida: "${f}" (se espera YYYY-MM-DD)`);
}
if (!/^[0-9a-f-]{36}$/.test(ALCANCE.paraleloId)) {
  throw new Error(`paraleloId inválido: "${ALCANCE.paraleloId}"`);
}

const contenedor = process.env.PSQL_CONTAINER ?? "itc-postgres";
const usuario = process.env.PSQL_USER ?? "daniel";
const base = process.env.PSQL_DB ?? "itc";

function psql(sql: string, input?: string): string {
  return execFileSync(
    "docker",
    ["exec", "-i", contenedor, "psql", "-U", usuario, "-d", base, "-v", "ON_ERROR_STOP=1", "-Atqc", sql],
    { encoding: "utf-8", input, maxBuffer: 64 * 1024 * 1024 },
  ).trim();
}

const restaurar = process.argv.includes("--restore");

for (const FECHA of FECHAS) {
  const respaldo = join(
    dirname(fileURLToPath(import.meta.url)),
    `.demo-nomina-${ALCANCE.paraleloId.slice(0, 8)}-${FECHA}.csv`,
  );
  const filtro = `"paraleloId"='${ALCANCE.paraleloId}' AND fecha::date='${FECHA}'`;

  if (restaurar) {
    if (!existsSync(respaldo)) {
      console.log(`   · sin respaldo para ${FECHA}: se salta`);
      continue;
    }
    const csv = readFileSync(respaldo, "utf-8");
    const ya = Number(psql(`SELECT count(*) FROM asistencias WHERE ${filtro};`) || "0");
    if (ya > 0) {
      console.log(`   · ${FECHA} ya tiene ${ya} filas; no se duplica la restauración`);
    } else {
      psql("\\copy asistencias FROM STDIN WITH (FORMAT csv, HEADER true)", csv);
      console.log(`   ✓ Nómina de ${FECHA} restaurada desde ${respaldo}`);
    }
  } else {
    const filas = Number(psql(`SELECT count(*) FROM asistencias WHERE ${filtro};`) || "0");
    if (filas === 0) {
      console.log(`   ✓ ${FECHA} ya está abierta (0 filas): la Fase 2 usa la nómina de matrícula`);
    } else {
      const csv = psql(`COPY (SELECT * FROM asistencias WHERE ${filtro}) TO STDOUT WITH (FORMAT csv, HEADER true);`);
      writeFileSync(respaldo, csv + "\n", "utf-8");
      psql(`DELETE FROM asistencias WHERE ${filtro};`);
      const despues = Number(psql(`SELECT count(*) FROM asistencias WHERE ${filtro};`) || "0");
      if (despues !== 0) throw new Error(`Borrado parcial: quedan ${despues} filas en ${FECHA}`);
      console.log(`   ✓ Hueco abierto: ${filas} filas de ${FECHA} movidas a ${respaldo}`);
    }
  }
}
if (!restaurar) console.log("     Restore: npm run restaurar-nomina");

