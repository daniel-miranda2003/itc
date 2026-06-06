import { DocenteService } from "../../modules/docentes/docente.service";
import { createDocenteDto, updateDocenteDto, bulkDisableDto, } from "../../modules/docentes/docente.dto";
export class DocenteController {
    static async getAll(req, res) {
        try {
            const { search, sortField, sortOrder, estado } = req.query;
            const result = await DocenteService.getAll({
                search: search,
                sortField: sortField,
                sortOrder: sortOrder ? parseInt(sortOrder) : undefined,
                estado: estado,
            });
            res.json({ success: true, data: result });
        }
        catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
    static async list(req, res) {
        try {
            const { page = "1", limit = "10", search, sortField, sortOrder, estado, } = req.query;
            const result = await DocenteService.list({
                page: parseInt(page),
                limit: parseInt(limit),
                search: search,
                sortField: sortField,
                sortOrder: sortOrder ? parseInt(sortOrder) : undefined,
                estado: estado,
            });
            res.json({
                success: true,
                data: {
                    docentes: result.docentes,
                    total: result.total,
                    page: result.page,
                    limit: result.limit,
                    totalPages: result.totalPages,
                },
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || "Error al obtener docentes",
            });
        }
    }
    static async getById(req, res) {
        try {
            const { id } = req.params;
            const docente = await DocenteService.getById(id);
            res.json({
                success: true,
                data: docente,
            });
        }
        catch (error) {
            res.status(404).json({
                success: false,
                message: error.message || "Docente no encontrado",
            });
        }
    }
    static async create(req, res) {
        try {
            const createDocenteData = createDocenteDto.parse(req.body);
            const result = await DocenteService.create(createDocenteData, req.user?.id);
            res.status(201).json({
                success: true,
                data: result.docente,
                message: "Docente creado exitosamente",
            });
        }
        catch (error) {
            console.error("Docente Create Controller Error:", error);
            if (error.name === "ZodError") {
                return res.status(400).json({
                    success: false,
                    message: "Error de validación en el formulario",
                    errors: error.errors,
                });
            }
            res.status(500).json({
                success: false,
                message: error.message || "Error al crear docente",
            });
        }
    }
    static async update(req, res) {
        try {
            const { id } = req.params;
            const updateDocenteData = updateDocenteDto.parse(req.body);
            const docente = await DocenteService.update(id, updateDocenteData, req.user?.id);
            res.json({
                success: true,
                data: docente,
                message: "Docente actualizado exitosamente",
            });
        }
        catch (error) {
            console.error("Docente Update Controller Error:", error);
            if (error.name === "ZodError") {
                return res.status(400).json({
                    success: false,
                    message: "Error de validación en los datos",
                    errors: error.errors,
                });
            }
            res.status(error.message.includes("encontrado") ? 404 : 500).json({
                success: false,
                message: error.message || "Error al actualizar docente",
            });
        }
    }
    static async delete(req, res) {
        try {
            const { id } = req.params;
            const result = await DocenteService.delete(id);
            res.json({
                success: true,
                data: result,
                message: "Docente eliminado exitosamente",
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || "Error al eliminar docente",
            });
        }
    }
    static async bulkDisable(req, res) {
        try {
            const bulkDisableData = bulkDisableDto.parse(req.body);
            const result = await DocenteService.bulkDisable(bulkDisableData.ids);
            res.json({
                success: true,
                data: result,
                message: "Docentes deshabilitados exitosamente",
            });
        }
        catch (error) {
            if (error.errors) {
                res.status(400).json({
                    success: false,
                    message: "Error de validación",
                    errors: error.errors,
                });
            }
            else {
                res.status(500).json({
                    success: false,
                    message: error.message || "Error al deshabilitar docentes",
                });
            }
        }
    }
}
