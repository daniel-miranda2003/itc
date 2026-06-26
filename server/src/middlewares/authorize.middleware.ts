import { Request, Response, NextFunction } from "express";
import { forbidden } from "@/utils/response";

function getRolNombre(user: any): string {
  return user?.roles?.nombre || user?.rol?.nombre || "";
}

export const requireRol = (...rolesPermitidos: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as any;
    if (!user) return forbidden(res, "No autenticado");
    const rolUsuario = getRolNombre(user);
    if (rolesPermitidos.length > 0 && !rolesPermitidos.includes(rolUsuario)) {
      return forbidden(res, "Acceso denegado: permisos insuficientes");
    }
    next();
  };
};

export const requirePermiso = (...permisosRequeridos: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as any;
    if (!user) return forbidden(res, "No autenticado");

    const rolUsuario = getRolNombre(user);

    if (rolUsuario === "ADMINISTRADOR") {
      return next();
    }

    if (rolUsuario === "DOCENTE") {
      const permisosDocente = ["PLAN_ACADEMICO_LEER"];
      if (permisosRequeridos.every((p) => permisosDocente.includes(p))) {
        return next();
      }
    }

    const permisosUsuario: string[] = (user.roles?.permisos || []).map(
      (p: any) => p.nombre
    );

    const tienePermiso = permisosRequeridos.some((p) =>
      permisosUsuario.includes(p)
    );

    if (!tienePermiso) {
      return forbidden(res, "Acceso denegado: permisos insuficientes");
    }
    next();
  };
};

export const soloAdmin = requireRol("ADMINISTRADOR");
export const adminOGerente = requireRol("ADMINISTRADOR", "GERENTE");
export const adminGerenteOSecretaria = requireRol("ADMINISTRADOR", "GERENTE", "SECRETARÍA");
