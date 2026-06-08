import { ref } from "vue";
import type {
  TipoReporte,
  FilaMatriculado,
  FilaAsistencia,
  FilaCalificacion,
  ColumnaActividad,
  FilaDocente,
  ResumenEjecutivo,
  ReporteMeta,
} from "@/modules/reportes/types/reportes.types";

const TITULOS: Record<TipoReporte, string> = {
  MATRICULADOS_POR_CURSO: "Nómina de Estudiantes Matriculados por Curso",
  ASISTENCIA_CONSOLIDADA: "Consolidado de Asistencia por Paralelo",
  CALIFICACIONES_FINALES: "Registro de Calificaciones Finales",
  DOCENTES_POR_PERIODO: "Nómina de Docentes por Gestión",
  RESUMEN_EJECUTIVO_GESTION: "Resumen Ejecutivo de Gestión Académica",
};

const INSTITUTO = "Instituto Técnico Columbia";

export function useExportReporte() {
  const exportandoPdf = ref(false);
  const exportandoExcel = ref(false);
  const exportandoWord = ref(false);

  async function exportarPdf(params: {
    tipo: TipoReporte;
    meta: ReporteMeta;
    datos: FilaMatriculado[] | FilaAsistencia[] | FilaCalificacion[] | FilaDocente[];
    columnasActividades?: ColumnaActividad[];
    resumen?: ResumenEjecutivo | null;
  }) {
    exportandoPdf.value = true;
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");

      const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const titulo = TITULOS[params.tipo];
      const pageW = doc.internal.pageSize.getWidth();

      // Load and embed logo
      const logoPath = "/images/logos/logo-light-itc.webp";
      let logoImg: HTMLImageElement | null = null;
      
      try {
        logoImg = await new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = logoPath;
        });
      } catch (e) {
        console.warn("No se pudo cargar el logo, usando texto alternativo");
      }

      doc.setFillColor(30, 58, 95);
      doc.rect(0, 0, pageW, 22, "F");
      
      if (logoImg) {
        const logoWidth = 15;
        const logoHeight = 15;
        doc.addImage(logoImg, "WEBP", 10, 4, logoWidth, logoHeight);
      } else {
        doc.setFontSize(7);
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.text("ITC", 10, 12);
      }
      
      doc.setFontSize(13);
      doc.setTextColor(255, 255, 255);
      doc.text(INSTITUTO, pageW / 2, 9, { align: "center" });
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.text(titulo, pageW / 2, 16, { align: "center" });

      doc.setFontSize(8);
      doc.setTextColor(80, 80, 80);
      doc.text(`Período: ${params.meta.periodoNombre}`, 10, 28);
      doc.text(`Generado: ${params.meta.generadoEn}`, pageW - 10, 28, { align: "right" });
      doc.text(`Por: ${params.meta.generadoPor}`, pageW - 10, 33, { align: "right" });

      const { head, body } = buildTableData(params.tipo, params.datos as FilaMatriculado[], params.columnasActividades);

      autoTable(doc, {
        head,
        body,
        startY: 38,
        styles: { fontSize: 7, cellPadding: 2 },
        headStyles: { fillColor: [30, 58, 95], textColor: 255, fontStyle: "bold" },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: 10, right: 10 },
        didDrawPage: (data) => {
          const pageCount = doc.getNumberOfPages();
          const pageNum = data.pageNumber;
          doc.setFontSize(7);
          doc.setTextColor(150);
          doc.text(
            `Generado el ${params.meta.generadoEn} | Sistema Académico ITC | Página ${pageNum} de ${pageCount}`,
            pageW / 2,
            doc.internal.pageSize.getHeight() - 5,
            { align: "center" },
          );
        },
      });

      doc.save(`${params.tipo}_${Date.now()}.pdf`);
    } finally {
      exportandoPdf.value = false;
    }
  }

  async function exportarExcel(params: {
    tipo: TipoReporte;
    meta: ReporteMeta;
    datos: FilaMatriculado[] | FilaAsistencia[] | FilaCalificacion[] | FilaDocente[];
    columnasActividades?: ColumnaActividad[];
  }) {
    exportandoExcel.value = true;
    try {
      const ExcelJS = await import("exceljs");
      const workbook = new ExcelJS.Workbook();
      const sheetName = params.tipo.replace(/_/g, " ").slice(0, 31);
      const sheet = workbook.addWorksheet(sheetName);

      const { columns, rows } = buildExcelData(params.tipo, params.datos as FilaMatriculado[], params.columnasActividades);
      const colCount = columns.length;

      const headerStyle = {
        font: { bold: true, color: { argb: "FFFFFFFF" }, size: 11 },
        fill: { type: "pattern" as const, pattern: "solid" as const, fgColor: { argb: "FF1E3A5F" } },
        alignment: { horizontal: "center" as const, vertical: "middle" as const },
      };

      sheet.mergeCells(1, 1, 1, colCount);
      const r1 = sheet.getRow(1);
      r1.getCell(1).value = INSTITUTO;
      Object.assign(r1.getCell(1), { font: { bold: true, size: 14 }, alignment: { horizontal: "center" as const } });
      r1.height = 24;

      sheet.mergeCells(2, 1, 2, colCount);
      const r2 = sheet.getRow(2);
      r2.getCell(1).value = TITULOS[params.tipo];
      Object.assign(r2.getCell(1), { font: { bold: true, size: 12 }, alignment: { horizontal: "center" as const } });
      r2.height = 20;

      sheet.mergeCells(3, 1, 3, colCount);
      const r3 = sheet.getRow(3);
      r3.getCell(1).value = `Período: ${params.meta.periodoNombre} | Generado: ${params.meta.generadoEn} | Por: ${params.meta.generadoPor}`;
      r3.getCell(1).font = { size: 9, color: { argb: "FF666666" } };
      r3.getCell(1).alignment = { horizontal: "center" as const };

      sheet.addRow([]);

      const headerRow = sheet.addRow(columns.map((c) => c.label));
      headerRow.eachCell((cell) => {
        Object.assign(cell, headerStyle);
      });
      headerRow.height = 18;

      rows.forEach((row, idx) => {
        const dataRow = sheet.addRow(row);
        if (idx % 2 === 1) {
          dataRow.eachCell((cell) => {
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEFF6FF" } };
          });
        }
      });

      sheet.columns = columns.map((c, i) => ({
        key: String(i),
        width: Math.max(c.label.length + 4, 14),
      }));

      (sheet.views as any) = [{ state: "frozen", ySplit: 5 }];

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${params.tipo}_${Date.now()}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      exportandoExcel.value = false;
    }
  }

  async function exportarWord(params: {
    tipo: TipoReporte;
    meta: ReporteMeta;
    datos: FilaMatriculado[] | FilaAsistencia[] | FilaCalificacion[] | FilaDocente[];
    columnasActividades?: ColumnaActividad[];
  }) {
    exportandoWord.value = true;
    try {
      const {
        Document,
        Packer,
        Paragraph,
        Table,
        TableRow,
        TableCell,
        TextRun,
        AlignmentType,
        WidthType,
        ShadingType,
        HeadingLevel,
      } = await import("docx");

      const titulo = TITULOS[params.tipo];
      const { columns, rows } = buildExcelData(params.tipo, params.datos as FilaMatriculado[], params.columnasActividades);

      const tableRows = [
        new TableRow({
          children: columns.map(
            (col) =>
              new TableCell({
                children: [new Paragraph({ children: [new TextRun({ text: col.label, bold: true, color: "FFFFFF", size: 18 })], alignment: AlignmentType.CENTER })],
                shading: { type: ShadingType.SOLID, color: "1E3A5F", fill: "1E3A5F" },
              }),
          ),
          tableHeader: true,
        }),
        ...rows.map(
          (row, ri) =>
            new TableRow({
              children: row.map(
                (cell) =>
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: String(cell ?? ""), size: 16 })] })],
                    shading: ri % 2 === 1 ? { type: ShadingType.SOLID, color: "EFF6FF", fill: "EFF6FF" } : undefined,
                  }),
              ),
            }),
        ),
      ];

      const doc = new Document({
        sections: [
          {
            properties: {
              page: {
                margin: { top: 1134, bottom: 1134, left: 1417, right: 1417 },
              },
            },
            children: [
              new Paragraph({
                children: [new TextRun({ text: INSTITUTO, bold: true, size: 32 })],
                heading: HeadingLevel.TITLE,
                alignment: AlignmentType.CENTER,
              }),
              new Paragraph({
                children: [new TextRun({ text: titulo, bold: true, size: 26 })],
                alignment: AlignmentType.CENTER,
              }),
              new Paragraph({
                children: [new TextRun({ text: `Período: ${params.meta.periodoNombre}`, size: 20 })],
                alignment: AlignmentType.CENTER,
              }),
              new Paragraph({
                children: [new TextRun({ text: `Generado: ${params.meta.generadoEn} por ${params.meta.generadoPor}`, size: 18, color: "666666" })],
                alignment: AlignmentType.CENTER,
              }),
              new Paragraph({ children: [] }),
              new Table({
                rows: tableRows,
                width: { size: 100, type: WidthType.PERCENTAGE },
              }),
              new Paragraph({ children: [] }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: "El presente reporte ha sido generado por el Sistema de Gestión Académica del Instituto Técnico Columbia para los fines que el portador estime convenientes.",
                    size: 18,
                    italics: true,
                    color: "666666",
                  }),
                ],
                alignment: AlignmentType.JUSTIFIED,
              }),
            ],
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${params.tipo}_${Date.now()}.docx`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      exportandoWord.value = false;
    }
  }

  return { exportandoPdf, exportandoExcel, exportandoWord, exportarPdf, exportarExcel, exportarWord };
}

function buildTableData(
  tipo: TipoReporte,
  datos: FilaMatriculado[],
  columnasActividades?: ColumnaActividad[],
): { head: string[][]; body: (string | number)[][] } {
  switch (tipo) {
    case "MATRICULADOS_POR_CURSO":
      return {
        head: [["#", "CI", "Ap. Paterno", "Ap. Materno", "Nombres", "Género", "F. Matrícula", "Pago", "Curso", "Paralelo", "Turno", "Docente", "Estado", "Resultado"]],
        body: (datos as FilaMatriculado[]).map((r) => [r.numero, r.ci, r.apellidoPaterno, r.apellidoMaterno, r.nombres, r.genero, r.fechaMatricula, r.tipoPago, r.curso, r.paralelo, r.turno, r.docente, r.estadoMatricula, r.aprobado === null ? "Sin datos" : r.aprobado ? "Aprobado" : "Reprobado"]),
      };
    case "ASISTENCIA_CONSOLIDADA":
      return {
        head: [["#", "CI", "Ap. Paterno", "Ap. Materno", "Nombres", "Total", "Presentes", "Ausentes", "Tardanzas", "Licencias", "% Asist.", "Estado"]],
        body: (datos as unknown as FilaAsistencia[]).map((r) => [r.numero, r.ci, r.apellidoPaterno, r.apellidoMaterno, r.nombres, r.totalClases, r.presentes, r.ausentes, r.tardanzas, r.licencias, `${r.pctAsistencia}%`, r.estado]),
      };
    case "CALIFICACIONES_FINALES": {
      const cols = columnasActividades ?? [];
      return {
        head: [["#", "CI", "Ap. Paterno", "Ap. Materno", "Nombres", ...cols.map((c) => `${c.titulo} (${c.pesoPct}%)`), "Prom.", "Estado"]],
        body: (datos as unknown as FilaCalificacion[]).map((r) => [r.numero, r.ci, r.apellidoPaterno, r.apellidoMaterno, r.nombres, ...cols.map((c) => r.notasPorActividad[c.id] ?? 0), r.promedioPonderado, r.estado]),
      };
    }
    case "DOCENTES_POR_PERIODO":
      return {
        head: [["#", "CI", "Ap. Paterno", "Ap. Materno", "Nombres", "Género", "Especialidad", "Grado", "Teléfono", "Correo", "Cursos", "Paralelos", "Estudiantes"]],
        body: (datos as unknown as FilaDocente[]).map((r) => [r.numero, r.ci, r.apellidoPaterno, r.apellidoMaterno, r.nombres, r.genero, r.especialidad, r.gradoAcademico, r.telefono, r.correo, r.cursosAsignados, r.paralelos, r.totalEstudiantes]),
      };
    default:
      return { head: [], body: [] };
  }
}

function buildExcelData(
  tipo: TipoReporte,
  datos: FilaMatriculado[],
  columnasActividades?: ColumnaActividad[],
): { columns: { label: string }[]; rows: (string | number)[][] } {
  const { head, body } = buildTableData(tipo, datos, columnasActividades);
  return {
    columns: (head[0] ?? []).map((h) => ({ label: h })),
    rows: body,
  };
}
