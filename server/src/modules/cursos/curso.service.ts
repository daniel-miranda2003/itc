import { db } from "@/config/db";
import { CreateCursoDto, UpdateCursoDto } from "@/modules/cursos/curso.dto";

const prisma = db as any;

export class CursoService {
  static async list(params: any) {
    const {
      page,
      limit,
      search,
      sortField,
      sortOrder,
      docenteId,
      periodoId,
      programaId,
      estado,
    } = params;
    const skip = (page - 1) * limit;

    const where: any = {
      eliminadoEn: null,
    };

    if (search) {
      where.OR = [{ nombre: { contains: search, mode: "insensitive" } }];
    }

    if (periodoId) where.periodoId = periodoId;
    if (programaId) where.programaId = programaId;
    if (estado !== undefined) where.estado = estado === "true";

    // Separamos las consultas para evitar que Prisma mezcle opciones (error detectado en logs)
    const total = await prisma.cursos.count({ where });
    const cursosRaw = await prisma.cursos.findMany({
      where,
      skip,
      take: limit,
      orderBy: (() => {
        if (!sortField) return { creadoEn: "desc" };
        const parts = sortField.split(".");

        const relationMap: Record<string, string> = {
          modalidad: "modalidades",
          programa: "programas",
          periodo: "periodos_academicos",
        };

        if (parts.length === 1) {
          const field = relationMap[parts[0]] || parts[0];
          return { [field]: sortOrder === 1 ? "asc" : "desc" };
        }

        const order: any = {};
        let current = order;
        for (let i = 0; i < parts.length - 1; i++) {
          const field = relationMap[parts[i]] || parts[i];
          current[field] = {};
          current = current[field];
        }
        current[parts[parts.length - 1]] = sortOrder === 1 ? "asc" : "desc";
        return order;
      })(),
      include: {
        modalidades: { select: { id: true, nombre: true } },
        programas: { select: { id: true, nombre: true } },
        periodos_academicos: { select: { id: true, nombre: true } },
        paralelos: {
          where: docenteId ? { docenteId } : undefined,
          include: {
            docentes: { select: { id: true, nombre: true, apellido: true } },
            horarios_curso: {
              include: {
                aulas: {
                  select: {
                    id: true,
                    codigo: true,
                    nombre: true,
                    capacidad: true,
                  },
                },
              },
              orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
            },
          },
          orderBy: { codigo: "asc" },
        },
        politicas_calificacion: true,
      },
    });

    return {
      cursos: (cursosRaw as any[]).map((c: any) => ({
        ...c,
        modalidad: c.modalidades,
        programa: c.programas,
        periodo: c.periodos_academicos,
        paralelos: (c.paralelos as any[]).map((p: any) => ({
          ...p,
          docente: p.docentes,
          horarios: (p.horarios_curso as any[]).map((h: any) => ({
            ...h,
            aula: h.aulas,
          })),
        })),
        politicaCalificacion: c.politicas_calificacion,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  static async getById(id: string) {
    const curso = await prisma.cursos.findFirst({
      where: { id, eliminadoEn: null },
      include: {
        modalidades: true,
        programas: true,
        periodos_academicos: true,
        docentes: {
          select: { id: true, nombre: true, apellido: true, ci: true, especialidad: true, correo: true },
        },
        paralelos: {
          include: {
            horarios_curso: {
              include: {
                aulas: {
                  select: {
                    id: true,
                    codigo: true,
                    nombre: true,
                    capacidad: true,
                  },
                },
              },
              orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
            },
          },
          orderBy: { codigo: "asc" },
        },
        politicas_calificacion: true,
      },
    });

    if (!curso) throw new Error("Curso no encontrado");

    return {
      ...(curso as any),
      modalidad: (curso as any).modalidades,
      programa: (curso as any).programas,
      periodo: (curso as any).periodos_academicos,
      docente: (curso as any).docentes,
      paralelos: ((curso as any).paralelos as any[]).map((p: any) => ({
        ...p,
        horarios: (p.horarios_curso as any[]).map((h: any) => ({
          ...h,
          aula: h.aulas,
        })),
      })),
      politicaCalificacion: (curso as any).politicas_calificacion,
    };
  }

  static async create(data: CreateCursoDto, userId?: string) {
    const existing = await prisma.cursos.findFirst({
      where: {
        nombre: data.nombre,
        periodoId: data.periodoId,
        eliminadoEn: null,
      },
    });

    if (existing) {
      throw new Error("Ya existe un curso con este nombre en el periodo");
    }

    return await prisma.$transaction(async (tx: any) => {
      const curso = await tx.cursos.create({
        data: {
          nombre: data.nombre.toUpperCase(),
          descripcion: data.descripcion?.toUpperCase(),
          costo: data.costo,
          fechaInicio: data.fechaInicio,
          fechaFin: data.fechaFin,
          modalidadId: data.modalidadId,
          programaId: data.programaId,
          periodoId: data.periodoId,
          docenteId: data.docenteId,
          creadoPor: userId,
          politicas_calificacion: {
            create: {
              puntajeMinAprobacion:
                data.politicaCalificacion.puntajeMinAprobacion,
              asistenciaMinPct: data.politicaCalificacion.asistenciaMinPct,
            },
          },
        },
      });

      const paralelosCreados = await Promise.all(
        data.paralelos.map(async (paraleloData) => {
          const paralelo = await tx.paralelos.create({
            data: {
              codigo: paraleloData.codigo,
              nombre: paraleloData.nombre.toUpperCase(),
              turno: paraleloData.turno,
              cursoId: curso.id,
              creadoPor: userId,
              horarios_curso: {
                create: paraleloData.horarios.map((horario) => ({
                  aulaId: horario.aulaId,
                  diaSemana: horario.diaSemana,
                  horaInicio: horario.horaInicio,
                  horaFin: horario.horaFin,
                })),
              },
            },
            include: {
              horarios_curso: {
                include: {
                  aulas: {
                    select: {
                      id: true,
                      codigo: true,
                      nombre: true,
                      capacidad: true,
                    },
                  },
                },
                orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
              },
            },
          });

          return {
            ...paralelo,
            horarios: (paralelo.horarios_curso as any[]).map((h: any) => ({
              ...h,
              aula: h.aulas,
            })),
          };
        }),
      );

      const cursoCompleto = await tx.cursos.findUnique({
        where: { id: curso.id },
        include: {
          modalidades: { select: { id: true, nombre: true } },
          programas: { select: { id: true, nombre: true } },
          periodos_academicos: { select: { id: true, nombre: true } },
          docentes: { select: { id: true, nombre: true, apellido: true, ci: true, especialidad: true, correo: true } },
          politicas_calificacion: true,
        },
      });

      return {
        ...(cursoCompleto as any),
        modalidad: (cursoCompleto as any).modalidades,
        programa: (cursoCompleto as any).programas,
        periodo: (cursoCompleto as any).periodos_academicos,
        docente: (cursoCompleto as any).docentes,
        paralelos: paralelosCreados,
        politicaCalificacion: (cursoCompleto as any).politicas_calificacion,
      };
    });
  }

  static async update(id: string, data: UpdateCursoDto, userId?: string) {
    const curso = await this.getById(id);

    if (data.nombre && data.periodoId) {
      const existing = await prisma.cursos.findFirst({
        where: {
          nombre: data.nombre,
          periodoId: data.periodoId,
          eliminadoEn: null,
          id: { not: id },
        },
      });
      if (existing)
        throw new Error("Ya existe un curso con este nombre en el periodo");
    }

    const updateData: any = { actualizadoPor: userId };
    if (data.nombre !== undefined)
      updateData.nombre = data.nombre.toUpperCase();
    if (data.descripcion !== undefined)
      updateData.descripcion = data.descripcion?.toUpperCase();
    if (data.costo !== undefined) updateData.costo = data.costo;
    if (data.fechaInicio !== undefined)
      updateData.fechaInicio = data.fechaInicio;
    if (data.fechaFin !== undefined) updateData.fechaFin = data.fechaFin;
    if (data.modalidadId !== undefined)
      updateData.modalidadId = data.modalidadId;
    if (data.programaId !== undefined) updateData.programaId = data.programaId;
    if (data.periodoId !== undefined) updateData.periodoId = data.periodoId;
    if (data.docenteId !== undefined) updateData.docenteId = data.docenteId;
    if (data.estado !== undefined) updateData.estado = data.estado;

    return await prisma.$transaction(async (tx: any) => {
      const updated = await tx.cursos.update({
        where: { id },
        data: updateData,
      });

      if (data.politicaCalificacion) {
        await tx.politicas_calificacion.upsert({
          where: { cursoId: id },
          update: data.politicaCalificacion,
          create: { cursoId: id, ...data.politicaCalificacion },
        });
      }

      if (data.paralelos) {
        for (const paraleloData of data.paralelos) {
          if (paraleloData.id) {
            await tx.paralelos.update({
              where: { id: paraleloData.id },
              data: {
                ...(paraleloData.codigo !== undefined && { codigo: paraleloData.codigo.toUpperCase() }),
                ...(paraleloData.nombre !== undefined && { nombre: paraleloData.nombre.toUpperCase() }),
                ...(paraleloData.turno !== undefined && { turno: paraleloData.turno }),
                ...(paraleloData.estado !== undefined && { estado: paraleloData.estado }),
                actualizadoPor: userId,
              },
            });
          }
        }
      }

      return await tx.cursos.findUnique({
        where: { id },
        include: {
          modalidades: true,
          programas: true,
          periodos_academicos: true,
          docentes: { select: { id: true, nombre: true, apellido: true, ci: true, especialidad: true, correo: true } },
          paralelos: {
            include: {
              horarios_curso: {
                include: { aulas: { select: { id: true, codigo: true, nombre: true, capacidad: true } } },
                orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
              },
            },
            orderBy: { codigo: "asc" },
          },
          politicas_calificacion: true,
        },
      }).then((c: any) => ({
        ...c,
        modalidad: c.modalidades,
        programa: c.programas,
        periodo: c.periodos_academicos,
        docente: c.docentes,
        paralelos: (c.paralelos as any[]).map((p: any) => ({
          ...p,
          horarios: (p.horarios_curso as any[]).map((h: any) => ({ ...h, aula: h.aulas })),
        })),
        politicaCalificacion: c.politicas_calificacion,
      }));
    });
  }

  static async delete(id: string) {
    await this.getById(id);
    await prisma.cursos.update({
      where: { id },
      data: { eliminadoEn: new Date() },
    });
    return { deleted: true };
  }

  static async bulkDisable(ids: string[]) {
    const result = await prisma.cursos.updateMany({
      where: { id: { in: ids }, eliminadoEn: null },
      data: { estado: false },
    });
    return { modified: result.count };
  }
}
