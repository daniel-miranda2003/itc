<script setup lang="ts">
defineProps<{ estado: string }>();

const colores: Record<string, string> = {
  Activo: "text-[var(--color-status-active-fg)]",
  Inactivo: "text-[var(--color-status-inactive-fg)]",
  Aprobado: "text-[var(--color-status-active-fg)]",
  Reprobado: "text-[var(--color-danger-soft-fg)]",
  Aprueba: "text-[var(--color-status-active-fg)]",
  Reprueba: "text-[var(--color-status-inactive-fg)]",
};

const bgColors: Record<string, string> = {
  Activo: "bg-[var(--color-status-active-bg)]",
  Inactivo: "bg-[var(--color-status-inactive-bg)]",
  Aprobado: "bg-[var(--color-status-active-bg)]",
  Reprobado: "bg-[var(--color-danger-soft-bg)]",
  Aprueba: "bg-[var(--color-status-active-bg)]",
  Reprueba: "bg-[var(--color-status-inactive-bg)]",
};
</script>

<template>
  <span
    :class="[
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider',
      bgColors[estado] ?? 'bg-[var(--color-status-neutral-bg)]',
      colores[estado] ?? 'text-[var(--color-status-neutral-fg)]',
    ]"
    >{{ estado }}</span
  >
</template>
