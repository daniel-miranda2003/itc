<script setup lang="ts">
defineProps<{ estado: string }>();

const colores: Record<string, string> = {
  Activo: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
  Inactivo: "bg-red-500/15 text-red-400 border border-red-500/30",
  Aprobado: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
  Reprobado: "bg-red-500/15 text-red-400 border border-red-500/30",
  Aprueba: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
  Reprueba: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
};
</script>

<template>
  <span
    :class="[
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider',
      colores[estado] ?? 'bg-slate-500/15 text-slate-400 border border-slate-500/30',
    ]"
  >{{ estado }}</span>
</template>
