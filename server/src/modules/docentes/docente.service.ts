import { db } from "@/config/db";
import bcrypt from "bcryptjs";
import { env } from "@/config/env";
import { MailService } from "@/modules/mail/mail.service";
import {
  CreateDocenteDto,
  UpdateDocenteDto,
} from "@/modules/docentes/docente.dto";

const prisma = db;

export class DocenteService {
  static async list(params: {
    page: number;
    limit: number;
    search?: string;
    sortField?: string;
    sortOrder?: number;
  }) {
    const { page, limit, search, sortField, sortOrder } = params;
    const skip = (page - 1) * limit;

    const where: any = {
      eliminadoEn: null,
    };

    if (search) {
      where.OR = [
        { nombre: { contains: search, mode: "insensitive" } },
        { apellido: { contains: search, mode: "insensitive" } },
        { correo: { contains: search, mode: "insensitive" } },
        { ci: { contains: search, mode: "insensitive" } },
      ];
    }

    const [total, docentes] = await Promise.all([
      (prisma as any).docentes.count({ where }),
      (prisma as any).docentes.findMany({
        where,
        skip,
        take: limit,
        orderBy: sortField
          ? { [sortField]: sortOrder === 1 ? "asc" : "desc" }
          : { creadoEn: "desc" },
      }),
    ]);

    return {
      docentes,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  static async getById(id: string) {
    const docente = await (prisma as any).docentes.findFirst({
      where: {
        id,
        eliminadoEn: null,
      },
    });

    if (!docente) {
      throw new Error("Docente no encontrado");
    }

    return docente;
  }

  static async create(data: CreateDocenteDto, userId?: string) {
    const existingDocente = await (prisma as any).docentes.findFirst({
      where: {
        ci: data.ci,
        eliminadoEn: null,
      },
    });

    if (existingDocente) {
      throw new Error("Ya existe un docente con esta cÃ©dula de identidad");
    }

    const existingEmail = await (prisma as any).docentes.findFirst({
      where: {
        correo: data.correo,
        eliminadoEn: null,
      },
    });

    if (existingEmail) {
      throw new Error("Ya existe un docente con este correo electrÃ³nico");
    }

    const password = this.generatePassword();
    const hashedPassword = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);

    const docente = await (prisma as any).docentes.create({
      data: {
        ci: data.ci,
        nombre: data.nombre.toUpperCase(),
        apellido: data.apellido.toUpperCase(),
        segundoApellido: data.segundoApellido?.toUpperCase(),
        correo: data.correo,
        telefono: data.telefono,
        genero: data.genero,
        fechaNacimiento: data.fechaNacimiento,
        lugarNacimiento: data.lugarNacimiento?.toUpperCase(),
        especialidad: data.especialidad?.toUpperCase(),
        gradoAcademico: data.gradoAcademico?.toUpperCase(),
        contrasena: hashedPassword,
        estado: true,
        creadoPor: userId,
      },
    });

    // Enviar credenciales por correo
    await MailService.sendUserPassword(docente.correo!, password);

    const { contrasena, ...docenteWithoutPassword } = docente;

    return {
      docente: docenteWithoutPassword,
    };
  }

  static async update(id: string, data: UpdateDocenteDto, userId?: string) {
    const docente = await this.getById(id);

    if (data.ci && data.ci !== docente.ci) {
      const existingDocente = await (prisma as any).docentes.findFirst({
        where: {
          ci: data.ci,
          eliminadoEn: null,
          id: { not: id },
        },
      });

      if (existingDocente) {
        throw new Error("Ya existe un docente con esta cÃ©dula de identidad");
      }
    }

    if (data.correo && data.correo !== docente.correo) {
      const existingEmail = await (prisma as any).docentes.findFirst({
        where: {
          correo: data.correo,
          eliminadoEn: null,
          id: { not: id },
        },
      });

      if (existingEmail) {
        throw new Error("Ya existe un docente con este correo electrÃ³nico");
      }
    }

    const updateData: any = {
      actualizadoPor: userId,
    };

    if (data.ci !== undefined) updateData.ci = data.ci;
    if (data.nombre !== undefined) updateData.nombre = data.nombre.toUpperCase();
    if (data.apellido !== undefined) updateData.apellido = data.apellido.toUpperCase();
    if (data.segundoApellido !== undefined) updateData.segundoApellido = data.segundoApellido?.toUpperCase() || null;
    if (data.correo !== undefined) updateData.correo = data.correo;
    if (data.telefono !== undefined) updateData.telefono = data.telefono;
    if (data.genero !== undefined) updateData.genero = data.genero;
    if (data.fechaNacimiento !== undefined) updateData.fechaNacimiento = data.fechaNacimiento;
    if (data.lugarNacimiento !== undefined) updateData.lugarNacimiento = data.lugarNacimiento?.toUpperCase() || null;
    if (data.especialidad !== undefined) updateData.especialidad = data.especialidad?.toUpperCase() || null;
    if (data.gradoAcademico !== undefined) updateData.gradoAcademico = data.gradoAcademico?.toUpperCase() || null;
    if (data.estado !== undefined) updateData.estado = data.estado;

    try {
      const updatedDocente = await (prisma as any).docentes.update({
        where: { id },
        data: updateData,
      });

      const { contrasena, ...docenteWithoutPassword } = updatedDocente;
      return docenteWithoutPassword;
    } catch (error: any) {
      console.error("Prisma Update Error:", error);
      if (error.code === 'P2002') {
        throw new Error("Ya existe un registro con esos datos (CI o Correo)");
      }
      throw new Error("Error al actualizar los datos del docente en la base de datos");
    }
  }

  static async delete(id: string) {
    const docente = await this.getById(id);

    await (prisma as any).docentes.update({
      where: { id },
      data: {
        eliminadoEn: new Date(),
      },
    });

    return { deleted: true };
  }

  static async bulkDisable(ids: string[]) {
    const result = await (prisma as any).docentes.updateMany({
      where: {
        id: { in: ids },
        eliminadoEn: null,
      },
      data: {
        estado: false,
      },
    });

    return { modified: result.count };
  }

  private static generatePassword(): string {
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let password = "";
    for (let i = 0; i < 8; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }
}
