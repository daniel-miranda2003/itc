import { Request, Response, NextFunction } from "express";
import { db } from "@/config/db";
import { detectarSolapamientosInternos, BloqueHorario } from "@/utils/horarios";

export const validarSolapamientos = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { periodoId, paralelos } = req.body;
  const cursoId = req.params.id;
  if (!paralelos || !Array.isArray(paralelos)) {
    return next();
  }
  const bloquesInternos: BloqueHorario[] = [];
  paralelos.forEach((p: any) => {
    if (p.horarios && Array.isArray(p.horarios)) {
      p.horarios.forEach((h: any) => {
        bloquesInternos.push({
          ...h,
          docenteId: p.docenteId,
          paraleloNombre: p.nombre || p.codigo || "Paralelo",
        });
      });
    }
  });

  const conflictosInternos = detectarSolapamientosInternos(bloquesInternos);
  if (conflictosInternos.length > 0) {
    return res.status(422).json({
      success: false,
      message:
        "Se detectaron conflictos de horarios en la configuración actual.",
      conflictos: conflictosInternos,
    });
  }

  try {
    for (const b of bloquesInternos) {
      const conflictoAula = (await db.horarios_curso.findFirst({
        where: {
          aulaId: b.aulaId,
          diaSemana: b.diaSemana as any,
          horaInicio: { lt: b.horaFin },
          horaFin: { gt: b.horaInicio },
          paralelos: {
            cursoId: cursoId ? { not: cursoId as string } : undefined,
            cursos: {
              periodoId: periodoId,
              estado: true,
            },
          },
        },
        include: {
          paralelos: {
            include: {
              cursos: true,
            },
          },
          aulas: true,
        },
      })) as any;

      if (conflictoAula) {
        return res.status(422).json({
          success: false,
          message: "Conflicto de Aula detectado.",
          conflictos: [
            {
              tipo: "AULA",
              mensaje: `El aula ${conflictoAula.aulas.nombre} ya está ocupada por el curso "${conflictoAula.paralelos.cursos.nombre}" (${conflictoAula.paralelos.nombre}) el ${b.diaSemana} de ${conflictoAula.horaInicio} a ${conflictoAula.horaFin}.`,
              bloque1: b,
            },
          ],
        });
      }
      if (b.docenteId) {
        const conflictoDocente = (await db.horarios_curso.findFirst({
          where: {
            diaSemana: b.diaSemana as any,
            horaInicio: { lt: b.horaFin },
            horaFin: { gt: b.horaInicio },
            paralelos: {
              docenteId: b.docenteId,
              cursoId: cursoId ? { not: cursoId as string } : undefined,
              cursos: {
                periodoId: periodoId,
                estado: true,
              },
            },
          },
          include: {
            paralelos: {
              include: {
                cursos: true,
              },
            },
          },
        })) as any;

        if (conflictoDocente) {
          return res.status(422).json({
            success: false,
            message: "Conflicto de Docente detectado.",
            conflictos: [
              {
                tipo: "DOCENTE",
                mensaje: `El docente ya tiene una clase asignada en el curso "${conflictoDocente.paralelos.cursos.nombre}" (${conflictoDocente.paralelos.nombre}) el día ${b.diaSemana} de ${conflictoDocente.horaInicio} a ${conflictoDocente.horaFin}.`,
                bloque1: b,
              },
            ],
          });
        }
      }
    }

    next();
  } catch (error) {
    console.error("Error validando solapamientos:", error);
    res.status(500).json({
      success: false,
      message: "Error interno al validar solapamientos de horarios.",
    });
  }
};
