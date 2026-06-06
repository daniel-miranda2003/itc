import bcrypt from "bcrypt";
import { db } from "../../config/db";
import { MatriculaRepository } from "../../modules/matriculas/matricula.repository";
import { EstudianteRepository } from "../../modules/estudiantes/estudiante.repository";
import { formatDateTime } from "../../utils/date";
import { env } from "../../config/env";
export class MatriculaService {
    static generatePassword() {
        const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
        return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
    }
    static async list(params) {
        const { page, limit, search, sortField, sortOrder, estado } = params;
        const skip = (page - 1) * limit;
        const where = {};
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
    static async getById(id) {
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
        if (!matricula)
            throw new Error("Matrícula no encontrada");
        return this.mapMatricula(matricula);
    }
    static async getHorario(matriculaId) {
        const matricula = await this.getById(matriculaId);
        const paralelo = matricula.paralelo;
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
    static checkScheduleConflict(horarios, existingHorarios) {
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
    static async createEnrollment(data, userId) {
        return await MatriculaRepository.transaction(async (tx) => {
            let estudianteId;
            let password;
            let appUsuario;
            if (data.estudianteId) {
                const existing = await EstudianteRepository.findFirst({
                    where: { id: data.estudianteId },
                });
                if (!existing)
                    throw new Error("Estudiante no encontrado");
                estudianteId = data.estudianteId;
            }
            else if (data.estudiante) {
                const existingCi = data.estudiante.ci
                    ? await EstudianteRepository.findFirst({
                        where: { ci: data.estudiante.ci },
                    })
                    : null;
                if (existingCi)
                    throw new Error("Ya existe un estudiante con esta cédula");
                password = this.generatePassword();
                const hashedPassword = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
                const ciSuffix = data.estudiante.ci || Date.now().toString().slice(-6);
                appUsuario = `est_${ciSuffix}`;
                const estudiante = await EstudianteRepository.create({
                    data: {
                        apellido: data.estudiante.apellido.toUpperCase(),
                        segundoApellido: data.estudiante.segundoApellido.toUpperCase(),
                        nombre: data.estudiante.nombre.toUpperCase(),
                        ci: data.estudiante.ci,
                        correo: data.estudiante.correo.toLowerCase(),
                        telefono: data.estudiante.telefono,
                        genero: data.estudiante.genero,
                        fechaNacimiento: data.estudiante.fechaNacimiento,
                        lugarNacimiento: data.estudiante.lugarNacimiento?.toUpperCase(),
                        imagen: data.estudiante.imagen,
                        appUsuario,
                        appContrasenaHash: hashedPassword,
                        creadoPor: userId,
                        actualizadoEn: new Date(),
                    },
                }, tx);
                estudianteId = estudiante.id;
                for (const contacto of data.contactos) {
                    await EstudianteRepository.addContacto({
                        data: {
                            estudianteId,
                            nombreCompleto: contacto.nombreCompleto.toUpperCase(),
                            relacion: contacto.relacion.toUpperCase(),
                            telefono: contacto.telefono,
                            actualizadoEn: new Date(),
                        },
                    }, tx);
                }
            }
            else {
                throw new Error("Debe proporcionar datos del estudiante o un ID existente");
            }
            const existingMatricula = await MatriculaRepository.findExistingMatricula(estudianteId, data.paraleloId, tx);
            if (existingMatricula) {
                throw new Error("El estudiante ya está matriculado en este paralelo");
            }
            const existingActiveMatriculas = await tx.matriculas.findMany({
                where: { estudianteId, estado: true },
                include: {
                    paralelos: {
                        include: { horarios_curso: true },
                    },
                },
            });
            const newHorarios = await tx.horarios_curso.findMany({
                where: { paraleloId: data.paraleloId },
            });
            if (newHorarios.length > 0) {
                for (const em of existingActiveMatriculas) {
                    const existingHorarios = em.paralelos?.horarios_curso || [];
                    if (existingHorarios.length > 0) {
                        if (this.checkScheduleConflict(newHorarios.map((h) => ({
                            diaSemana: h.diaSemana,
                            horaInicio: h.horaInicio,
                            horaFin: h.horaFin,
                        })), existingHorarios.map((h) => ({
                            diaSemana: h.diaSemana,
                            horaInicio: h.horaInicio,
                            horaFin: h.horaFin,
                        })))) {
                            throw new Error("El estudiante ya tiene un curso activo con horarios que se superponen");
                        }
                    }
                }
            }
            const paraleloInfo = await db.paralelos.findUnique({
                where: { id: data.paraleloId },
                include: { _count: { select: { matriculas: { where: { estado: true } } } } },
            });
            if (paraleloInfo?.capacidadMaxima && paraleloInfo._count.matriculas >= paraleloInfo.capacidadMaxima) {
                throw new Error("El paralelo ha alcanzado su capacidad máxima de estudiantes");
            }
            const matricula = await MatriculaRepository.create({
                data: {
                    estudianteId,
                    paraleloId: data.paraleloId,
                    tipoPago: data.tipoPago,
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
            }, tx);
            const result = this.mapMatricula(matricula);
            if (password) {
                return { ...result, password, appUsuario };
            }
            return result;
        });
    }
    static async update(id, data, userId) {
        const matricula = await this.getById(id);
        if (data.paraleloId !== undefined && data.paraleloId !== matricula.paralelo?.id) {
            const newParalelo = await db.paralelos.findUnique({
                where: { id: data.paraleloId },
                include: { _count: { select: { matriculas: { where: { estado: true } } } } },
            });
            if (!newParalelo)
                throw new Error("Paralelo no encontrado");
            if (newParalelo.capacidadMaxima && newParalelo._count.matriculas >= newParalelo.capacidadMaxima) {
                throw new Error("El paralelo ha alcanzado su capacidad máxima de estudiantes");
            }
            const existingActiveMatriculas = await db.matriculas.findMany({
                where: { estudianteId: matricula.estudiante?.id, estado: true, id: { not: id } },
                include: { paralelos: { include: { horarios_curso: true } } },
            });
            const newHorarios = await db.horarios_curso.findMany({
                where: { paraleloId: data.paraleloId },
            });
            if (newHorarios.length > 0) {
                for (const em of existingActiveMatriculas) {
                    const existingHorarios = em.paralelos?.horarios_curso || [];
                    if (existingHorarios.length > 0) {
                        if (this.checkScheduleConflict(newHorarios.map((h) => ({ diaSemana: h.diaSemana, horaInicio: h.horaInicio, horaFin: h.horaFin })), existingHorarios.map((h) => ({ diaSemana: h.diaSemana, horaInicio: h.horaInicio, horaFin: h.horaFin })))) {
                            throw new Error("El estudiante ya tiene un curso activo con horarios que se superponen");
                        }
                    }
                }
            }
        }
        const updateData = {
            actualizadoPor: userId,
            actualizadoEn: new Date(),
        };
        if (data.paraleloId !== undefined)
            updateData.paraleloId = data.paraleloId;
        if (data.tipoPago !== undefined)
            updateData.tipoPago = data.tipoPago;
        if (data.estado !== undefined)
            updateData.estado = data.estado;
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
    static async delete(id) {
        await this.getById(id);
        await MatriculaRepository.delete({ where: { id } });
        return { deleted: true };
    }
    static async bulkDisable(ids) {
        const result = await MatriculaRepository.updateMany({
            where: { id: { in: ids } },
            data: { estado: false, actualizadoEn: new Date() },
        });
        return { modified: result.count };
    }
    static mapMatricula(m) {
        if (!m)
            return null;
        return {
            ...m,
            creadoEn: formatDateTime(m.creadoEn),
            actualizadoEn: formatDateTime(m.actualizadoEn),
            fechaMatriculaRaw: m.fechaMatricula
                ? new Date(m.fechaMatricula).toISOString()
                : null,
            estudiante: m.estudiantes,
            paralelo: {
                ...m.paralelos,
                capacidadMaxima: m.paralelos?.capacidadMaxima,
            },
            contactos: m.estudiantes?.contactos_estudiante || [],
            curso: m.paralelos?.cursos,
            docente: m.paralelos?.docentes,
            horarios: m.paralelos?.horarios_curso?.map((h) => ({
                ...h,
                aula: h.aulas,
            })),
        };
    }
}
