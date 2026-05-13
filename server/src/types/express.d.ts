import "express";

declare module "express-serve-static-core" {
  interface Request {
    user?: {
      id: string;
      correo?: string;
      nombreUsuario?: string;
      rol?: string;
      roles?: {
        id: string;
        nombre: string;
        estado: boolean;
      };
    };
  }
}
