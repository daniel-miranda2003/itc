import { DocentePanelRepository } from "@/modules/docente-panel/docentePanel.repository";
import { ParaleloInfo, HorarioInfo, HorarioAgrupado, EstudianteInfo, ParaleloDetalle } from "@/modules/docente-panel/docentePanel.entity";

const DIA_ORDEN: Record<string, number> = {
  LUNES: 1, MARTES: 2, MIERCOLES: 3, JUEVES: 4, VIERNES: 5, SABADO: 6, DOMINGO: 7,
};

export class DocentePanelService {
  static async misParalelos(docenteId: string): Promise<ParaleloInfo[]> {
    const rows = await DocentePanelRepository.findParalelosByDocenteId(docenteId);

    return rows.map(
      (r: any) =>
        new ParaleloInfo({
          id: r.id,
          codigo: r.codigo,
          nombre: r.nombre,
          turno: r.turno,
          cursoId: r.cursoId,
          cursoNombre: r.cursos?.nombre,
          cursoCosto: r.cursos?.costo?.toString(),
          modalidadNombre: r.cursos?.modalidades?.nombre,
          programaNombre: r.cursos?.programas?.nombre,
          periodoNombre: r.cursos?.periodos_academicos?.nombre,
          estudiantesCount: r._count?.matriculas ?? 0,
        }),
    );
  }

  static async miHorario(docenteId: string): Promise<HorarioAgrupado[]> {
    const rows = await DocentePanelRepository.findHorariosByDocenteId(docenteId);

    const horarios = rows.map(
      (h: any) =>
        new HorarioInfo({
          id: h.id,
          diaSemana: h.diaSemana,
          horaInicio: h.horaInicio,
          horaFin: h.horaFin,
          aulaId: h.aulaId,
          aulaNombre: h.aulas?.nombre,
          aulaCodigo: h.aulas?.codigo,
          paraleloId: h.paraleloId,
          paraleloNombre: h.paralelos?.nombre,
          paraleloCodigo: h.paralelos?.codigo,
          cursoId: h.paralelos?.cursoId,
          cursoNombre: "",
        }),
    );

    const agrupados = new Map<string, HorarioInfo[]>();
    for (const h of horarios) {
      const dia = h.diaSemana;
      if (!agrupados.has(dia)) agrupados.set(dia, []);
      agrupados.get(dia)!.push(h);
    }

    return Array.from(agrupados.entries())
      .map(
        ([diaSemana, list]) =>
          new HorarioAgrupado({
            diaSemana,
            horarios: list.sort((a, b) =>
              a.horaInicio.localeCompare(b.horaInicio),
            ),
          }),
      )
      .sort(
        (a, b) =>
          (DIA_ORDEN[a.diaSemana] ?? 99) - (DIA_ORDEN[b.diaSemana] ?? 99),
      );
  }

  static async estudiantesDeParalelo(
    paraleloId: string,
    docenteId: string,
  ): Promise<ParaleloDetalle> {
    const paralelo = await DocentePanelRepository.findParaleloById(paraleloId);
    if (!paralelo) throw new Error("Paralelo no encontrado");
    if (paralelo.docenteId !== docenteId) {
      throw new Error("No tienes acceso a este paralelo");
    }

    const rows = await DocentePanelRepository.findEstudiantesByParaleloId(paraleloId);
    const horarioRows = await DocentePanelRepository.findHorariosByParaleloId(paraleloId);

    const estudiantes = rows.map(
      (r: any) =>
        new EstudianteInfo({
          id: r.estudiantes.id,
          nombre: r.estudiantes.nombre,
          apellido: r.estudiantes.apellido,
          segundoApellido: r.estudiantes.segundoApellido,
          ci: r.estudiantes.ci,
          correo: r.estudiantes.correo,
          telefono: r.estudiantes.telefono,
          imagen: r.estudiantes.imagen,
          matriculaId: r.id,
          fechaMatricula: r.fechaMatricula,
        }),
    );

    const horarios = horarioRows.map(
      (h: any) =>
        new HorarioInfo({
          id: h.id,
          diaSemana: h.diaSemana,
          horaInicio: h.horaInicio,
          horaFin: h.horaFin,
          aulaId: h.aulaId,
          aulaNombre: h.aulas?.nombre,
          aulaCodigo: h.aulas?.codigo,
          paraleloId,
          paraleloNombre: paralelo.nombre,
          paraleloCodigo: paralelo.codigo,
          cursoId: paralelo.cursoId,
          cursoNombre: paralelo.cursos?.nombre || "",
        }),
    );

    return new ParaleloDetalle({
      paraleloId: paralelo.id,
      paraleloNombre: paralelo.nombre,
      paraleloCodigo: paralelo.codigo,
      turno: paralelo.turno,
      cursoId: paralelo.cursoId,
      cursoNombre: paralelo.cursos?.nombre || "",
      cursoCosto: paralelo.cursos?.costo?.toString() || "0",
      modalidadNombre: paralelo.cursos?.modalidades?.nombre || "",
      programaNombre: paralelo.cursos?.programas?.nombre || "",
      periodoNombre: paralelo.cursos?.periodos_academicos?.nombre || "",
      horarios,
      estudiantes,
      estudiantesCount: estudiantes.length,
    });
  }
}
