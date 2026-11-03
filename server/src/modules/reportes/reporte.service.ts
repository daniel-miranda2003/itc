import PDFDocument from "pdfkit";
import { ReporteRepository } from "@/modules/reportes/reporte.repository";
import { formatDateTime } from "@/utils/date";

export class ReporteService {
  static async obtenerPeriodos() {
    const periodos = await ReporteRepository.findPeriodos();
    return periodos.map((p) => ({
      ...p,
      fechaInicio: formatDateTime(p.fechaInicio),
      fechaFin: formatDateTime(p.fechaFin),
    }));
  }

  static async obtenerCursosByPeriodo(periodoId: string) {
    return ReporteRepository.findCursosByPeriodo(periodoId);
  }

  static async obtenerParalelosByCurso(cursoId: string) {
    return ReporteRepository.findParalelosByCurso(cursoId);
  }

  static async obtenerParalelosByPeriodo(periodoId: string) {
    return ReporteRepository.findParalelosByPeriodo(periodoId);
  }

  static async obtenerMatriculados(params: {
    periodoId: string;
    cursoId?: string;
    paraleloId?: string;
    estado?: string;
    usuarioNombre?: string;
  }) {
    const raw = await ReporteRepository.findMatriculados(params);

    const paraleloIds = [...new Set(raw.map((m) => m.paraleloId))];
    const aprobacionMap =
      await ReporteRepository.findAprobacionPorParalelos(paraleloIds);

    const data = raw.map((m, idx) => {
      const aprobacion = aprobacionMap[m.paraleloId]?.[m.estudianteId];
      return {
        numero: idx + 1,
        ci: m.estudiantes.ci ?? "",
        apellidoPaterno: m.estudiantes.apellido,
        apellidoMaterno: m.estudiantes.segundoApellido,
        nombres: m.estudiantes.nombre,
        genero: m.estudiantes.genero,
        fechaMatricula: formatDateTime(m.fechaMatricula),
        tipoPago: m.tipoPago,
        curso: m.paralelos.cursos.nombre,
        paralelo: m.paralelos.nombre,
        turno: m.paralelos.turno,
        docente: m.paralelos.docentes
          ? `${m.paralelos.docentes.apellido} ${m.paralelos.docentes.nombre}`
          : "",
        estadoMatricula: m.estado ? "Activo" : "Inactivo",
        aprobado: aprobacion?.aprobado ?? null,
        notaFinal: aprobacion?.notaFinal ?? null,
        pctAsistencia: aprobacion?.pctAsistencia ?? null,
        notaMin: aprobacion?.notaMin ?? null,
        asistenciaMin: aprobacion?.asistenciaMin ?? null,
        apruebaNota: aprobacion?.apruebaNota ?? null,
        apruebaAsistencia: aprobacion?.apruebaAsistencia ?? null,
      };
    });

    const periodoNombre =
      raw[0]?.paralelos?.cursos?.periodos_academicos?.nombre ?? "";

    return {
      data,
      meta: {
        total: data.length,
        periodoNombre,
        generadoEn: formatDateTime(new Date()),
        generadoPor: params.usuarioNombre ?? "Sistema",
      },
    };
  }

  static async obtenerAsistenciaConsolidada(params: {
    paraleloId: string;
    fechaDesde?: string;
    fechaHasta?: string;
    periodoId?: string;
    usuarioNombre?: string;
  }) {
    const raw = await ReporteRepository.findAsistenciaConsolidada(params);

    const periodo = params.periodoId
      ? await ReporteRepository.findPeriodoById(params.periodoId)
      : null;
    const periodoNombre = periodo?.nombre ?? "";

    const data = raw.map((r, idx) => ({
      numero: idx + 1,
      ci: r.estudiante.ci ?? "",
      apellidoPaterno: r.estudiante.apellido,
      apellidoMaterno: r.estudiante.segundoApellido,
      nombres: r.estudiante.nombre,
      totalClases: r.totalClases,
      presentes: r.presentes,
      ausentes: r.ausentes,
      tardanzas: r.tardanzas,
      licencias: r.licencias,
      pctAsistencia: r.pctAsistencia,
      estado: r.pctAsistencia >= 70 ? "Aprueba" : "Reprueba",
    }));

    return {
      data,
      meta: {
        total: data.length,
        periodoNombre,
        generadoEn: formatDateTime(new Date()),
        generadoPor: params.usuarioNombre ?? "Sistema",
      },
    };
  }

  static async obtenerCalificacionesFinales(params: {
    paraleloId: string;
    usuarioNombre?: string;
  }) {
    const { actividades, filas, notaMinAprobacion } =
      await ReporteRepository.findCalificacionesFinales(params);
    const data = filas.map((f, idx) => ({
      numero: idx + 1,
      ci: f.estudiante.ci ?? "",
      apellidoPaterno: f.estudiante.apellido,
      apellidoMaterno: f.estudiante.segundoApellido,
      nombres: f.estudiante.nombre,
      notasPorActividad: f.notasPorActividad,
      promedioPonderado: f.promedioPonderado,
      estado: f.aprobado ? "Aprobado" : "Reprobado",
      notaMinAprobacion,
    }));

    const columnasActividades = actividades.map((a) => ({
      id: a.id,
      titulo: a.titulo,
      pesoPct: a.pesoPct ? Number(a.pesoPct) : 0,
    }));

    return {
      data,
      columnasActividades,
      meta: {
        total: data.length,
        periodoNombre: "",
        generadoEn: formatDateTime(new Date()),
        generadoPor: params.usuarioNombre ?? "Sistema",
        notaMinAprobacion,
      },
    };
  }

