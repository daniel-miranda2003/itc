import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import {
  AppError,
  clasificarError,
  esTextoDeInfraestructura,
  respondError,
} from "@/utils/app-error";

const MENSAJE_PRISMA_REPORTADO =
  "Invalid `client.horarios_curso.create()` invocation in /app/src/modules/cursos/curso.repository.ts:88:34\n\nUnique constraint failed on the fields: (`paraleloId`, `diaSemana`, `horaInicio`, `horaFin`)";

const resMock = () => {
  const json = jest.fn();
  const status = jest.fn(() => res);
  const res: any = { status, json };
  return res;
};

describe("app-error", () => {
  describe("esTextoDeInfraestructura", () => {
    it("reconoce el error de Prisma que llegó a la interfaz", () => {
      expect(esTextoDeInfraestructura(MENSAJE_PRISMA_REPORTADO)).toBe(true);
    });

    it("no toma mensajes de negocio como técnicos", () => {
      expect(
        esTextoDeInfraestructura(
          "El aula seleccionada ya está ocupada el día LUNES en ese horario.",
        ),
      ).toBe(false);
    });
  });

  describe("clasificarError", () => {
    it("convierte la violación de único en un conflicto legible", () => {
      const error = new Prisma.PrismaClientKnownRequestError(
        MENSAJE_PRISMA_REPORTADO,
        { code: "P2002", clientVersion: "7.0.0" },
      );

      const resultado = clasificarError(error);

      expect(resultado.status).toBe(409);
      expect(resultado.message).not.toMatch(/prisma|unique|constraint|table/i);
    });

    it("sanitiza cualquier otro código de Prisma", () => {
      const error = new Prisma.PrismaClientKnownRequestError(
        "Unknown argument `aulaId` on model `horarios_curso`",
        { code: "P2011", clientVersion: "7.0.0" },
      );

      expect(clasificarError(error).status).toBe(500);
    });

    it("traduce un error de validación de esquema", () => {
      const error = new ZodError([
        {
          code: "invalid_string",
          message: "Aula inválida",
          path: ["paralelos", 0, "horarios", 0, "aulaId"],
          validation: "uuid",
        },
      ] as any);

      const resultado = clasificarError(error);

      expect(resultado.status).toBe(400);
      expect(resultado.errors?.[0].path).toBe("paralelos.0.horarios.0.aulaId");
      expect(resultado.errors?.[0].message).toBe("Aula inválida");
    });

    it("conserva el estado y el texto de un AppError", () => {
      const resultado = clasificarError(
        new AppError("Curso no encontrado", 404),
      );

      expect(resultado).toEqual({
        status: 404,
        message: "Curso no encontrado",
      });
    });

    it("oculta el texto de una excepción de librería", () => {
      const resultado = clasificarError(
        new TypeError(MENSAJE_PRISMA_REPORTADO),
      );

      expect(resultado.status).toBe(500);
      expect(resultado.message).not.toMatch(/prisma|constraint/i);
    });

    it("deduce el estado del texto de un error de dominio", () => {
      expect(clasificarError(new Error("Docente no encontrado")).status).toBe(
        404,
      );
      expect(clasificarError(new Error("Usted no tiene acceso")).status).toBe(
        403,
      );
      expect(
        clasificarError(new Error("El horario se solapa con otro bloque"))
          .status,
      ).toBe(409);
      expect(clasificarError(new Error("Nombre inválido")).status).toBe(400);
    });

    it("preserva el detalle humano de un error de dominio", () => {
      const error = Object.assign(new Error("La aula ya está ocupada"), {
        status: 409,
        detalle: {
          cursoConflicto: "CONTABILIDAD",
          horaInicioConflicto: "09:00",
        },
      });

      expect(clasificarError(error).detalle).toEqual({
        cursoConflicto: "CONTABILIDAD",
        horaInicioConflicto: "09:00",
      });
    });
  });

  describe("respondError", () => {
    it("responde sin exponer la traza ni la estructura interna", () => {
      const res = resMock();

      respondError(
        res,
        new Prisma.PrismaClientKnownRequestError(MENSAJE_PRISMA_REPORTADO, {
          code: "P2002",
          clientVersion: "7.0.0",
        }),
      );

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message:
          "Ya existe un registro con esa información. Revise los datos repetidos.",
      });
    });
  });
});
