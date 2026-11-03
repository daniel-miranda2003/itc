import { Prisma } from "@prisma/client";
import { EstudianteRepository } from "@/modules/estudiantes/estudiante.repository";
import { CreateEstudianteDto, UpdateEstudianteDto, CreateContactoEstudianteDto } from "@/modules/estudiantes/estudiante.dto";
import { formatDate, formatDateTime } from "@/utils/date";

interface EstudianteListParams {
  page: number;
  limit: number;
  search?: string;
  sortField?: string;
  sortOrder?: number;
  estado?: string | boolean;
}

export class EstudianteService {
  static async list(params: EstudianteListParams) {
    const { page, limit, search, sortField, sortOrder, estado } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.estudiantesWhereInput = {};

    if (search) {
      where.OR = [
        { nombre: { contains: search, mode: "insensitive" } },
        { apellido: { contains: search, mode: "insensitive" } },
        { ci: { contains: search, mode: "insensitive" } },
        { correo: { contains: search, mode: "insensitive" } },
      ];
    }

    if (estado !== undefined && estado !== "") {
      where.estado = String(estado) === "true";
    }

    const total = await EstudianteRepository.count(where);
    const estudiantes = await EstudianteRepository.findMany({
      where,
      skip,
      take: limit,
      orderBy: sortField
        ? { [sortField]: sortOrder === 1 ? "asc" : "desc" }
        : { creadoEn: "desc" },
      include: {
        creadoPorUser: { select: { id: true, nombreUsuario: true } },
        actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
        contactos_estudiante: true,
        matriculas: {
          include: {
            paralelos: {
              include: {
                cursos: { select: { id: true, nombre: true } },
                docentes: { select: { id: true, nombre: true, apellido: true } },
              },
            },
          },
        },
      },
    });

    return {
      estudiantes: estudiantes.map((e) => this.mapEstudiante(e)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  static async getAll(params?: { search?: string; sortField?: string; sortOrder?: number; estado?: string | boolean }) {
    const where: Prisma.estudiantesWhereInput = {};
    if (params?.search) {
      where.OR = [
        { nombre: { contains: params.search, mode: "insensitive" } },
        { apellido: { contains: params.search, mode: "insensitive" } },
        { ci: { contains: params.search, mode: "insensitive" } },
      ];
    }
    if (params?.estado !== undefined && params.estado !== "") {
      where.estado = String(params.estado) === "true";
    }

    const estudiantes = await EstudianteRepository.findMany({
      where,
      orderBy: params?.sortField
        ? { [params.sortField]: params.sortOrder === 1 ? "asc" : "desc" }
        : { apellido: "asc" },
      include: {
        creadoPorUser: { select: { id: true, nombreUsuario: true } },
        actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
        matriculas: {
          orderBy: { creadoEn: "desc" },
        },
      },
    });

    return estudiantes.map((e) => this.mapEstudiante(e));
  }

  static async getById(id: string) {
    const estudiante = await EstudianteRepository.findFirst({
      where: { id },
      include: {
        creadoPorUser: { select: { id: true, nombreUsuario: true } },
        actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
        contactos_estudiante: true,
        matriculas: {
          include: {
            paralelos: {
              include: {
                cursos: { select: { id: true, nombre: true } },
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
        },
      },
    });
    if (!estudiante) throw new Error("Estudiante no encontrado");
    return this.mapEstudiante(estudiante);
  }

  static async findByCi(ci: string) {
    const estudiante = await EstudianteRepository.findFirst({
      where: { ci },
      include: {
        creadoPorUser: { select: { id: true, nombreUsuario: true } },
        actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
        contactos_estudiante: true,
        matriculas: {
          include: {
            paralelos: {
              include: {
                cursos: {
                  select: {
                    id: true,
                    nombre: true,
                    fechaInicio: true,
                    fechaFin: true,
                    periodoId: true,
                    periodos_academicos: { select: { id: true, nombre: true } },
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
        },
      },
    });
    return estudiante ? this.mapEstudiante(estudiante) : null;
  }

  static async create(data: CreateEstudianteDto, userId?: string) {
    const existing = await EstudianteRepository.findFirst({
      where: { ci: data.ci },
    });
    if (existing) throw new Error("Ya existe un estudiante con esta cédula");

    const estudiante = await EstudianteRepository.create({
      data: {
        ...data,
        apellido: data.apellido.toUpperCase(),
        segundoApellido: data.segundoApellido.toUpperCase(),
        nombre: data.nombre.toUpperCase(),
        lugarNacimiento: data.lugarNacimiento?.toUpperCase(),
        creadoPor: userId,
        actualizadoEn: new Date(),
      },
    });

    return this.mapEstudiante(estudiante);
  }

  static async update(id: string, data: UpdateEstudianteDto, userId?: string) {
    await this.getById(id);

    const updateData: any = { actualizadoPor: userId, actualizadoEn: new Date() };
    if (data.apellido !== undefined) updateData.apellido = data.apellido.toUpperCase();
    if (data.segundoApellido !== undefined) updateData.segundoApellido = data.segundoApellido.toUpperCase();
    if (data.nombre !== undefined) updateData.nombre = data.nombre.toUpperCase();
    if (data.ci !== undefined) updateData.ci = data.ci;
    if (data.correo !== undefined) updateData.correo = data.correo;
    if (data.telefono !== undefined) updateData.telefono = data.telefono;
    if (data.genero !== undefined) updateData.genero = data.genero;
    if (data.fechaNacimiento !== undefined) updateData.fechaNacimiento = data.fechaNacimiento;
    if (data.lugarNacimiento !== undefined) updateData.lugarNacimiento = data.lugarNacimiento.toUpperCase();
    if (data.imagen !== undefined) updateData.imagen = data.imagen;
    if (data.estado !== undefined) updateData.estado = data.estado;
    if (data.appHabilitada !== undefined) updateData.appHabilitada = data.appHabilitada;

    const updated = await EstudianteRepository.update({
      where: { id },
      data: updateData,
    });

    return this.mapEstudiante(updated);
  }

  static async delete(id: string) {
    await this.getById(id);
    await EstudianteRepository.delete({ where: { id } });
    return { deleted: true };
  }

  static async bulkDisable(ids: string[]) {
    const result = await EstudianteRepository.updateMany({
      where: { id: { in: ids } },
      data: { estado: false, actualizadoEn: new Date() },
    });
    return { modified: result.count };
  }

  static async addContacto(estudianteId: string, data: CreateContactoEstudianteDto) {
    const estudiante = await this.getById(estudianteId);
    const contacto = await EstudianteRepository.addContacto({
      data: {
        ...data,
        estudianteId,
        nombreCompleto: data.nombreCompleto.toUpperCase(),
        relacion: data.relacion.toUpperCase(),
        actualizadoEn: new Date(),
      },
    });
    return contacto;
  }

  static async getContactos(estudianteId: string) {
    await this.getById(estudianteId);
    return EstudianteRepository.getContactos(estudianteId);
  }

  static async deleteContacto(id: string) {
    await EstudianteRepository.deleteContacto(id);
    return { deleted: true };
  }

  private static mapEstudiante(e: any) {
    if (!e) return null;
    const {
      appContrasenaHash: _appContrasenaHash,
      appTokenFcm: _appTokenFcm,
      tokenVersion: _tokenVersion,
      ...estudiante
    } = e;
    return {
      ...estudiante,
      creadoEn: formatDateTime(e.creadoEn),
      actualizadoEn: formatDateTime(e.actualizadoEn),
      fechaNacimientoRaw: e.fechaNacimiento ? new Date(e.fechaNacimiento).toISOString() : null,
      creadoPorUser: e.creadoPorUser
        ? { id: e.creadoPorUser.id, nombreUsuario: e.creadoPorUser.nombreUsuario }
        : null,
      actualizadoPorUser: e.actualizadoPorUser
        ? { id: e.actualizadoPorUser.id, nombreUsuario: e.actualizadoPorUser.nombreUsuario }
        : null,
      contactos: e.contactos_estudiante,
      matriculas: e.matriculas?.map((m: any) => ({
        ...m,
        creadoEn: formatDateTime(m.creadoEn),
        actualizadoEn: formatDateTime(m.actualizadoEn),
        fechaMatriculaRaw: m.fechaMatricula
          ? new Date(m.fechaMatricula).toISOString()
          : null,
        paralelo: m.paralelos
          ? {
              ...m.paralelos,
              docente: m.paralelos.docentes,
              horarios: m.paralelos.horarios_curso?.map((h: any) => ({
                ...h,
                aula: h.aulas,
              })),
            }
          : null,
      })),
    };
  }
}