  static async obtenerDocentesPorPeriodo(params: {
    periodoId: string;
    usuarioNombre?: string;
  }) {
    const raw = await ReporteRepository.findDocentesPorPeriodo(
      params.periodoId,
    );

    const data = raw.map((r, idx) => ({
      numero: idx + 1,
      ci: r.docente.ci,
      apellidoPaterno: r.docente.apellido,
      apellidoMaterno: r.docente.segundoApellido ?? "",
      nombres: r.docente.nombre,
      genero: r.docente.genero,
      especialidad: r.docente.especialidad ?? "",
      gradoAcademico: r.docente.gradoAcademico ?? "",
      telefono: r.docente.telefono,
      correo: r.docente.correo ?? "",
      cursosAsignados: r.cursos.join(", "),
      paralelos: r.paralelos.join(", "),
      totalEstudiantes: r.totalEstudiantes,
    }));

    return {
      data,
      meta: {
        total: data.length,
        periodoNombre: "",
        generadoEn: formatDateTime(new Date()),
        generadoPor: params.usuarioNombre ?? "Sistema",
      },
    };
  }

  static async generarPdfRiesgo(periodoId: string): Promise<Buffer> {
    const estudiantes =
      await ReporteRepository.findEstudiantesEnRiesgo(periodoId);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: "A4" });
      const chunks: Buffer[] = [];

      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const fechaActual = new Date().toLocaleDateString("es-BO", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      doc
        .fontSize(18)
        .font("Helvetica-Bold")
        .text("INSTITUTO TÉCNICO COLUMBIA", { align: "center" })
        .fontSize(10)
        .font("Helvetica")
        .text("Reporte de Estudiantes en Riesgo de Deserción", {
          align: "center",
        })
        .text(`Generado: ${fechaActual}`, { align: "center" })
        .moveDown(1);

      doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke("#cccccc").moveDown(1);

      if (estudiantes.length === 0) {
        doc
          .fontSize(12)
          .text(
            "No se encontraron estudiantes en riesgo para el período seleccionado.",
            { align: "center" },
          );
      } else {
        const pageWidth = 495;
        const colCi = 80;
        const colNombre = 150;
        const colCurso = 120;
        const colParalelo = 70;
        const colRiesgo = 75;

        doc.fontSize(9).font("Helvetica-Bold");
        const yHeader = doc.y;
        doc.text("CI", 50, yHeader, { width: colCi });
        doc.text("Nombre Completo", 50 + colCi, yHeader, { width: colNombre });
        doc.text("Curso", 50 + colCi + colNombre, yHeader, { width: colCurso });
        doc.text("Paralelo", 50 + colCi + colNombre + colCurso, yHeader, {
          width: colParalelo,
        });
        doc.text(
          "Riesgo",
          50 + colCi + colNombre + colCurso + colParalelo,
          yHeader,
          { width: colRiesgo },
        );
        doc.moveDown(0.5);

        doc
          .moveTo(50, doc.y)
          .lineTo(545, doc.y)
          .stroke("#cccccc")
          .moveDown(0.5);

        doc.font("Helvetica").fontSize(8);

        for (const est of estudiantes) {
          const nombreCompleto =
            `${est.estudiantes.apellido} ${est.estudiantes.segundoApellido ?? ""} ${est.estudiantes.nombre}`.trim();
          const riesgoPct = `${(est.riesgo01 * 100).toFixed(1)}%`;

          const yRow = doc.y;
          if (yRow > 720) {
            doc.addPage();
            doc.moveDown(0.5);
          }

          doc.text(est.estudiantes.ci ?? "", 50, doc.y, { width: colCi });
          doc.text(nombreCompleto, 50 + colCi, doc.y, { width: colNombre });
          doc.text(est.paralelos.cursos.nombre, 50 + colCi + colNombre, doc.y, {
            width: colCurso,
          });
          doc.text(
            est.paralelos.nombre,
            50 + colCi + colNombre + colCurso,
            doc.y,
            { width: colParalelo },
          );
          doc.text(
            riesgoPct,
            50 + colCi + colNombre + colCurso + colParalelo,
            doc.y,
            { width: colRiesgo },
          );
          doc.moveDown(0.4);
        }
      }

      doc.moveDown(2);
      doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke("#cccccc").moveDown(1);
      doc
        .fontSize(8)
        .font("Helvetica")
        .text("Documento generado automáticamente por el Sistema ITC", {
          align: "center",
        });

      doc.end();
    });
  }

  static async obtenerResumenEjecutivo(params: {
    periodoId: string;
    usuarioNombre?: string;
  }) {
    const resultado = await ReporteRepository.findResumenEjecutivo(
      params.periodoId,
    );

    return {
      data: resultado,
      meta: {
        total: resultado.kpis.totalMatriculados,
        periodoNombre: resultado.periodo?.nombre ?? "",
        generadoEn: formatDateTime(new Date()),
        generadoPor: params.usuarioNombre ?? "Sistema",
      },
    };
  }
}
