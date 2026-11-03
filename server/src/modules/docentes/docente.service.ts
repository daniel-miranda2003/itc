import bcrypt from "bcryptjs";
import { env } from "@/config/env";
import { db } from "@/config/db";
import { MailService } from "@/modules/mail/mail.service";
import {
  CreateDocenteDto,
  UpdateDocenteDto,
} from "@/modules/docentes/docente.dto";
import { DocenteRepository } from "@/modules/docentes/docente.repository";
import { formatDate, formatDateTime } from "@/utils/date";
import { Prisma } from "@prisma/client";

const serializeDocente = (docente: any) => ({
  ...docente,
  contrasena: undefined,
  fechaNacimiento: formatDate(docente.fechaNacimiento),
  fechaNacimientoRaw: docente.fechaNacimiento
    ? new Date(docente.fechaNacimiento).toISOString()
    : null,
  creadoEn: formatDateTime(docente.creadoEn),
  actualizadoEn: formatDateTime(docente.actualizadoEn),
  creadoPorUser: docente.creadoPorUser
    ? {
        id: docente.creadoPorUser.id,
        nombreUsuario: docente.creadoPorUser.nombreUsuario,
      }
    : null,
  actualizadoPorUser: docente.actualizadoPorUser
    ? {
        id: docente.actualizadoPorUser.id,
        nombreUsuario: docente.actualizadoPorUser.nombreUsuario,
      }
    : null,
});

export class DocenteService {
  static async list(params: {
    page: number;
    limit: number;
    search?: string;
    sortField?: string;
    sortOrder?: number;
    estado?: string | boolean;
  }) {
    const { page, limit, search, sortField, sortOrder, estado } = params;
    const skip = (page - 1) * limit;
    const where: Prisma.docentesWhereInput = {};

    if (search) {
      where.OR = [
        { nombre: { contains: search, mode: "insensitive" } },
        { apellido: { contains: search, mode: "insensitive" } },
        { correo: { contains: search, mode: "insensitive" } },
        { ci: { contains: search, mode: "insensitive" } },
      ];
    }

    if (estado !== undefined && estado !== "") {
      where.estado = String(estado) === "true";
    }

    const [total, docentes] = await Promise.all([
      DocenteRepository.count(where),
      DocenteRepository.findMany({
        where,
        skip,
        take: limit,
        orderBy: sortField
          ? { [sortField]: sortOrder === 1 ? "asc" : "desc" }
          : { creadoEn: "desc" },
        include: {
          creadoPorUser: { select: { id: true, nombreUsuario: true } },
          actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
        },
      }),
    ]);

    return {
      docentes: docentes.map(serializeDocente),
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
    estado?: string | boolean;
  }) {
    const where: Prisma.docentesWhereInput = {};

    if (params?.search) {
      where.OR = [
        { nombre: { contains: params.search, mode: "insensitive" } },
        { apellido: { contains: params.search, mode: "insensitive" } },
        { correo: { contains: params.search, mode: "insensitive" } },
        { ci: { contains: params.search, mode: "insensitive" } },
      ];
    }

    if (params?.estado !== undefined && params.estado !== "") {
      where.estado = String(params.estado) === "true";
    }

    const docentes = await DocenteRepository.findMany({
      where,
      orderBy: params?.sortField
        ? { [params.sortField]: params.sortOrder === 1 ? "asc" : "desc" }
        : { nombre: "asc" },
      include: {
        creadoPorUser: { select: { id: true, nombreUsuario: true } },
        actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
      },
    });

    return docentes.map(serializeDocente);
  }

  static async getById(id: string) {
    const docente = await DocenteRepository.findById(id);
    if (!docente) throw new Error("Docente no encontrado");
    return serializeDocente(docente);
  }

