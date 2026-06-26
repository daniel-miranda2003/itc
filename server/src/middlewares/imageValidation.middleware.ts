import { Request, Response, NextFunction } from "express";
import fs from "fs";
import { fileTypeFromFile } from "file-type";

const ALLOWED_MIMES = ["image/jpeg", "image/png", "image/webp"];

export const validateImageContent = async (req: Request, res: Response, next: NextFunction) => {
  const file = (req as any).file;
  if (!file) return next();

  try {
    const fileType = await fileTypeFromFile(file.path);
    if (!fileType || !ALLOWED_MIMES.includes(fileType.mime)) {
      fs.unlinkSync(file.path);
      return res.status(400).json({ success: false, message: "Tipo de archivo no permitido" });
    }
    next();
  } catch {
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
    return res.status(400).json({ success: false, message: "Error al validar archivo" });
  }
};
