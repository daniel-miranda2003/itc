import { db } from "../../config/db";
export class ActividadRepository {
    static async findMany(params) {
        return db.actividades.findMany(params);
    }
    static async count(where) {
        return db.actividades.count({ where });
    }
    static async findById(id) {
        return db.actividades.findUnique({ where: { id } });
    }
    static async create(data) {
        return db.actividades.create({ data });
    }
    static async update(id, data) {
        return db.actividades.update({ where: { id }, data });
    }
    static async delete(id) {
        return db.actividades.delete({ where: { id } });
    }
}
