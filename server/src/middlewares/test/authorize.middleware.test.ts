import { Request, Response, NextFunction } from "express";
import {
  requireRol,
  requirePermiso,
  soloAdmin,
  adminOGerente,
} from "@/middlewares/authorize.middleware";

jest.mock("@/utils/response", () => ({
  forbidden: jest.fn((res, message) => {
    res.status(403).json({ success: false, message });
  }),
}));

describe("Authorization Middleware", () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;

  beforeEach(() => {
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
  });

  describe("requireRol", () => {
    it("should allow access when user has required role", () => {
      req.user = { roles: { nombre: "ADMINISTRADOR" } } as any;

      requireRol("ADMINISTRADOR")(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it("should deny access when user does not have required role", () => {
      req.user = { roles: { nombre: "GERENTE" } } as any;

      requireRol("ADMINISTRADOR")(req as Request, res as Response, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
    });

    it("should deny access when user is not authenticated", () => {
      req.user = undefined;

      requireRol("ADMINISTRADOR")(req as Request, res as Response, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
    });

    it("should support multiple allowed roles", () => {
      req.user = { roles: { nombre: "GERENTE" } } as any;

      adminOGerente(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });
  });

  describe("requirePermiso", () => {
    it("should allow ADMINISTRADOR role without checking specific permisos", () => {
      req.user = { roles: { nombre: "ADMINISTRADOR", permisos: [] } } as any;

      requirePermiso("USUARIOS_LEER")(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it("should allow access when user has the required permiso", () => {
      req.user = {
        roles: {
          nombre: "GERENTE",
          permisos: [{ nombre: "USUARIOS_LEER" }],
        },
      } as any;

      requirePermiso("USUARIOS_LEER")(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it("should deny access when user lacks required permiso", () => {
      req.user = {
        roles: {
          nombre: "GERENTE",
          permisos: [{ nombre: "ROLES_LEER" }],
        },
      } as any;

      requirePermiso("USUARIOS_LEER")(req as Request, res as Response, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
    });

    it("should deny access when user is not authenticated", () => {
      req.user = undefined;

      requirePermiso("USUARIOS_LEER")(req as Request, res as Response, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
    });

    it("should allow access when user has any of multiple permisos", () => {
      req.user = {
        roles: {
          nombre: "GERENTE",
          permisos: [{ nombre: "ROLES_LEER" }],
        },
      } as any;

      requirePermiso("USUARIOS_LEER", "ROLES_LEER")(
        req as Request,
        res as Response,
        next,
      );

      expect(next).toHaveBeenCalled();
    });

    it("should allow DOCENTE with any of multiple allowed permisos", () => {
      req.user = { roles: { nombre: "DOCENTE", permisos: [] } } as any;

      requirePermiso(
        "periodos_academicos:listar",
        "matriculas:listar",
        "cursos:listar",
      )(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it("should support the rol.nombre path for user objects with docente type", () => {
      req.user = { rol: { nombre: "DOCENTE" }, tipo: "docente" } as any;

      requireRol("DOCENTE")(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });
  });

  describe("soloAdmin", () => {
    it("should allow ADMINISTRADOR", () => {
      req.user = { roles: { nombre: "ADMINISTRADOR" } } as any;

      soloAdmin(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it("should deny non-ADMINISTRADOR", () => {
      req.user = { roles: { nombre: "GERENTE" } } as any;

      soloAdmin(req as Request, res as Response, next);

      expect(next).not.toHaveBeenCalled();
    });
  });
});
