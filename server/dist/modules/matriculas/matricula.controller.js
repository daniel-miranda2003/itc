import path from "path";
import { MatriculaService } from "../../modules/matriculas/matricula.service";
import { createMatriculaDto, updateMatriculaDto, } from "../../modules/matriculas/matricula.dto";
import { uploadEstudianteImage } from "../../utils/upload";
export class MatriculaController {
    static handleImageUpload = (req, res, next) => {
        uploadEstudianteImage(req, res, (err) => {
            if (err) {
                return res.status(400).json({
                    success: false,
                    message: err instanceof Error ? err.message : "Error al subir imagen",
                });
            }
            next();
        });
    };
    static async list(req, res) {
        try {
            const { page = "1", limit = "10", search, sortField, sortOrder, estado, periodoId, programaId, } = req.query;
            const getString = (val) => (Array.isArray(val) ? val[0] : val);
            const result = await MatriculaService.list({
                page: parseInt(getString(page) || "1"),
                limit: parseInt(getString(limit) || "10"),
                search: getString(search),
                sortField: getString(sortField),
                sortOrder: sortOrder ? parseInt(getString(sortOrder)) : undefined,
                estado: getString(estado),
                periodoId: getString(periodoId),
                programaId: getString(programaId),
            });
            res.json({ success: true, data: result });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al obtener matrículas";
            res.status(500).json({ success: false, message: msg });
        }
    }
    static async getById(req, res) {
        try {
            const { id } = req.params;
            const matricula = await MatriculaService.getById(id);
            res.json({ success: true, data: matricula });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Matrícula no encontrada";
            res.status(404).json({ success: false, message: msg });
        }
    }
    static async getHorario(req, res) {
        try {
            const { id } = req.params;
            const horario = await MatriculaService.getHorario(id);
            res.json({ success: true, data: horario });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al obtener horario";
            res.status(404).json({ success: false, message: msg });
        }
    }
    static async create(req, res) {
        try {
            const body = req.body;
            if (body.contactos && typeof body.contactos === "string") {
                body.contactos = JSON.parse(body.contactos);
            }
            const fechaNac = body.fechaNacimiento
                ? new Date(body.fechaNacimiento)
                : undefined;
            body.estudiante = {
                apellido: String(body.apellido || "").trim(),
                segundoApellido: String(body.segundoApellido || "").trim(),
                nombre: String(body.nombre || "").trim(),
                ci: String(body.ci || "").trim(),
                correo: String(body.correo || "").trim(),
                telefono: String(body.telefono || "").trim(),
                genero: String(body.genero || "").trim(),
                fechaNacimiento: fechaNac,
                lugarNacimiento: body.lugarNacimiento
                    ? String(body.lugarNacimiento).trim()
                    : undefined,
            };
            if (req.file) {
                const file = req.file;
                const relativePath = file.path
                    .replace(process.cwd() + path.sep, "")
                    .replace(/\\/g, "/");
                body.estudiante.imagen = relativePath;
            }
            const data = createMatriculaDto.parse(body);
            const result = await MatriculaService.createEnrollment(data, req.user?.id);
            const response = {
                success: true,
                data: result.estudiante,
                message: "Matrícula registrada exitosamente",
            };
            if (result.password) {
                response.credentials = {
                    usuario: result.appUsuario,
                    password: result.password,
                };
            }
            res.status(201).json(response);
        }
        catch (error) {
            if (error instanceof Error && error.name === "ZodError") {
                return res.status(400).json({
                    success: false,
                    message: "Error de validación",
                    errors: error.errors,
                });
            }
            const msg = error instanceof Error ? error.message : "Error al registrar matrícula";
            res.status(500).json({ success: false, message: msg });
        }
    }
    static async update(req, res) {
        try {
            const { id } = req.params;
            const data = updateMatriculaDto.parse(req.body);
            const matricula = await MatriculaService.update(id, data, req.user?.id);
            res.json({
                success: true,
                data: matricula,
                message: "Matrícula actualizada exitosamente",
            });
        }
        catch (error) {
            if (error instanceof Error && error.name === "ZodError") {
                return res.status(400).json({
                    success: false,
                    message: "Error de validación",
                    errors: error.errors,
                });
            }
            const msg = error instanceof Error
                ? error.message
                : "Error al actualizar matrícula";
            res
                .status(msg.includes("no encontrada") ? 404 : 500)
                .json({ success: false, message: msg });
        }
    }
    static async delete(req, res) {
        try {
            const { id } = req.params;
            await MatriculaService.delete(id);
            res.json({ success: true, message: "Matrícula eliminada exitosamente" });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al eliminar matrícula";
            res.status(500).json({ success: false, message: msg });
        }
    }
    static async bulkDisable(req, res) {
        try {
            const { ids } = req.body;
            if (!Array.isArray(ids) || ids.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Debe seleccionar al menos una matrícula",
                });
            }
            const result = await MatriculaService.bulkDisable(ids);
            res.json({
                success: true,
                data: result,
                message: "Matrículas deshabilitadas exitosamente",
            });
        }
        catch (error) {
            const msg = error instanceof Error
                ? error.message
                : "Error al deshabilitar matrículas";
            res.status(500).json({ success: false, message: msg });
        }
    }
}
