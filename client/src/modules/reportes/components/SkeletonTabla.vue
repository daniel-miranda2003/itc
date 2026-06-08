<script setup lang="ts">
defineProps<{ filas?: number; columnas?: number }>();
</script>

<template>
  <div class="overflow-x-auto rounded-xl border border-slate-700/50">
    <table class="w-full">
      <thead>
        <tr class="border-b border-slate-700/50" style="background:#0F1623">
          <th
            v-for="i in (columnas ?? 7)"
            :key="i"
            class="px-4 py-3"
          >
            <div class="h-3 bg-slate-700/60 rounded animate-pulse" :style="`width: ${60 + (i * 13) % 40}%`" />
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="r in (filas ?? 8)"
          :key="r"
          class="border-b border-slate-800/40"
          :class="r % 2 === 0 ? 'bg-slate-800/20' : ''"
        >
          <td v-for="c in (columnas ?? 7)" :key="c" class="px-4 py-3">
            <div
              class="h-3 bg-slate-700/40 rounded animate-pulse"
              :style="`width: ${50 + (r * c * 7) % 50}%; animation-delay: ${(r + c) * 0.05}s`"
            />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
