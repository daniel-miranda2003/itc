import multer from "multer";
import path from "path";
import fs from "fs";
const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        const dir = path.join(process.cwd(), "storage", "estudiantes", String(year), month, day);
        fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const { fechaNacimiento, nombre, apellido } = req.body;
        const fecha = fechaNacimiento
            ? new Date(fechaNacimiento).toISOString().split("T")[0]
            : new Date().toISOString().split("T")[0];
        const nombres = (nombre || "estudiante")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-zA-Z0-9]/g, "_")
            .toLowerCase();
        const apellidos = (apellido || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-zA-Z0-9]/g, "_")
            .toLowerCase();
        const ext = path.extname(file.originalname);
        const filename = `${fecha}_${nombres}_${apellidos}${ext}`;
        cb(null, filename);
    },
});
const fileFilter = (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (allowed.includes(file.mimetype)) {
        cb(null, true);
    }
    else {
        cb(new Error("Solo se permiten imágenes JPG, PNG o WebP"));
    }
};
const profileStorage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        const dir = path.join(process.cwd(), "storage", "perfil");
        fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (_req, file, cb) => {
        const now = new Date();
        const ts = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}_${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
        const ext = path.extname(file.originalname);
        const name = file.originalname
            .replace(ext, "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-zA-Z0-9]/g, "_")
            .toLowerCase();
        cb(null, `profile_${ts}_${name}${ext}`);
    },
});
export const uploadEstudianteImage = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 },
}).single("imagen");
export const uploadProfileImage = multer({
    storage: profileStorage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 },
}).single("imagen");
