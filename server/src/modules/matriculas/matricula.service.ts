import { Prisma } from "@prisma/client";
import bcrypt from "bcrypt";
import { db } from "@/config/db";
import { MatriculaRepository } from "@/modules/matriculas/matricula.repository";
import { EstudianteRepository } from "@/modules/estudiantes/estudiante.repository";
import {
  CreateMatriculaDto,
  UpdateMatriculaDto,
} from "@/modules/matriculas/matricula.dto";
import { formatDateTime } from "@/utils/date";
import { env } from "@/config/env";

interface MatriculaListParams {
  page: number;
  limit: number;
  search?: string;
  sortField?: string;
  sortOrder?: number;
  estado?: string | boolean;
  periodoId?: string;
  programaId?: string;
}

export class MatriculaService {
  private static generatePassword(): string {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    return Array.from(
      { length: 6 },
      () => chars[Math.floor(Math.random() * chars.length)],
    ).join("");
  }

  static async list(params: MatriculaListParams) {
    const { page, limit, search, sortField, sortOrder, estado } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.matriculasWhereInput = {};

    if (estado !== undefined && estado !== "") {
      where.estado = String(estado) === "true";
    }

    if (search) {
      where.OR = [
        { estudiantes: { nombre: { contains: search, mode: "insensitive" } } },
        {
          estudiantes: { apellido: { contains: search, mode: "insensitive" } },
        },
        { estudiantes: { ci: { contains: search, mode: "insensitive" } } },
      ];
    }

    const total = await MatriculaRepository.count(where);
    const matriculas = await MatriculaRepository.findMany({
      where,
      skip,
      take: limit,
      orderBy: sortField
        ? { [sortField]: sortOrder === 1 ? "asc" : "desc" }
        : { creadoEn: "desc" },
      include: {
        estudiantes: {
          select: {
            id: true,
            nombre: true,
            apellido: true,
            segundoApellido: true,
            ci: true,
            correo: true,
            telefono: true,
            imagen: true,
            codigoQr: true,
          },
        },
        paralelos: {
          include: {
            cursos: {
              select: {
                id: true,
                nombre: true,
                costo: true,
                fechaInicio: true,
                fechaFin: true,
                programas: { select: { id: true, nombre: true, codigo: true } },
                periodos_academicos: { select: { id: true, nombre: true } },
                modalidades: { select: { id: true, nombre: true } },
              },
            },
            docentes: { select: { id: true, nombre: true, apellido: true } },
            horarios_curso: {
              include: {
                aulas: { select: { id: true, codigo: true, nombre: true } },
              },
              orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
            },
          },
        },
      },
    });

    return {
      matriculas: matriculas.map((m) => this.mapMatricula(m)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  static async getById(id: string) {
    const matricula = await MatriculaRepository.findFirst({
      where: { id },
      include: {
        estudiantes: {
          include: {
            contactos_estudiante: true,
          },
        },
        paralelos: {
          include: {
            cursos: {
              include: {
                programas: { select: { id: true, nombre: true, codigo: true } },
                periodos_academicos: { select: { id: true, nombre: true } },
                modalidades: { select: { id: true, nombre: true } },
                politicas_calificacion: true,
              },
            },
            docentes: { select: { id: true, nombre: true, apellido: true } },
            horarios_curso: {
              include: {
                aulas: { select: { id: true, codigo: true, nombre: true } },
              },
              orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
            },
          },
        },
      },
    });
    if (!matricula) throw new Error("Matrícula no encontrada");
    return this.mapMatricula(matricula);
  }

  static async getHorario(matriculaId: string) {
    const matricula = await this.getById(matriculaId);
    const paralelo = (matricula as any).paralelo;
    if (!paralelo || !paralelo.horarios) {
      throw new Error("No se encontró horario para esta matrícula");
    }
    return {
      paralelo: {
        codigo: paralelo.codigo,
        nombre: paralelo.nombre,
        turno: paralelo.turno,
        docente: paralelo.docente,
      },
      horarios: paralelo.horarios,
    };
  }

  private static checkScheduleConflict(
    horarios: Array<{ diaSemana: string; horaInicio: string; horaFin: string }>,
    existingHorarios: Array<{
      diaSemana: string;
      horaInicio: string;
      horaFin: string;
    }>,
  ): boolean {
    for (const h1 of horarios) {
      for (const h2 of existingHorarios) {
        if (h1.diaSemana === h2.diaSemana) {
          if (h1.horaInicio < h2.horaFin && h1.horaFin > h2.horaInicio) {
            return true;
          }
        }
      }
    }
    return false;
  }

  static async createEnrollment(data: CreateMatriculaDto, userId?: string) {
    return await MatriculaRepository.transaction(async (tx) => {
      let estudianteId: string;
      let password: string | undefined;
      let appUsuario: string | undefined;

      if (data.estudianteId) {
        const existing = await EstudianteRepository.findFirst({
          where: { id: data.estudianteId },
        });
        if (!existing) throw new Error("Estudiante no encontrado");
        estudianteId = data.estudianteId;
      } else if (data.estudiante) {
        const existingCi = data.estudiante.ci
          ? await EstudianteRepository.findFirst({
              where: { ci: data.estudiante.ci },
            })
          : null;
        if (existingCi)
          throw new Error("Ya existe un estudiante con esta cédula");
        password = this.generatePassword();
        const hashedPassword = await bcrypt.hash(
          password,
          env.BCRYPT_SALT_ROUNDS,
        );
        const ciSuffix = data.estudiante.ci || Date.now().toString().slice(-6);
        appUsuario = `est_${ciSuffix}`;

        const estudiante = await EstudianteRepository.create(
          {
            data: {
              apellido: data.estudiante.apellido.toUpperCase(),
              segundoApellido: data.estudiante.segundoApellido.toUpperCase(),
              nombre: data.estudiante.nombre.toUpperCase(),
              ci: data.estudiante.ci,
              correo: data.estudiante.correo.toLowerCase(),
              telefono: data.estudiante.telefono,
              genero: data.estudiante.genero as any,
              fechaNacimiento: data.estudiante.fechaNacimiento,
              lugarNacimiento: data.estudiante.lugarNacimiento?.toUpperCase(),
              imagen: data.estudiante.imagen,
              appUsuario,
              appContrasenaHash: hashedPassword,
              creadoPor: userId,
              actualizadoEn: new Date(),
            },
          },
          tx,
        );
        estudianteId = estudiante.id;

        for (const contacto of data.contactos ?? []) {
          await EstudianteRepository.addContacto(
            {
              data: {
                estudianteId,
                nombreCompleto: contacto.nombreCompleto.toUpperCase(),
                relacion: contacto.relacion.toUpperCase(),
                telefono: contacto.telefono,
                actualizadoEn: new Date(),
              },
            },
            tx,
          );
        }
      } else {
        throw new Error(
          "Debe proporcionar datos del estudiante o un ID existente",
        );
      }

      const existingMatricula = await MatriculaRepository.findExistingMatricula(
        estudianteId,
        data.paraleloId,
        tx,
      );
      if (existingMatricula) {
        throw new Error("El estudiante ya está matriculado en este paralelo");
      }

      const existingActiveMatriculas = await tx.matriculas.findMany({
        where: { estudianteId, estado: true },
        include: {
          paralelos: {
            include: {
              horarios_curso: true,
              cursos: true,
            },
          },
        },
      });

      const newHorarios = await tx.horarios_curso.findMany({
        where: { paraleloId: data.paraleloId },
      });

      const newParaleloInfo = await tx.paralelos.findUnique({
        where: { id: data.paraleloId },
        include: { cursos: true },
      });
      const newPeriodoId = newParaleloInfo?.cursos?.periodoId;

      const now = new Date();

      if (newHorarios.length > 0) {
        for (const em of existingActiveMatriculas) {
          const curso = em.paralelos?.cursos;
          const existingPeriodoId = curso?.periodoId;
          const existingCursoFechaFin = curso?.fechaFin
            ? new Date(curso.fechaFin)
            : null;
          const isSamePeriod =
            !!newPeriodoId &&
            !!existingPeriodoId &&
            existingPeriodoId === newPeriodoId;
          const isFinished = existingCursoFechaFin
            ? existingCursoFechaFin < now
            : false;

          if (!isSamePeriod) {
            continue;
          }
          if (isFinished) {
            continue;
          }
          const existingHorarios = em.paralelos?.horarios_curso || [];
          if (existingHorarios.length > 0) {
            if (
              this.checkScheduleConflict(
                newHorarios.map((h) => ({
                  diaSemana: h.diaSemana,
                  horaInicio: h.horaInicio,
                  horaFin: h.horaFin,
                })),
                existingHorarios.map((h: any) => ({
                  diaSemana: h.diaSemana,
                  horaInicio: h.horaInicio,
                  horaFin: h.horaFin,
                })),
              )
            ) {
              throw new Error(
                `SCHEDULE_CONFLICT:${curso?.nombre ?? "otro curso"}`,
              );
            }
          }
        }
      }

      const paraleloInfo = await db.paralelos.findUnique({
        where: { id: data.paraleloId },
        include: {
          _count: { select: { matriculas: { where: { estado: true } } } },
        },
      });
      if (
        paraleloInfo?.capacidadMaxima &&
        paraleloInfo._count.matriculas >= paraleloInfo.capacidadMaxima
      ) {
        throw new Error(
          "El paralelo ha alcanzado su capacidad máxima de estudiantes",
        );
      }

      const matricula = await MatriculaRepository.create(
        {
          data: {
            estudianteId,
            paraleloId: data.paraleloId,
            tipoPago: data.tipoPago as any,
            fechaMatricula: new Date(),
            creadoPor: userId,
            actualizadoEn: new Date(),
          },
          include: {
            estudiantes: {
              include: {
                contactos_estudiante: true,
              },
            },
            paralelos: {
              include: {
                cursos: {
                  include: {
                    programas: {
                      select: { id: true, nombre: true, codigo: true },
                    },
                    periodos_academicos: { select: { id: true, nombre: true } },
                    modalidades: { select: { id: true, nombre: true } },
                  },
                },
                docentes: {
                  select: { id: true, nombre: true, apellido: true },
                },
                horarios_curso: {
                  include: {
                    aulas: { select: { id: true, codigo: true, nombre: true } },
                  },
                  orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
                },
              },
            },
          },
        },
        tx,
      );

      const result = this.mapMatricula(matricula);
      if (password) {
        return { ...result, password, appUsuario };
      }
      return result;
    });
  }

  static async update(id: string, data: UpdateMatriculaDto, userId?: string) {
    const matricula = await this.getById(id);

    if (
      data.paraleloId !== undefined &&
      data.paraleloId !== matricula.paralelo?.id
    ) {
      const newParalelo = await db.paralelos.findUnique({
        where: { id: data.paraleloId },
        include: {
          _count: { select: { matriculas: { where: { estado: true } } } },
        },
      });
      if (!newParalelo) throw new Error("Paralelo no encontrado");

      if (
        newParalelo.capacidadMaxima &&
        newParalelo._count.matriculas >= newParalelo.capacidadMaxima
      ) {
        throw new Error(
          "El paralelo ha alcanzado su capacidad máxima de estudiantes",
        );
      }

      const existingActiveMatriculas = await db.matriculas.findMany({
        where: {
          estudianteId: matricula.estudiante?.id,
          estado: true,
          id: { not: id },
        },
        include: {
          paralelos: {
            include: {
              horarios_curso: true,
              cursos: true,
            },
          },
        },
      });

      const newHorarios = await db.horarios_curso.findMany({
        where: { paraleloId: data.paraleloId },
      });

      const newParaleloInfo = await db.paralelos.findUnique({
        where: { id: data.paraleloId },
        include: { cursos: true },
      });
      const newPeriodoId = newParaleloInfo?.cursos?.periodoId;

      const now = new Date();

      if (newHorarios.length > 0) {
        for (const em of existingActiveMatriculas) {
          const curso = em.paralelos?.cursos;
          if (curso && newPeriodoId && curso.periodoId !== newPeriodoId) {
            continue;
          }
          if (curso && curso.fechaFin) {
            const fin = new Date(curso.fechaFin);
            if (!isNaN(fin.getTime()) && fin < now) {
              continue;
            }
          }
          const existingHorarios = em.paralelos?.horarios_curso || [];
          if (existingHorarios.length > 0) {
            if (
              this.checkScheduleConflict(
                newHorarios.map((h) => ({
                  diaSemana: h.diaSemana,
                  horaInicio: h.horaInicio,
                  horaFin: h.horaFin,
                })),
                existingHorarios.map((h: any) => ({
                  diaSemana: h.diaSemana,
                  horaInicio: h.horaInicio,
                  horaFin: h.horaFin,
                })),
              )
            ) {
              throw new Error(
                `SCHEDULE_CONFLICT:${curso?.nombre ?? "otro curso"}`,
              );
            }
          }
        }
      }
    }

    const updateData: any = {
      actualizadoPor: userId,
      actualizadoEn: new Date(),
    };
    if (data.paraleloId !== undefined) updateData.paraleloId = data.paraleloId;
    if (data.tipoPago !== undefined) updateData.tipoPago = data.tipoPago;
    if (data.estado !== undefined) updateData.estado = data.estado;

    const updated = await MatriculaRepository.update({
      where: { id },
      data: updateData,
      include: {
        estudiantes: {
          include: {
            contactos_estudiante: true,
          },
        },
        paralelos: {
          include: {
            cursos: {
              include: {
                programas: { select: { id: true, nombre: true, codigo: true } },
                periodos_academicos: { select: { id: true, nombre: true } },
                modalidades: { select: { id: true, nombre: true } },
              },
            },
            docentes: { select: { id: true, nombre: true, apellido: true } },
            horarios_curso: {
              include: {
                aulas: { select: { id: true, codigo: true, nombre: true } },
              },
              orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
            },
          },
        },
      },
    });

    return this.mapMatricula(updated);
  }

  static async delete(id: string) {
    await this.getById(id);
    await MatriculaRepository.delete({ where: { id } });
    return { deleted: true };
  }

  static async bulkDisable(ids: string[]) {
    const result = await MatriculaRepository.updateMany({
      where: { id: { in: ids } },
      data: { estado: false, actualizadoEn: new Date() },
    });
    return { modified: result.count };
  }

  private static sanitizeEstudiante(e: any) {
    if (!e) return e;
    const {
      appContrasenaHash: _appContrasenaHash,
      appTokenFcm: _appTokenFcm,
      tokenVersion: _tokenVersion,
      ...estudiante
    } = e;
    return estudiante;
  }

  private static mapMatricula(m: any) {
    if (!m) return null;
    return {
      ...m,
      creadoEn: formatDateTime(m.creadoEn),
      actualizadoEn: formatDateTime(m.actualizadoEn),
      fechaMatriculaRaw: m.fechaMatricula
        ? new Date(m.fechaMatricula).toISOString()
        : null,
      estudiante: this.sanitizeEstudiante(m.estudiantes),
      paralelo: {
        ...m.paralelos,
        capacidadMaxima: m.paralelos?.capacidadMaxima,
      },
      contactos: m.estudiantes?.contactos_estudiante || [],
      curso: m.paralelos?.cursos,
      docente: m.paralelos?.docentes,
      horarios: m.paralelos?.horarios_curso?.map((h: any) => ({
        ...h,
        aula: h.aulas,
      })),
    };
  }
}
