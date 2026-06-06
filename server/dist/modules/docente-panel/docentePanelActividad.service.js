import { ActividadRepository } from "../../modules/docente-panel/docentePanelActividad.repository";
import { ActividadInfo } from "../../modules/docente-panel/docentePanelActividad.entity";
import { formatDateTime } from "../../utils/date";
export class ActividadService {
    static async listByParalelo(paraleloId, docenteId) {
        const rows = await ActividadRepository.findMany({
            where: { paraleloId, docenteId, estado: true },
            include: { paralelos: { select: { nombre: true } } },
            orderBy: { creadoEn: "desc" },
        });
        return rows.map((r) => new ActividadInfo({
            id: r.id,
            titulo: r.titulo,
            descripcion: r.descripcion,
            tipo: r.tipo,
            pesoPct: r.pesoPct ? Number(r.pesoPct) : null,
            fechaEntrega: r.fechaEntrega ? r.fechaEntrega.toISOString() : null,
            publicada: r.publicada,
            estado: r.estado,
            docenteId: r.docenteId,
            paraleloId: r.paraleloId,
            paraleloNombre: r.paralelos?.nombre || "",
            creadoEn: formatDateTime(r.creadoEn),
            actualizadoEn: formatDateTime(r.actualizadoEn),
        }));
    }
    static async getById(id, docenteId) {
        const row = await ActividadRepository.findById(id);
        if (!row)
            throw new Error("Actividad no encontrada");
        if (row.docenteId !== docenteId)
            throw new Error("No tienes acceso a esta actividad");
        return new ActividadInfo({
            id: row.id,
            titulo: row.titulo,
            descripcion: row.descripcion,
            tipo: row.tipo,
            pesoPct: row.pesoPct ? Number(row.pesoPct) : null,
            fechaEntrega: row.fechaEntrega ? row.fechaEntrega.toISOString() : null,
            publicada: row.publicada,
            estado: row.estado,
            docenteId: row.docenteId,
            paraleloId: row.paraleloId,
            paraleloNombre: "",
            creadoEn: formatDateTime(row.creadoEn),
            actualizadoEn: formatDateTime(row.actualizadoEn),
        });
    }
    static async create(data, docenteId, paraleloId) {
        const row = await ActividadRepository.create({
            titulo: data.titulo.toUpperCase(),
            descripcion: data.descripcion,
            tipo: data.tipo,
            pesoPct: data.pesoPct,
            fechaEntrega: data.fechaEntrega ? new Date(data.fechaEntrega) : null,
            docentes: { connect: { id: docenteId } },
            paralelos: { connect: { id: paraleloId } },
            actualizadoEn: new Date(),
        });
        return new ActividadInfo({
            id: row.id,
            titulo: row.titulo,
            descripcion: row.descripcion,
            tipo: row.tipo,
            pesoPct: row.pesoPct ? Number(row.pesoPct) : null,
            fechaEntrega: row.fechaEntrega ? row.fechaEntrega.toISOString() : null,
            publicada: row.publicada,
            estado: row.estado,
            docenteId: row.docenteId,
            paraleloId: row.paraleloId,
            paraleloNombre: "",
            creadoEn: formatDateTime(row.creadoEn),
            actualizadoEn: formatDateTime(row.actualizadoEn),
        });
    }
    static async update(id, data, docenteId) {
        const existing = await ActividadRepository.findById(id);
        if (!existing)
            throw new Error("Actividad no encontrada");
        if (existing.docenteId !== docenteId)
            throw new Error("No tienes acceso a esta actividad");
        const updateData = { actualizadoEn: new Date() };
        if (data.titulo !== undefined)
            updateData.titulo = data.titulo.toUpperCase();
        if (data.descripcion !== undefined)
            updateData.descripcion = data.descripcion;
        if (data.tipo !== undefined)
            updateData.tipo = data.tipo;
        if (data.pesoPct !== undefined)
            updateData.pesoPct = data.pesoPct;
        if (data.fechaEntrega !== undefined)
            updateData.fechaEntrega = data.fechaEntrega ? new Date(data.fechaEntrega) : null;
        if (data.publicada !== undefined)
            updateData.publicada = data.publicada;
        if (data.estado !== undefined)
            updateData.estado = data.estado;
        const row = await ActividadRepository.update(id, updateData);
        return new ActividadInfo({
            id: row.id,
            titulo: row.titulo,
            descripcion: row.descripcion,
            tipo: row.tipo,
            pesoPct: row.pesoPct ? Number(row.pesoPct) : null,
            fechaEntrega: row.fechaEntrega ? row.fechaEntrega.toISOString() : null,
            publicada: row.publicada,
            estado: row.estado,
            docenteId: row.docenteId,
            paraleloId: row.paraleloId,
            paraleloNombre: "",
            creadoEn: formatDateTime(row.creadoEn),
            actualizadoEn: formatDateTime(row.actualizadoEn),
        });
    }
    static async delete(id, docenteId) {
        const existing = await ActividadRepository.findById(id);
        if (!existing)
            throw new Error("Actividad no encontrada");
        if (existing.docenteId !== docenteId)
            throw new Error("No tienes acceso a esta actividad");
        await ActividadRepository.update(id, { estado: false, actualizadoEn: new Date() });
        return { deleted: true };
    }
}
