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
  const errorExport = ref<string | null>(null);

  async function exportarPdf(params: {
    tipo: TipoReporte;
    meta: ReporteMeta;
    datos:
      | FilaMatriculado[]
      | FilaAsistencia[]
      | FilaCalificacion[]
      | FilaDocente[];
    columnasActividades?: ColumnaActividad[];
    resumen?: ResumenEjecutivo | null;
  }) {
    errorExport.value = null;
    exportandoPdf.value = true;
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");

      const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });
      const titulo = TITULOS[params.tipo];
      const pageW = doc.internal.pageSize.getWidth();

      // Load and embed logo at high resolution
      let logoDataUrl: string | null = null;
      let logoAspectRatio = 1;
      try {
        const resultado = await cargarLogoComoPng();
        logoDataUrl = resultado.dataUrl;
        logoAspectRatio = resultado.aspectRatio;
      } catch (e) {
        console.warn("No se pudo cargar el logo, usando texto alternativo");
      }

      doc.setFillColor(30, 58, 95);
      doc.rect(0, 0, pageW, 22, "F");

      if (logoDataUrl) {
        const logoHeight = 16;
        const logoWidth = logoHeight * logoAspectRatio;
        doc.addImage(logoDataUrl, "PNG", 10, 4, logoWidth, logoHeight);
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
      doc.text(`Generado: ${params.meta.generadoEn}`, pageW - 10, 28, {
        align: "right",
      });
      doc.text(`Por: ${params.meta.generadoPor}`, pageW - 10, 33, {
        align: "right",
      });

      if (params.tipo === "RESUMEN_EJECUTIVO_GESTION") {
        renderResumenEjecutivo(doc, autoTable, params);
      } else {
        const { head, body } = buildTableData(
          params.tipo,
          params.datos as FilaMatriculado[],
          params.columnasActividades,
        );
        autoTable(doc, {
          head,
          body,
          startY: 38,
          styles: { fontSize: 7, cellPadding: 2 },
          headStyles: {
            fillColor: [30, 58, 95],
            textColor: 255,
            fontStyle: "bold",
          },
          alternateRowStyles: { fillColor: [248, 250, 252] },
          margin: { left: 10, right: 10 },
        });
      }

      // Footer on all pages
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(7);
        doc.setTextColor(150);
        doc.text(
          `Generado el ${params.meta.generadoEn} | Sistema Académico ITC | Página ${i} de ${totalPages}`,
          pageW / 2,
          doc.internal.pageSize.getHeight() - 5,
          { align: "center" },
        );
      }

      return doc.output("blob");
    } finally {
      exportandoPdf.value = false;
    }
  }

  async function exportarExcel(params: {
    tipo: TipoReporte;
    meta: ReporteMeta;
    datos:
      | FilaMatriculado[]
      | FilaAsistencia[]
      | FilaCalificacion[]
      | FilaDocente[];
    columnasActividades?: ColumnaActividad[];
  }) {
    errorExport.value = null;
    exportandoExcel.value = true;
    try {
      const ExcelJS = await import("exceljs");
      const workbook = new ExcelJS.Workbook();
      const sheetName = params.tipo.replace(/_/g, " ").slice(0, 31);
      const sheet = workbook.addWorksheet(sheetName);

      const { columns, rows } = buildExcelData(
        params.tipo,
        params.datos as FilaMatriculado[],
        params.columnasActividades,
      );
      const colCount = columns.length;

      const headerStyle = {
        font: { bold: true, color: { argb: "FFFFFFFF" }, size: 11 },
        fill: {
          type: "pattern" as const,
          pattern: "solid" as const,
          fgColor: { argb: "FF1E3A5F" },
        },
        alignment: {
          horizontal: "center" as const,
          vertical: "middle" as const,
        },
      };

      sheet.mergeCells(1, 1, 1, colCount);
      const r1 = sheet.getRow(1);
      r1.getCell(1).value = INSTITUTO;
      Object.assign(r1.getCell(1), {
        font: { bold: true, size: 14 },
        alignment: { horizontal: "center" as const },
      });
      r1.height = 24;

      sheet.mergeCells(2, 1, 2, colCount);
      const r2 = sheet.getRow(2);
      r2.getCell(1).value = TITULOS[params.tipo];
      Object.assign(r2.getCell(1), {
        font: { bold: true, size: 12 },
        alignment: { horizontal: "center" as const },
      });
      r2.height = 20;

      sheet.mergeCells(3, 1, 3, colCount);
      const r3 = sheet.getRow(3);
      r3.getCell(1).value =
        `Período: ${params.meta.periodoNombre} | Generado: ${params.meta.generadoEn} | Por: ${params.meta.generadoPor}`;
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
            cell.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: "FFEFF6FF" },
            };
          });
        }
      });

      sheet.columns = columns.map((c, i) => ({
        key: String(i),
        width: Math.max(c.label.length + 4, 14),
      }));

      (sheet.views as any) = [{ state: "frozen", ySplit: 5 }];

      const buffer = await workbook.xlsx.writeBuffer();
      return new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
    } finally {
      exportandoExcel.value = false;
    }
  }

  async function exportarWord(params: {
    tipo: TipoReporte;
    meta: ReporteMeta;
    datos:
      | FilaMatriculado[]
      | FilaAsistencia[]
      | FilaCalificacion[]
      | FilaDocente[];
    columnasActividades?: ColumnaActividad[];
  }) {
    errorExport.value = null;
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
      const { columns, rows } = buildExcelData(
        params.tipo,
        params.datos as FilaMatriculado[],
        params.columnasActividades,
      );

      const tableRows = [
        new TableRow({
          children: columns.map(
            (col) =>
              new TableCell({
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: col.label,
                        bold: true,
                        color: "FFFFFF",
                        size: 18,
                      }),
                    ],
                    alignment: AlignmentType.CENTER,
                  }),
                ],
                shading: {
                  type: ShadingType.SOLID,
                  color: "1E3A5F",
                  fill: "1E3A5F",
                },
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
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: String(cell ?? ""), size: 16 }),
                        ],
                      }),
                    ],
                    shading:
                      ri % 2 === 1
                        ? {
                            type: ShadingType.SOLID,
                            color: "EFF6FF",
                            fill: "EFF6FF",
                          }
                        : undefined,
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
                children: [
                  new TextRun({ text: INSTITUTO, bold: true, size: 32 }),
                ],
                heading: HeadingLevel.TITLE,
                alignment: AlignmentType.CENTER,
              }),
              new Paragraph({
                children: [new TextRun({ text: titulo, bold: true, size: 26 })],
                alignment: AlignmentType.CENTER,
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: `Período: ${params.meta.periodoNombre}`,
                    size: 20,
                  }),
                ],
                alignment: AlignmentType.CENTER,
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: `Generado: ${params.meta.generadoEn} por ${params.meta.generadoPor}`,
                    size: 18,
                    color: "666666",
                  }),
                ],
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

      return await Packer.toBlob(doc);
    } finally {
      exportandoWord.value = false;
    }
  }

  function descargar(blob: Blob, nombre: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return {
    exportandoPdf,
    exportandoExcel,
    exportandoWord,
    errorExport,
    exportarPdf,
    exportarExcel,
    exportarWord,
    descargar,
  };
}

