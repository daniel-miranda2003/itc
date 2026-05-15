import { ref, computed, watch, type Ref } from "vue";
import {
  detectarSolapamientosInternos,
  type ConflictoHorario,
  type BloqueHorario,
} from "@/shared/utils/horarios";

export function useValidacionHorarios(cursoForm: Ref<any>) {
  const conflictos = ref<ConflictoHorario[]>([]);
  const validar = () => {
    const bloques: BloqueHorario[] = [];
    cursoForm.value.paralelos?.forEach((p: any) => {
      if (p.horarios && Array.isArray(p.horarios)) {
        p.horarios.forEach((h: any, index: number) => {
          bloques.push({
            ...h,
            id: h.id || `temp-${p.codigo}-${index}`,
            docenteId: p.docenteId,
            paraleloNombre: p.nombre || p.codigo || "Paralelo",
          });
        });
      }
    });

    conflictos.value = detectarSolapamientosInternos(bloques);
  };

  watch(
    () => cursoForm.value.paralelos,
    () => {
      validar();
    },
    { deep: true },
  );

  const tieneConflictos = computed(() => conflictos.value.length > 0);

  const getConflictosBloque = (bloque: any, paralelo: any) => {
    return conflictos.value.filter((c) => {
      const b1Matches =
        c.bloque1.aulaId === bloque.aulaId &&
        c.bloque1.diaSemana === bloque.diaSemana &&
        c.bloque1.horaInicio === bloque.horaInicio &&
        c.bloque1.paraleloNombre === (paralelo.nombre || paralelo.codigo);

      const b2Matches =
        c.bloque2.aulaId === bloque.aulaId &&
        c.bloque2.diaSemana === bloque.diaSemana &&
        c.bloque2.horaInicio === bloque.horaInicio &&
        c.bloque2.paraleloNombre === (paralelo.nombre || paralelo.codigo);

      return b1Matches || b2Matches;
    });
  };

  return {
    conflictos,
    tieneConflictos,
    validar,
    getConflictosBloque,
  };
}
