import { docentes } from "@prisma/client";

export type Docente = docentes;

export interface DocenteWithOptionalPassword extends Partial<Docente> {
  contrasena?: string;
}

export interface DocenteResponse extends Omit<Docente, "contrasena"> {}