async function cargarLogoComoPng(): Promise<{
  dataUrl: string;
  aspectRatio: number;
}> {
  const logoPath = "/images/logos/logo-light-itc.webp";
  const response = await fetch(logoPath);
  const blob = await response.blob();
  const dataUrl = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  const aspectRatio = img.naturalWidth / img.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth * 2;
  canvas.height = img.naturalHeight * 2;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return { dataUrl: canvas.toDataURL("image/png"), aspectRatio };
}

function buildTableData(
  tipo: TipoReporte,
  datos: FilaMatriculado[],
  columnasActividades?: ColumnaActividad[],
): { head: string[][]; body: (string | number)[][] } {
  switch (tipo) {
    case "MATRICULADOS_POR_CURSO":
      return {
        head: [
          [
            "#",
            "CI",
            "Ap. Paterno",
            "Ap. Materno",
            "Nombres",
            "Género",
            "F. Matrícula",
            "Pago",
            "Curso",
            "Paralelo",
            "Turno",
            "Docente",
            "Estado",
            "Resultado",
          ],
        ],
        body: (datos as FilaMatriculado[]).map((r) => [
          r.numero,
          r.ci,
          r.apellidoPaterno,
          r.apellidoMaterno,
          r.nombres,
          r.genero,
          r.fechaMatricula,
          r.tipoPago,
          r.curso,
          r.paralelo,
          r.turno,
          r.docente,
          r.estadoMatricula,
          r.aprobado === null
            ? "Sin datos"
            : r.aprobado
              ? "Aprobado"
              : "Reprobado",
        ]),
      };
    case "ASISTENCIA_CONSOLIDADA":
      return {
        head: [
          [
            "#",
            "CI",
            "Ap. Paterno",
            "Ap. Materno",
            "Nombres",
            "Total",
            "Presentes",
            "Ausentes",
            "Tardanzas",
            "Licencias",
            "% Asist.",
            "Estado",
          ],
        ],
        body: (datos as unknown as FilaAsistencia[]).map((r) => [
          r.numero,
          r.ci,
          r.apellidoPaterno,
          r.apellidoMaterno,
          r.nombres,
          r.totalClases,
          r.presentes,
          r.ausentes,
          r.tardanzas,
          r.licencias,
          `${r.pctAsistencia}%`,
          r.estado,
        ]),
      };
    case "CALIFICACIONES_FINALES": {
      const cols = columnasActividades ?? [];
      return {
        head: [
          [
            "#",
            "CI",
            "Ap. Paterno",
            "Ap. Materno",
            "Nombres",
            ...cols.map((c) => `${c.titulo} (${c.pesoPct}%)`),
            "Prom.",
            "Estado",
          ],
        ],
        body: (datos as unknown as FilaCalificacion[]).map((r) => [
          r.numero,
          r.ci,
          r.apellidoPaterno,
          r.apellidoMaterno,
          r.nombres,
          ...cols.map((c) => r.notasPorActividad[c.id] ?? 0),
          r.promedioPonderado,
          r.estado,
        ]),
      };
    }
    case "DOCENTES_POR_PERIODO":
      return {
        head: [
          [
            "#",
            "CI",
            "Ap. Paterno",
            "Ap. Materno",
            "Nombres",
            "Género",
            "Especialidad",
            "Grado",
            "Teléfono",
            "Correo",
            "Cursos",
            "Paralelos",
            "Estudiantes",
          ],
        ],
        body: (datos as unknown as FilaDocente[]).map((r) => [
          r.numero,
          r.ci,
          r.apellidoPaterno,
          r.apellidoMaterno,
          r.nombres,
          r.genero,
          r.especialidad,
          r.gradoAcademico,
          r.telefono,
          r.correo,
          r.cursosAsignados,
          r.paralelos,
          r.totalEstudiantes,
        ]),
      };
    default:
      return { head: [], body: [] };
  }
}

