import { Prisma } from "@prisma/client";
import { CreateCursoDto, UpdateCursoDto } from "@/modules/cursos/curso.dto";
import { CursoRepository } from "@/modules/cursos/curso.repository";
import { AppError } from "@/utils/app-error";
import { formatDate, formatDateTime } from "@/utils/date";

interface CursoListParams {
  page: number;
  limit: number;
  search?: string;
  sortField?: string;
  sortOrder?: number;
  docenteId?: string;
  periodoId?: string;
  programaId?: string;
  modalidadId?: string;
  aulaId?: string;
  estado?: string | boolean;
}

export class CursoService {
  static async list(params: CursoListParams) {
    const {
      page,
      limit,
      search,
      sortField,
      sortOrder,
      docenteId,
      periodoId,
      programaId,
      modalidadId,
      aulaId,
      estado,
    } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.cursosWhereInput = {};

    if (search) {
      where.OR = [{ nombre: { contains: search, mode: "insensitive" } }];
    }

    if (periodoId) where.periodoId = periodoId;
    if (programaId) where.programaId = programaId;
    if (modalidadId) where.modalidadId = modalidadId;
    if (aulaId) {
      where.paralelos = {
        some: {
          horarios_curso: {
            some: { aulaId },
          },
        },
      };
    }
    if (estado !== undefined && estado !== "") {
      const estadoBool = String(estado) === "true";
      where.estado = estadoBool;
    }

    const total = await CursoRepository.count(where);
    const cursosRaw = await CursoRepository.findMany({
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
        creadoPorUser: { select: { id: true, nombreUsuario: true } },
        actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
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
      cursos: cursosRaw.map((c) => this.mapCurso(c)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  static async getAll(params?: {
    search?: string;
    sortField?: string;
    sortOrder?: number;
    docenteId?: string;
    periodoId?: string;
    programaId?: string;
    modalidadId?: string;
    aulaId?: string;
    estado?: string | boolean;
  }) {
    const where: Prisma.cursosWhereInput = {};
    if (params?.search) {
      where.OR = [{ nombre: { contains: params.search, mode: "insensitive" } }];
    }
    if (params?.periodoId) where.periodoId = params.periodoId;
    if (params?.programaId) where.programaId = params.programaId;
    if (params?.modalidadId) where.modalidadId = params.modalidadId;
    if (params?.aulaId) {
      where.paralelos = {
        some: {
          horarios_curso: {
            some: { aulaId: params.aulaId },
          },
        },
      };
    }
    if (params?.estado !== undefined && params.estado !== "") {
      const estadoBool = String(params.estado) === "true";
      where.estado = estadoBool;
    }
    const cursosRaw = await CursoRepository.findMany({
      where,
      orderBy: params?.sortField
        ? { [params.sortField]: params.sortOrder === 1 ? "asc" : "desc" }
        : { nombre: "asc" },
      include: {
        modalidades: { select: { id: true, nombre: true } },
        programas: { select: { id: true, nombre: true } },
        periodos_academicos: { select: { id: true, nombre: true } },
        creadoPorUser: { select: { id: true, nombreUsuario: true } },
        actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
        paralelos: {
          include: {
            docentes: { select: { id: true, nombre: true, apellido: true } },
            _count: { select: { matriculas: true } },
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
        },
      },
    });
    return cursosRaw.map((c) => this.mapCurso(c));
  }

  static async getById(id: string) {
    const curso = await CursoRepository.findFirst({
      where: { id },
      include: {
        modalidades: true,
        programas: true,
        periodos_academicos: true,
        paralelos: {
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
    if (!curso) throw new AppError("Curso no encontrado", 404);
    return this.mapCurso(curso);
  }

  static async create(data: CreateCursoDto, userId?: string) {
    const existing = await CursoRepository.findFirst({
      where: {
        nombre: data.nombre,
        periodoId: data.periodoId,
      },
    });
    if (existing) {
      throw new AppError(
        "Ya existe un curso con este nombre en el periodo",
        409,
      );
    }
    return await CursoRepository.transaction(async (tx) => {
      for (const p of data.paralelos) {
        this.validarHorariosSinDuplicados(p.horarios, p.codigo);
        for (let i = 0; i < p.horarios.length; i++) {
          const h1 = p.horarios[i];
          for (let j = i + 1; j < p.horarios.length; j++) {
            const h2 = p.horarios[j];
            if (h1.diaSemana === h2.diaSemana) {
              if (h1.horaInicio < h2.horaFin && h1.horaFin > h2.horaInicio) {
                throw new AppError(
                  `Conflicto interno en paralelo ${p.codigo}: Horarios solapados el día ${h1.diaSemana}`,
                  409,
                );
              }
            }
          }
          const conflicting = await tx.horarios_curso.findFirst({
            where: {
              aulaId: h1.aulaId,
              diaSemana: h1.diaSemana as any,
              horaInicio: { lt: h1.horaFin },
              horaFin: { gt: h1.horaInicio },
              paralelos: {},
            },
          });
          if (conflicting) {
            throw new AppError(
              `El aula seleccionada ya está ocupada el día ${h1.diaSemana} en ese horario.`,
              409,
            );
          }
        }
      }
      const curso = await CursoRepository.create(
        {
          data: {
            nombre: data.nombre.toUpperCase(),
            descripcion: data.descripcion?.toUpperCase(),
            costo: data.costo,
            fechaInicio: data.fechaInicio,
            fechaFin: data.fechaFin,
            modalidadId: data.modalidadId,
            programaId: data.programaId,
            periodoId: data.periodoId,
            creadoPor: userId,
            actualizadoEn: new Date(),
            politicas_calificacion: {
              create: {
                puntajeMinAprobacion:
                  data.politicaCalificacion.puntajeMinAprobacion,
                asistenciaMinPct: data.politicaCalificacion.asistenciaMinPct,
                actualizadoEn: new Date(),
              },
            },
          },
        },
        tx,
      );
      const paralelosCreados = await Promise.all(
        data.paralelos.map(async (paraleloData) => {
          const paralelo = await CursoRepository.createParalelo(
            {
              data: {
                codigo: paraleloData.codigo,
                nombre: paraleloData.nombre.toUpperCase(),
                turno: paraleloData.turno as any,
                capacidadMaxima: paraleloData.capacidadMaxima,
                docenteId: paraleloData.docenteId,
                cursoId: curso.id,
                creadoPor: userId,
                actualizadoEn: new Date(),
                horarios_curso: {
                  create: paraleloData.horarios.map((horario) => ({
                    aulaId: horario.aulaId,
                    diaSemana: horario.diaSemana,
                    horaInicio: horario.horaInicio,
                    horaFin: horario.horaFin,
                    actualizadoEn: new Date(),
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
            },
            tx,
          );
          return {
            ...paralelo,
            horarios: (paralelo as any).horarios_curso.map((h: any) => ({
              ...h,
              aula: h.aulas,
            })),
          };
        }),
      );
      const cursoCompleto = await CursoRepository.findUnique({
        where: { id: curso.id },
        include: {
          modalidades: { select: { id: true, nombre: true } },
          programas: { select: { id: true, nombre: true } },
          periodos_academicos: { select: { id: true, nombre: true } },
          politicas_calificacion: true,
        },
      });
      return {
        ...this.mapCurso(cursoCompleto),
        paralelos: paralelosCreados,
      };
    });
  }

  static async update(id: string, data: UpdateCursoDto, userId?: string) {
    const curso = await this.getById(id);
    if (data.nombre && data.periodoId) {
      const existing = await CursoRepository.findFirst({
        where: {
          nombre: data.nombre,
          periodoId: data.periodoId,
          id: { not: id },
        },
      });
      if (existing)
        throw new AppError(
          "Ya existe un curso con este nombre en el periodo",
          409,
        );
    }
    const updateData: any = {
      actualizadoPor: userId,
      actualizadoEn: new Date(),
    };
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
    if (data.estado !== undefined) updateData.estado = data.estado;
    return await CursoRepository.transaction(async (tx) => {
      const updated = await CursoRepository.update(
        {
          where: { id },
          data: updateData,
        },
        tx,
      );
      if (data.politicaCalificacion) {
        await CursoRepository.upsertPolitica(
          {
            where: { cursoId: id },
            update: { ...data.politicaCalificacion, actualizadoEn: new Date() },
            create: {
              cursoId: id,
              ...data.politicaCalificacion,
              actualizadoEn: new Date(),
            },
          },
          tx,
        );
      }
      if (data.paralelos) {
        const existingParalelos = await CursoRepository.findManyParalelos(
          { where: { cursoId: id }, include: { horarios_curso: true } },
          tx,
        );
        const existingParalelosMap = new Map(
          existingParalelos.map((p: any) => [p.id, p]),
        );
        const incomingParaleloIds = new Set<string>();

        for (const paraleloData of data.paralelos) {
          if (paraleloData.id) {
            incomingParaleloIds.add(paraleloData.id);
            await CursoRepository.updateParalelo(
              {
                where: { id: paraleloData.id },
                data: {
                  ...(paraleloData.codigo !== undefined && {
                    codigo: paraleloData.codigo.toUpperCase(),
                  }),
                  ...(paraleloData.nombre !== undefined && {
                    nombre: paraleloData.nombre.toUpperCase(),
                  }),
                  ...(paraleloData.turno !== undefined && {
                    turno: paraleloData.turno as any,
                  }),
                  ...(paraleloData.capacidadMaxima !== undefined && {
                    capacidadMaxima: paraleloData.capacidadMaxima,
                  }),
                  ...(paraleloData.docenteId !== undefined && {
                    docenteId: paraleloData.docenteId ?? undefined,
                  }),
                  ...(paraleloData.estado !== undefined && {
                    estado: paraleloData.estado,
                  }),
                  actualizadoPor: userId,
                  actualizadoEn: new Date(),
                },
              },
              tx,
            );

            if (paraleloData.horarios) {
              const horariosExistentes: any[] =
                (existingParalelosMap.get(paraleloData.id)
                  ?.horarios_curso as any[]) || [];
              const porId = new Map(
                horariosExistentes.map((h: any) => [h.id, h]),
              );
              const porClave = new Map(
                horariosExistentes.map((h: any) => [this.claveHorario(h), h]),
              );

              this.validarHorariosSinDuplicados(
                paraleloData.horarios,
                paraleloData.codigo || "",
              );

              const aConservar = new Map<
                string,
                (typeof paraleloData.horarios)[number]
              >();
              const aCrear: typeof paraleloData.horarios = [];

              // El cliente puede no enviar el id del bloque (formularios antiguos),
              // así que también se reconoce el horario por su día y franja.
              for (const horarioData of paraleloData.horarios) {
                const coincidencia =
                  (horarioData.id ? porId.get(horarioData.id) : undefined) ??
                  porClave.get(this.claveHorario(horarioData));
                if (coincidencia) {
                  aConservar.set(coincidencia.id, horarioData);
                } else {
                  aCrear.push(horarioData);
                }
              }

              // Se borran primero los bloques que ya no están: así un bloque nuevo
              // no choca con la restricción única del horario que reemplaza.
              for (const horario of horariosExistentes) {
                if (!aConservar.has(horario.id)) {
                  await CursoRepository.deleteHorario(
                    { where: { id: horario.id } },
                    tx,
                  );
                }
              }

              for (const [horarioId, horarioData] of aConservar) {
                await CursoRepository.updateHorario(
                  {
                    where: { id: horarioId },
                    data: {
                      aulaId: horarioData.aulaId,
                      diaSemana: horarioData.diaSemana,
                      horaInicio: horarioData.horaInicio,
                      horaFin: horarioData.horaFin,
                      actualizadoEn: new Date(),
                    },
                  },
                  tx,
                );
              }

              for (const horarioData of aCrear) {
                await CursoRepository.createHorario(
                  {
                    data: {
                      paraleloId: paraleloData.id,
                      aulaId: horarioData.aulaId,
                      diaSemana: horarioData.diaSemana,
                      horaInicio: horarioData.horaInicio,
                      horaFin: horarioData.horaFin,
                      actualizadoEn: new Date(),
                    },
                  },
                  tx,
                );
              }
            }
          } else {
            this.validarHorariosSinDuplicados(
              paraleloData.horarios || [],
              paraleloData.codigo || paraleloData.nombre || "nuevo",
            );
            const paraleloCreado = await CursoRepository.createParalelo(
              {
                data: {
                  codigo: paraleloData.codigo || "",
                  nombre: (paraleloData.nombre || "").toUpperCase(),
                  turno: (paraleloData.turno || "MANANA") as any,
                  capacidadMaxima: paraleloData.capacidadMaxima || 30,
                  docenteId: paraleloData.docenteId || "",
                  cursoId: id,
                  creadoPor: userId,
                  actualizadoEn: new Date(),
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
              },
              tx,
            );

            if (paraleloData.horarios && paraleloData.horarios.length > 0) {
              const paraleloId = (paraleloCreado as any).id;
              for (const horarioData of paraleloData.horarios) {
                await CursoRepository.createHorario(
                  {
                    data: {
                      paraleloId,
                      aulaId: horarioData.aulaId,
                      diaSemana: horarioData.diaSemana,
                      horaInicio: horarioData.horaInicio,
                      horaFin: horarioData.horaFin,
                      actualizadoEn: new Date(),
                    },
                  },
                  tx,
                );
              }
            }
          }
        }

        for (const existingId of existingParalelosMap.keys()) {
          if (!incomingParaleloIds.has(existingId)) {
            await CursoRepository.deleteParalelo(
              { where: { id: existingId } },
              tx,
            );
          }
        }
      }
      const cursoFinal = await tx.cursos.findUnique({
        where: { id },
        include: {
          modalidades: true,
          programas: true,
          periodos_academicos: true,
          paralelos: {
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
      return this.mapCurso(cursoFinal);
    });
  }

  static async delete(id: string) {
    await this.getById(id);
    await CursoRepository.transaction(async (tx) => {
      await tx.cursos.delete({
        where: { id },
      });
    });
    return { deleted: true };
  }

  static async bulkDisable(ids: string[]) {
    const result = await CursoRepository.updateMany({
      where: { id: { in: ids } },
      data: { estado: false, actualizadoEn: new Date() },
    });
    return { modified: result.count };
  }

  /** Clave del bloque que la base de datos usa como restricción única. */
  private static claveHorario(horario: {
    diaSemana: string;
    horaInicio: string;
    horaFin: string;
  }) {
    return `${horario.diaSemana}|${horario.horaInicio}|${horario.horaFin}`;
  }

  private static validarHorariosSinDuplicados(
    horarios: { diaSemana: string; horaInicio: string; horaFin: string }[],
    codigoParalelo: string,
  ) {
    const vistos = new Set<string>();
    for (const horario of horarios) {
      const clave = this.claveHorario(horario);
      if (vistos.has(clave)) {
        throw new AppError(
          `El paralelo ${codigoParalelo} tiene dos bloques en el mismo horario (${horario.diaSemana} de ${horario.horaInicio} a ${horario.horaFin}). Elimine el duplicado.`,
          409,
        );
      }
      vistos.add(clave);
    }
  }

  private static mapCurso(c: any) {
    if (!c) return null;
    return {
      ...c,
      creadoEn: formatDateTime(c.creadoEn),
      actualizadoEn: formatDateTime(c.actualizadoEn),
      fechaInicio: formatDate(c.fechaInicio),
      fechaInicioRaw: c.fechaInicio
        ? new Date(c.fechaInicio).toISOString()
        : null,
      fechaFin: formatDate(c.fechaFin),
      fechaFinRaw: c.fechaFin ? new Date(c.fechaFin).toISOString() : null,
      modalidad: (c as any).modalidades,
      programa: (c as any).programas,
      periodo: (c as any).periodos_academicos,
      docente: (c as any).docentes || (c.paralelos?.[0] as any)?.docentes,
      creadoPorUser: c.creadoPorUser
        ? {
            id: c.creadoPorUser.id,
            nombreUsuario: c.creadoPorUser.nombreUsuario,
          }
        : null,
      actualizadoPorUser: c.actualizadoPorUser
        ? {
            id: c.actualizadoPorUser.id,
            nombreUsuario: c.actualizadoPorUser.nombreUsuario,
          }
        : null,
      paralelos: c.paralelos?.map((p: any) => ({
        ...p,
        creadoEn: formatDateTime(p.creadoEn),
        actualizadoEn: formatDateTime(p.actualizadoEn),
        docente: p.docentes,
        matriculasCount: p._count?.matriculas || 0,
        horarios: p.horarios_curso?.map((h: any) => ({
          ...h,
          creadoEn: formatDateTime(h.creadoEn),
          actualizadoEn: formatDateTime(h.actualizadoEn),
          aula: h.aulas,
        })),
      })),
      politicaCalificacion: c.politicas_calificacion,
    };
  }
}
