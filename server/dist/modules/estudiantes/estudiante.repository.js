import { db } from "../../config/db";
import { Estudiante } from "../../modules/estudiantes/estudiante.entity";
export class EstudianteRepository {
    static prisma = db;
    static async findMany(params) {
        const data = await this.prisma.estudiantes.findMany(params);
        return data.map((item) => new Estudiante(item));
    }
    static async count(where) {
        return this.prisma.estudiantes.count({ where });
    }
    static async findFirst(args) {
        const data = await this.prisma.estudiantes.findFirst(args);
        return data ? new Estudiante(data) : null;
    }
    static async findUnique(args) {
        const data = await this.prisma.estudiantes.findUnique(args);
        return data ? new Estudiante(data) : null;
    }
    static async create(args, tx) {
        const client = tx || this.prisma;
        const result = await client.estudiantes.create(args);
        return new Estudiante(result);
    }
    static async update(args, tx) {
        const client = tx || this.prisma;
        const result = await client.estudiantes.update(args);
        return new Estudiante(result);
    }
    static async updateMany(args) {
        return this.prisma.estudiantes.updateMany(args);
    }
    static async delete(args, tx) {
        const client = tx || this.prisma;
        return client.estudiantes.delete(args);
    }
    static async addContacto(args, tx) {
        const client = tx || this.prisma;
        return client.contactos_estudiante.create(args);
    }
    static async getContactos(estudianteId) {
        return this.prisma.contactos_estudiante.findMany({
            where: { estudianteId },
            orderBy: { creadoEn: "desc" },
        });
    }
    static async deleteContacto(id, tx) {
        const client = tx || this.prisma;
        return client.contactos_estudiante.delete({ where: { id } });
    }
    static async transaction(fn) {
        return this.prisma.$transaction(fn);
    }
}