function renderResumenEjecutivo(
  doc: import("jspdf").jsPDF,
  autoTable: Function,
  params: {
    tipo: TipoReporte;
    meta: ReporteMeta;
    resumen?: ResumenEjecutivo | null;
  },
) {
  const resumen = params.resumen;
  if (!resumen) return;

  const pageW = doc.internal.pageSize.getWidth();
  const margin = 10;
  const contentW = pageW - margin * 2;

  // KPIs
  const kpis = [
    {
      label: "Estudiantes Matriculados",
      value: resumen.kpis.totalMatriculados,
    },
    { label: "Docentes Activos", value: resumen.kpis.totalDocentes },
    { label: "Cursos Impartidos", value: resumen.kpis.totalCursos },
    { label: "Paralelos Habilitados", value: resumen.kpis.totalParalelos },
  ];

  doc.setFontSize(8);
  doc.setTextColor(100);
  let y = 38;
  const kpiW = contentW / 4;
  kpis.forEach((kpi, i) => {
    const x = margin + i * kpiW;
    doc.setFillColor(248, 250, 252);
    doc.rect(x, y, kpiW - 3, 18, "F");
    doc.setFont("helvetica", "bold");
    doc.setTextColor(60);
    doc.setFontSize(5);
    doc.text(kpi.label.toUpperCase(), x + 3, y + 5);
    doc.setFontSize(16);
    doc.setTextColor(30);
    doc.text(String(kpi.value), x + 3, y + 15);
  });

  // Program table
  y += 26;
  if (resumen.tablaPrograma.length) {
    autoTable(doc, {
      head: [
        [
          { content: "Programa de Estudio", styles: { halign: "left" } },
          "Cursos",
          "Paralelos",
          { content: "Matriculados", styles: { halign: "right" } },
        ],
      ],
      body: resumen.tablaPrograma.map((p) => [
        { content: p.programa, styles: { fontStyle: "bold" } },
        { content: String(p.cursos), styles: { halign: "center" } },
        { content: String(p.paralelos), styles: { halign: "center" } },
        {
          content: String(p.matriculados),
          styles: { halign: "right", fontStyle: "bold" },
        },
      ]),
      startY: y,
      styles: { fontSize: 7, cellPadding: 2 },
      headStyles: {
        fillColor: [30, 58, 95],
        textColor: 255,
        fontStyle: "bold",
      },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      margin: { left: margin, right: margin },
    });
    y = (doc as any).lastAutoTable.finalY + 10;
  }

  // Gender & Turno stats
  doc.setFontSize(7);
  doc.setTextColor(60);
  doc.setFont("helvetica", "bold");
  doc.text("Distribución por Género", margin, y);
  y += 5;
  const generoTotal = resumen.kpis.totalMatriculados || 1;
  const generos = [
    {
      label: "Femenino",
      value: resumen.generoCount.FEMENINO,
      color: [16, 185, 129],
    },
    {
      label: "Masculino",
      value: resumen.generoCount.MASCULINO,
      color: [59, 130, 246],
    },
    { label: "Otro", value: resumen.generoCount.OTRO, color: [139, 92, 246] },
  ];
  generos.forEach((g) => {
    const pct = (g.value / generoTotal) * 100;
    doc.setFontSize(6);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(80);
    doc.text(`${g.label}: ${g.value} (${pct.toFixed(1)}%)`, margin, y);
    doc.setFillColor(g.color[0], g.color[1], g.color[2]);
    const barW = Math.max((pct / 100) * (contentW / 2), 0);
    doc.rect(margin + 60, y - 2, barW, 3, "F");
    y += 6;
  });

  y += 4;
  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(60);
  doc.text("Estudiantes por Turno", margin, y);
  y += 5;
  const turnos = Object.entries(resumen.turnoCount);
  turnos.forEach(([turno, count]) => {
    const pct = (count / generoTotal) * 100;
    doc.setFontSize(6);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(80);
    doc.text(
      `${turno.charAt(0).toUpperCase() + turno.slice(1).toLowerCase()}: ${count} (${pct.toFixed(1)}%)`,
      margin,
      y,
    );
    doc.setFillColor(245, 158, 11);
    const barW = Math.max((pct / 100) * (contentW / 2), 0);
    doc.rect(margin + 60, y - 2, barW, 3, "F");
    y += 6;
  });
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
