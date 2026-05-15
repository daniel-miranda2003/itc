import {
  cursos,
  paralelos,
  horarios_curso,
  politicas_calificacion,
} from "@prisma/client";

export type Curso = cursos;
export type Paralelo = paralelos;
export type Horario = horarios_curso;
export type PoliticaCalificacion = politicas_calificacion;

export interface CursoCompleto extends Curso {
  modalidad?: { id: string; nombre: string };
  programa?: { id: string; nombre: string };
  periodo?: { id: string; nombre: string };
  paralelos?: (Paralelo & {
    docente?: { id: string; nombre: string; apellido: string };
    horarios?: (Horario & {
      aula?: { id: string; codigo: string; nombre: string };
    })[];
  })[];
  politicaCalificacion?: PoliticaCalificacion;
}
