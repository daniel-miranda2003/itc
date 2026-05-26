export const ok = (res, data, message = "OK") => res.status(200).json({ success: true, message, data });
export const created = (res, data, message = "Creado correctamente") => res.status(201).json({ success: true, message, data });
export const badRequest = (res, message = "Datos inválidos", errors) => res.status(400).json({ success: false, message, errors });
export const notFound = (res, message = "No encontrado") => res.status(404).json({ success: false, message });
export const unauthorized = (res, message = "No autorizado") => res.status(401).json({ success: false, message });
export const forbidden = (res, message = "Acceso denegado") => res.status(403).json({ success: false, message });
export const serverError = (res, error) => {
    return res
        .status(500)
        .json({ success: false, message: "Error interno del servidor" });
};
