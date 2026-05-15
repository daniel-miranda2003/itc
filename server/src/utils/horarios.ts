export interface BloqueHorario {
  id?: string;
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
  aulaId: string;
  docenteId?: string;
  paraleloId?: string;
  paraleloNombre?: string;
  cursoId?: string;
}

export interface ConflictoHorario {
  bloque1: BloqueHorario;
  bloque2: BloqueHorario;
  tipo: "AULA" | "DOCENTE" | "INTERVALO_INVALIDO" | "DB_CONFLICT";
  mensaje: string;
}

export function haySolapamientoTiempo(
  h1: BloqueHorario,
  h2: BloqueHorario,
): boolean {
  return h1.horaInicio < h2.horaFin && h1.horaFin > h2.horaInicio;
}

export function detectarSolapamientosInternos(
  bloques: BloqueHorario[],
): ConflictoHorario[] {
  const conflictos: ConflictoHorario[] = [];

  for (let i = 0; i < bloques.length; i++) {
    const b1 = bloques[i];

    if (b1.horaFin <= b1.horaInicio) {
      conflictos.push({
        bloque1: b1,
        bloque2: b1,
        tipo: "INTERVALO_INVALIDO",
        mensaje: `Horario inválido: ${b1.horaInicio} a ${b1.horaFin} (${b1.paraleloNombre || "Bloque " + (i + 1)})`,
      });
    }

    for (let j = i + 1; j < bloques.length; j++) {
      const b2 = bloques[j];

      if (b1.diaSemana !== b2.diaSemana) continue;

      if (haySolapamientoTiempo(b1, b2)) {
        if (b1.aulaId === b2.aulaId) {
          conflictos.push({
            bloque1: b1,
            bloque2: b2,
            tipo: "AULA",
            mensaje: `Cruce de AULA: ${b1.paraleloNombre || "P1"} y ${b2.paraleloNombre || "P2"} coinciden en la misma aula el ${b1.diaSemana} de ${b1.horaInicio}-${b1.horaFin} y ${b2.horaInicio}-${b2.horaFin}`,
          });
        }

        if (b1.docenteId && b2.docenteId && b1.docenteId === b2.docenteId) {
          conflictos.push({
            bloque1: b1,
            bloque2: b2,
            tipo: "DOCENTE",
            mensaje: `Cruce de DOCENTE: El mismo docente está asignado en ${b1.paraleloNombre || "P1"} y ${b2.paraleloNombre || "P2"} simultáneamente el ${b1.diaSemana}`,
          });
        }
      }
    }
  }

  return conflictos;
}