  static async create(data: CreateDocenteDto, userId?: string) {
    const existingCI = await DocenteRepository.findByCI(data.ci);
    if (existingCI)
      throw new Error("Ya existe un docente con esta cédula de identidad");

    if (data.correo) {
      const existingEmail = await DocenteRepository.findByEmail(data.correo);
      if (existingEmail)
        throw new Error("Ya existe un docente con este correo electrónico");
    }

    const password = this.generatePassword();
    const hashedPassword = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);

    const docente = await DocenteRepository.create({
      ci: data.ci,
      nombre: data.nombre.toUpperCase(),
      apellido: data.apellido.toUpperCase(),
      segundoApellido: data.segundoApellido?.toUpperCase(),
      correo: data.correo,
      telefono: data.telefono,
      genero: data.genero as any,
      fechaNacimiento: data.fechaNacimiento,
      lugarNacimiento: data.lugarNacimiento?.toUpperCase(),
      especialidad: data.especialidad?.toUpperCase(),
      gradoAcademico: data.gradoAcademico?.toUpperCase(),
      contrasena: hashedPassword,
      estado: true,
      creadoPorUser: { connect: { id: userId } },
      actualizadoEn: new Date(),
    });

    if (docente.correo) {
      await MailService.sendUserPassword(docente.correo, password);
    }

