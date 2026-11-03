import { db } from "@/config/db";
import type { PrediccionResultado } from "@/modules/predicciones/prediccion.schema";
import { enviarAlerta } from "@/modules/predicciones/push.service";

type Razones = PrediccionResultado["predicciones"][number]["razones"];

interface DespachoAlertaInput {
  prediccionId?: string;
  estudianteId: string;
  paraleloId: string;
  riesgo01: number;
  versionModelo: string;
  umbral: number;
  contaminacion: number;
  razones: Razones;
}

const despacharAlerta = async (input: DespachoAlertaInput) => {
  const ahora = new Date();
  const mensaje = `Alerta de deserción: riesgo ${(input.riesgo01 * 100).toFixed(1)}%`;
  const razonesJson = input.razones
    ? JSON.parse(JSON.stringify(input.razones))
    : undefined;

  const alerta = await db.alertas_desercion.create({
    data: {
      estudianteId: input.estudianteId,
      paraleloId: input.paraleloId,
      riesgo01: input.riesgo01,
      alerta: true,
      versionModelo: input.versionModelo,
      umbral: input.umbral,
      contaminacion: input.contaminacion,
      razones: razonesJson,
      canal: "app",
      mensaje,
      creadoEn: ahora,
      actualizadoEn: ahora,
    },
  });

  const estudiante = await db.estudiantes.findUnique({
    where: { id: input.estudianteId },
    select: { appTokenFcm: true, nombre: true },
  });
  const mensajeEstudiante = `Hola ${estudiante?.nombre ?? "estudiante"}, tu nivel de riesgo es ${(input.riesgo01 * 100).toFixed(1)}%.`;
  const pushEnviado = estudiante?.appTokenFcm
    ? await enviarAlerta(
        estudiante.appTokenFcm,
        "Alerta de Deserción",
        mensajeEstudiante,
        { tipo: "riesgo_academico" },
      )
    : false;

  await db.alertas_desercion.update({
    where: { id: alerta.id },
    data: {
      canal: pushEnviado ? "fcm" : "app",
      enviadoEn: pushEnviado ? new Date() : null,
      actualizadoEn: new Date(),
    },
  });

  const notificacion = await db.app_notificaciones.create({
    data: {
      estudianteId: input.estudianteId,
      titulo: "Alerta de Deserción",
      mensaje: mensajeEstudiante,
      nivel: input.riesgo01 >= 0.8 ? "critical" : "warning",
      datos: {
        tipo: "riesgo_academico",
        riesgo: input.riesgo01,
        alertaId: alerta.id,
        prediccionId: input.prediccionId,
        versionModelo: input.versionModelo,
        paraleloId: input.paraleloId,
      },
      creadoEn: ahora,
    },
  });

  return {
    alertaId: alerta.id,
    notificacionId: notificacion.id,
    canal: pushEnviado ? "fcm" : "app",
    enviadoEn: pushEnviado ? new Date().toISOString() : null,
  };
};

export const guardarPredicciones = async (datos: PrediccionResultado) => {
  const ahora = new Date();
  const { predicciones, modeloVersion, contaminacion, umbral } = datos;
  const caracteristicas = predicciones[0]?.variables
    ? Object.keys(predicciones[0].variables).join(",")
    : undefined;

  await db.modelos_iforest.upsert({
    where: { version: modeloVersion },
    update: {
      caracteristicas,
      contaminacion,
      umbral,
      duracionInferencia: datos.duracionSegundos,
      sincronizadoEn: ahora,
      actualizadoEn: ahora,
    },
    create: {
      version: modeloVersion,
      caracteristicas,
      contaminacion,
      umbral,
      duracionInferencia: datos.duracionSegundos,
      sincronizadoEn: ahora,
      actualizadoEn: ahora,
    },
  });

  for (const p of predicciones) {
    const razonesJson = p.razones
      ? JSON.parse(JSON.stringify(p.razones))
      : undefined;
    const variablesJson = p.variables
      ? JSON.parse(JSON.stringify(p.variables))
      : undefined;

    const prediccion = await db.predicciones_riesgo.upsert({
      where: {
        estudianteId_cursoId_versionModelo: {
          estudianteId: p.estudianteId,
          cursoId: p.cursoId,
          versionModelo: modeloVersion,
        },
      },
      update: {
        puntaje: p.puntaje,
        riesgo01: p.riesgo01,
        alerta: p.alerta,
        umbral,
        contaminacion,
        razones: razonesJson,
        variables: variablesJson,
        actualizadoEn: ahora,
      },
      create: {
        estudianteId: p.estudianteId,
        cursoId: p.cursoId,
        puntaje: p.puntaje,
        riesgo01: p.riesgo01,
        alerta: p.alerta,
        versionModelo: modeloVersion,
        umbral,
        contaminacion,
        razones: razonesJson,
        variables: variablesJson,
        actualizadoEn: ahora,
      },
    });

    if (p.alerta) {
      const paralelo = p.paraleloId
        ? { id: p.paraleloId }
        : await db.paralelos.findFirst({
            where: { cursoId: p.cursoId },
            select: { id: true },
            orderBy: { creadoEn: "desc" },
          });

      if (!paralelo) {
        console.warn(
          `[Prediccion] Sin paralelo para cursoId=${p.cursoId}, se omite alertas_desercion`,
        );
        continue;
      }

      await despacharAlerta({
        prediccionId: prediccion.id,
        estudianteId: p.estudianteId,
        paraleloId: paralelo.id,
        riesgo01: p.riesgo01,
        versionModelo: modeloVersion,
        umbral,
        contaminacion,
        razones: p.razones,
      });
    }
  }
};

export const notificarPrediccion = async (prediccionId: string) => {
  const prediccion = await db.predicciones_riesgo.findUnique({
    where: { id: prediccionId },
  });
  if (!prediccion) throw new Error("Predicción no encontrada");

  const matricula = await db.matriculas.findFirst({
    where: {
      estudianteId: prediccion.estudianteId,
      estado: true,
      paralelos: { cursoId: prediccion.cursoId },
    },
    select: { paraleloId: true },
    orderBy: { creadoEn: "desc" },
  });
  if (!matricula) throw new Error("El estudiante no tiene una matrícula activa para este curso");

  return despacharAlerta({
    prediccionId: prediccion.id,
    estudianteId: prediccion.estudianteId,
    paraleloId: matricula.paraleloId,
    riesgo01: prediccion.riesgo01,
    versionModelo: prediccion.versionModelo,
    umbral: prediccion.umbral,
    contaminacion: prediccion.contaminacion,
    razones: Array.isArray(prediccion.razones)
      ? (prediccion.razones as NonNullable<Razones>)
      : undefined,
  });
};
