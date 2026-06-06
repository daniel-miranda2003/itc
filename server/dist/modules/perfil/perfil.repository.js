import { db } from "../../config/db";
import { PerfilEntity } from "../../modules/perfil/perfil.entity";
export class PerfilRepository {
    static prisma = db;
    static async findById(id) {
        const data = await this.prisma.usuarios.findUnique({
            where: { id },
            include: {
                roles: {
                    include: {
                        permisos: true
                    }
                }
            },
        });
        return data ? new PerfilEntity(data) : null;
    }
    static async findByEmail(correo) {
        const data = await this.prisma.usuarios.findUnique({ where: { correo } });
        return data ? new PerfilEntity(data) : null;
    }
    static async findByUsername(nombreUsuario) {
        const data = await this.prisma.usuarios.findFirst({
            where: { nombreUsuario },
        });
        return data ? new PerfilEntity(data) : null;
    }
    static async update(id, data) {
        const result = await this.prisma.usuarios.update({
            where: { id },
            data,
        });
        return new PerfilEntity(result);
    }
}