    return { docente: serializeDocente(docente) };
  }

  static async update(id: string, data: UpdateDocenteDto, userId?: string) {
    const raw = await DocenteRepository.findById(id);
    if (!raw) throw new Error("Docente no encontrado");

    if (data.ci && data.ci !== raw.ci) {
      const existing = await DocenteRepository.findByCI(data.ci);
      if (existing)
        throw new Error("Ya existe un docente con esta cédula de identidad");
    }

    if (data.correo && data.correo !== raw.correo) {
      const existing = await DocenteRepository.findByEmail(data.correo);
      if (existing)
        throw new Error("Ya existe un docente con este correo electrónico");
    }

    const updateData: Prisma.docentesUpdateInput = {
      actualizadoPorUser: { connect: { id: userId } },
      actualizadoEn: new Date(),
    };

    if (data.ci !== undefined) updateData.ci = data.ci;
    if (data.nombre !== undefined)
      updateData.nombre = data.nombre.toUpperCase();
    if (data.apellido !== undefined)
      updateData.apellido = data.apellido.toUpperCase();
    if (data.segundoApellido !== undefined)
      updateData.segundoApellido = data.segundoApellido?.toUpperCase() || null;
    if (data.correo !== undefined) updateData.correo = data.correo;
    if (data.telefono !== undefined) updateData.telefono = data.telefono;
    if (data.genero !== undefined) updateData.genero = data.genero as any;
    if (data.fechaNacimiento !== undefined)
      updateData.fechaNacimiento = data.fechaNacimiento;
    if (data.lugarNacimiento !== undefined)
      updateData.lugarNacimiento = data.lugarNacimiento?.toUpperCase() || null;
    if (data.especialidad !== undefined)
      updateData.especialidad = data.especialidad?.toUpperCase() || null;
    if (data.gradoAcademico !== undefined)
      updateData.gradoAcademico = data.gradoAcademico?.toUpperCase() || null;
    if (data.estado !== undefined) updateData.estado = data.estado;

    try {
      const updated = await DocenteRepository.update(id, updateData);
      return serializeDocente(updated);
    } catch (error: any) {
      if (error.code === "P2002")
        throw new Error("Ya existe un registro con esos datos (CI o Correo)");
      throw new Error(
        "Error al actualizar los datos del docente en la base de datos",
      );
    }
  }

  static async delete(id: string) {
    await DocenteRepository.findById(id).then((d) => {
      if (!d) throw new Error("Docente no encontrado");
    });
    await DocenteRepository.delete(id);
    return { deleted: true };
  }

  static async bulkDisable(ids: string[]) {
    const result = await DocenteRepository.updateMany(ids, { estado: false });
    return { modified: result.count };
  }

  static async getDetalle(id: string) {
    const docente = await DocenteRepository.findById(id);
    if (!docente) throw new Error("Docente no encontrado");

    const paralelos = await db.paralelos.findMany({
      where: { docenteId: id, estado: true },
      include: {
        cursos: {
          include: {
            modalidades: { select: { nombre: true } },
            programas: { select: { nombre: true } },
            periodos_academicos: { select: { nombre: true } },
          },
        },
        horarios_curso: {
          include: {
            aulas: { select: { id: true, nombre: true, codigo: true } },
          },
          orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
        },
        _count: { select: { matriculas: { where: { estado: true } } } },
      },
      orderBy: [{ cursos: { nombre: "asc" } }, { nombre: "asc" }],
    });

    const actividades = await db.actividades.findMany({
      where: { docenteId: id, estado: true },
      include: {
        paralelos: {
          select: {
            id: true,
            nombre: true,
            codigo: true,
            cursos: {
              select: {
                id: true,
                nombre: true,
                periodos_academicos: { select: { nombre: true } },
              },
            },
          },
        },
        _count: { select: { calificaciones: true } },
      },
      orderBy: { creadoEn: "desc" },
    });

    const totalEstudiantes = paralelos.reduce(
      (sum, p) => sum + (p._count?.matriculas ?? 0),
      0,
    );

    const actividadesPublicadas = actividades.filter((a) => a.publicada).length;

    const paralelosData = paralelos.map((p) => ({
      id: p.id,
      codigo: p.codigo,
      nombre: p.nombre,
      turno: p.turno,
      capacidadMaxima: p.capacidadMaxima,
      cursoId: p.cursoId,
      cursoNombre: p.cursos?.nombre ?? "",
      descripcion: p.cursos?.descripcion ?? "",
      costo: p.cursos?.costo?.toString() ?? "0",
      fechaInicio: p.cursos?.fechaInicio?.toISOString() ?? null,
      fechaFin: p.cursos?.fechaFin?.toISOString() ?? null,
      modalidad: p.cursos?.modalidades?.nombre ?? "",
      programa: p.cursos?.programas?.nombre ?? "",
      periodo: p.cursos?.periodos_academicos?.nombre ?? "",
      horarios: p.horarios_curso.map((h) => ({
        id: h.id,
        diaSemana: h.diaSemana,
        horaInicio: h.horaInicio,
        horaFin: h.horaFin,
        aulaId: h.aulaId,
        aulaNombre: h.aulas?.nombre ?? "",
        aulaCodigo: h.aulas?.codigo ?? "",
      })),
      estudiantesCount: p._count?.matriculas ?? 0,
    }));

    const actividadesData = actividades.map((a) => ({
      id: a.id,
      titulo: a.titulo,
      descripcion: a.descripcion,
      tipo: a.tipo,
      pesoPct: a.pesoPct ? Number(a.pesoPct) : null,
      fechaEntrega: a.fechaEntrega?.toISOString() ?? null,
      publicada: a.publicada,
      creadoEn: a.creadoEn.toISOString(),
      paraleloId: a.paraleloId,
      paraleloNombre: a.paralelos?.nombre ?? "",
      paraleloCodigo: a.paralelos?.codigo ?? "",
      cursoId: a.paralelos?.cursos?.id ?? "",
      cursoNombre: a.paralelos?.cursos?.nombre ?? "",
      periodo: a.paralelos?.cursos?.periodos_academicos?.nombre ?? "",
      calificacionesCount: a._count?.calificaciones ?? 0,
    }));

    return {
      docente: serializeDocente(docente),
      resumen: {
        totalParalelos: paralelos.length,
        totalEstudiantes,
        totalActividades: actividades.length,
        actividadesPublicadas,
      },
      paralelos: paralelosData,
      actividades: actividadesData,
    };
  }

  private static generatePassword(): string {
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    return Array.from(
      { length: 8 },
      () => chars[Math.floor(Math.random() * chars.length)],
    ).join("");
  }
}
