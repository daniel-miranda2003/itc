import type { PrediccionEstudiante } from "@/features/dashboard/types/dashboard.types";
import {
  CLAVES_VARIABLES,
  factoresDetonantes,
  formatoFecha,
  formatoVariable,
  nivelRiesgo,
  NOMBRES_VARIABLES,
} from "@/features/predicciones/utils/riesgo";

async function crearDocumento(orientacion: "landscape" | "portrait", titulo: string, subtitulo: string) {
  const { default: jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");
  const doc = new jsPDF({ orientation: orientacion, unit: "mm", format: "a4" });
  const ancho = doc.internal.pageSize.getWidth();
  doc.setFillColor(30, 58, 95);
  doc.rect(0, 0, ancho, 24, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Instituto Técnico Columbia", 12, 10);
  doc.setFontSize(10);
  doc.text(titulo, 12, 17);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(90, 90, 90);
  doc.text(subtitulo, 12, 31);
  doc.text(`Generado: ${formatoFecha(new Date().toISOString())}`, ancho - 12, 31, { align: "right" });
  return { doc, autoTable };
}

export async function exportarReporteCritico(
  predicciones: PrediccionEstudiante[],
  contexto: string,
): Promise<void> {
  const criticos = predicciones
    .filter((prediccion) => prediccion.alerta || prediccion.riesgo01 >= 0.4)
    .sort((a, b) => b.riesgo01 - a.riesgo01);
  if (criticos.length === 0) throw new Error("No hay alertas para exportar en el alcance seleccionado");

  const { doc, autoTable } = await crearDocumento(
    "landscape",
    "Reporte crítico de deserción estudiantil",
    `${contexto} · ${criticos.length} estudiantes con alerta`,
  );
  autoTable(doc, {
    startY: 38,
    head: [["Estudiante", "Matrícula", "Curso / Paralelo", "Riesgo", "Nivel", "Factores SHAP", "Canal"]],
    body: criticos.map((prediccion) => [
      prediccion.nombreEstudiante,
      prediccion.matricula ?? "—",
      `${prediccion.curso} / ${prediccion.paralelo}`,
      `${(prediccion.riesgo01 * 100).toFixed(1)}%`,
      nivelRiesgo(prediccion.riesgo01).label,
      factoresDetonantes(prediccion.razones)
        .map((factor) => `${NOMBRES_VARIABLES[factor.feature] ?? factor.feature}: ${factor.contribucion >= 0 ? "+" : ""}${factor.contribucion.toFixed(3)}`)
        .join("\n") || "Sin impulsos positivos",
      prediccion.notificacion?.pushEnviado ? "Notificación móvil" : prediccion.notificacion ? "App" : "Pendiente",
    ]),
    styles: { fontSize: 7, cellPadding: 2, valign: "top" },
    headStyles: { fillColor: [30, 58, 95], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: { 0: { cellWidth: 40 }, 5: { cellWidth: 75 } },
    margin: { left: 10, right: 10 },
  });
  doc.save(`reporte-critico-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export async function exportarFichaIndividual(prediccion: PrediccionEstudiante): Promise<void> {
  const { doc, autoTable } = await crearDocumento(
    "portrait",
    "Ficha individual de riesgo y explicabilidad",
    `${prediccion.nombreEstudiante} · ${prediccion.curso} / ${prediccion.paralelo}`,
  );
  autoTable(doc, {
    startY: 38,
    body: [
      ["Matrícula", prediccion.matricula ?? "—"],
      ["Modelo", prediccion.versionModelo],
      ["Score de anomalía", `${(prediccion.riesgo01 * 100).toFixed(1)}% · ${nivelRiesgo(prediccion.riesgo01).label}`],
      ["Puntaje Isolation Forest", prediccion.puntaje.toFixed(5)],
      ["Umbral / contaminación", `${prediccion.umbral.toFixed(2)} / ${prediccion.contaminacion.toFixed(2)}`],
      ["Turno / modalidad", `${prediccion.turno} / ${prediccion.modalidad}`],
    ],
    styles: { fontSize: 9, cellPadding: 2.5 },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 52 } },
    margin: { left: 12, right: 12 },
  });

  autoTable(doc, {
    head: [["Variable predictora", "Valor", "Contribución SHAP"]],
    body: CLAVES_VARIABLES.map((clave) => [
      NOMBRES_VARIABLES[clave],
      prediccion.variables ? formatoVariable(clave, prediccion.variables[clave]) : "Sin datos",
      prediccion.razones?.find((razon) => razon.feature === clave)?.contribucion.toFixed(4) ?? "—",
    ]),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [30, 58, 95], textColor: 255 },
    margin: { left: 12, right: 12 },
  });

  autoTable(doc, {
    head: [["Fecha", "Canal", "Despacho", "Lectura"]],
    body: prediccion.trazabilidad.length
      ? prediccion.trazabilidad.map((evento) => [
          formatoFecha(evento.creadoEn),
          evento.canal.toUpperCase(),
          evento.enviadoEn ? formatoFecha(evento.enviadoEn) : "No confirmado",
          evento.leidoEn ? formatoFecha(evento.leidoEn) : "Pendiente",
        ])
      : [["Sin intervenciones registradas", "—", "—", "—"]],
    styles: { fontSize: 7, cellPadding: 2 },
    headStyles: { fillColor: [30, 58, 95], textColor: 255 },
    margin: { left: 12, right: 12 },
  });

  const nombre = prediccion.nombreEstudiante.toLocaleLowerCase("es").replace(/[^a-z0-9]+/g, "-");
  doc.save(`ficha-riesgo-${nombre || prediccion.estudianteId}.pdf`);
}
