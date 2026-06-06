import { db } from "../../config/db";
import { Usuario } from "../../modules/usuarios/usuario.entity";
export class UsuarioRepository {
    static prisma = db;
    static async findMany(params) {
        const data = await this.prisma.usuarios.findMany(params);
        return data.map((item) => new Usuario(item));
    }
    static async count(where) {
        return this.prisma.usuarios.count({ where });
    }
    static async findById(id) {
        const data = await this.prisma.usuarios.findFirst({
            where: { id },
        });
        return data ? new Usuario(data) : null;
    }
    static async findByUsername(nombreUsuario) {
        const data = await this.prisma.usuarios.findFirst({
            where: { nombreUsuario },
        });
        return data ? new Usuario(data) : null;
    }
    static async findByEmail(correo) {
        const data = await this.prisma.usuarios.findFirst({
            where: { correo },
        });
        return data ? new Usuario(data) : null;
    }
    static async create(data) {
        const result = await this.prisma.usuarios.create({ data });
        return new Usuario(result);
    }
    static async update(id, data) {
        const result = await this.prisma.usuarios.update({
            where: { id },
            data,
        });
        return new Usuario(result);
    }
    static async delete(id) {
        const result = await this.prisma.usuarios.delete({
            where: { id },
        });
        return new Usuario(result);
    }
    static async updateMany(ids, data) {
        return this.prisma.usuarios.updateMany({
            where: { id: { in: ids } },
            data,
        });
    }
}
