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

    if (user?.roles?.estado === false || user?.rol?.estado === false) {
      return forbidden(res, "El rol asignado está inactivo");
    }

    if (rolUsuario === "ADMINISTRADOR") {
      return next();
    }

    if (rolUsuario === "DOCENTE") {
      const permisosDocente = [
        "cursos:listar",
        "cursos:ver",
        "periodos_academicos:listar",
        "periodos_academicos:ver",
        "modalidades:listar",
        "modalidades:ver",
        "programas:listar",
        "programas:ver",
        "aulas:listar",
        "aulas:ver",
        "feriados_academicos:listar",
        "feriados_academicos:ver",
      ];
      if (permisosRequeridos.some((p) => permisosDocente.includes(p))) {
        return next();
      }
    }

    const permisosUsuario: string[] = (
      user.roles?.permisos ||
      user.rol?.permisos ||
      []
    )
      .filter((p: any) => p?.estado !== false)
      .map((p: any) => (typeof p === "string" ? p : p.nombre));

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
export const adminGerenteOSecretaria = requireRol("ADMINISTRADOR", "GERENTE", "SECRETARIA");
