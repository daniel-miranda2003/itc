import { DocentePanelRepository } from "@/modules/docente-panel/docentePanel.repository";
import { ParaleloInfo, HorarioInfo, HorarioAgrupado, EstudianteInfo } from "@/modules/docente-panel/docentePanel.entity";
const DIA_ORDEN = {
    LUNES: 1, MARTES: 2, MIERCOLES: 3, JUEVES: 4, VIERNES: 5, SABADO: 6, DOMINGO: 7,
};
export class DocentePanelService {
    static async misParalelos(docenteId) {
        const rows = await DocentePanelRepository.findParalelosByDocenteId(docenteId);
        return rows.map((r) => new ParaleloInfo({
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
        }));
    }
    static async miHorario(docenteId) {
        const rows = await DocentePanelRepository.findHorariosByDocenteId(docenteId);
        const horarios = rows.map((h) => new HorarioInfo({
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
        }));
        const agrupados = new Map();
        for (const h of horarios) {
            const dia = h.diaSemana;
            if (!agrupados.has(dia))
                agrupados.set(dia, []);
            agrupados.get(dia).push(h);
        }
        return Array.from(agrupados.entries())
            .map(([diaSemana, list]) => new HorarioAgrupado({
            diaSemana,
            horarios: list.sort((a, b) => a.horaInicio.localeCompare(b.horaInicio)),
        }))
            .sort((a, b) => (DIA_ORDEN[a.diaSemana] ?? 99) - (DIA_ORDEN[b.diaSemana] ?? 99));
    }
    static async estudiantesDeParalelo(paraleloId, docenteId) {
        const paralelo = await DocentePanelRepository.findParaleloById(paraleloId);
        if (!paralelo)
            throw new Error("Paralelo no encontrado");
        if (paralelo.docenteId !== docenteId) {
            throw new Error("No tienes acceso a este paralelo");
        }
        const rows = await DocentePanelRepository.findEstudiantesByParaleloId(paraleloId);
        const estudiantes = rows.map((r) => new EstudianteInfo({
            id: r.estudiantes.id,
            nombre: r.estudiantes.nombre,
            apellido: r.estudiantes.apellido,
            segundoApellido: r.estudiantes.segundoApellido,
            ci: r.estudiantes.ci,
            correo: r.estudiantes.correo,
            imagen: r.estudiantes.imagen,
            matriculaId: r.id,
            fechaMatricula: r.fechaMatricula,
        }));
        return {
            estudiantes,
            cursoNombre: paralelo.cursos?.nombre || "",
            paraleloNombre: paralelo.nombre || "",
        };
    }
}
