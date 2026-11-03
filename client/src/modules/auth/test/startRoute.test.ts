import { describe, it, expect } from "vitest";
import { getStartRoute } from "@/modules/auth/utils/startRoute";

describe("getStartRoute", () => {
  it("envía al dashboard al administrador", () => {
    expect(getStartRoute([], "ADMINISTRADOR")).toBe("/inicio");
  });

  it("usa el dashboard cuando el rol tiene dashboard:listar", () => {
    expect(getStartRoute(["dashboard:listar"], "GERENTE")).toBe("/inicio");
  });

  it("evita el dashboard cuando el rol no lo tiene (SECRETARIA)", () => {
    expect(
      getStartRoute(["estudiantes:listar", "docentes:listar"], "SECRETARIA"),
    ).toBe("/docentes");
  });

  it("elige la primera ruta permitida en orden", () => {
    expect(
      getStartRoute(["matriculas:listar", "estudiantes:listar"], "SECRETARIA"),
    ).toBe("/estudiantes");
  });

  it("cae en /perfil si no hay permisos de módulos conocidos", () => {
    expect(getStartRoute([], "SIN_ROL")).toBe("/perfil");
    expect(getStartRoute(undefined, "SIN_ROL")).toBe("/perfil");
    expect(getStartRoute(["usuarios:crear"], "SIN_ROL")).toBe("/perfil");
  });
});
