export function tiempoRelativo(
  fecha: string | Date | null | undefined,
): string {
  if (!fecha) return "—";
  const ahora = Date.now();
  const f = new Date(fecha).getTime();
  const diff = ahora - f;

  if (diff < 0) return "ahora";
  const segundos = Math.floor(diff / 1000);
  const minutos = Math.floor(segundos / 60);
  const horas = Math.floor(minutos / 60);
  const dias = Math.floor(horas / 24);

  if (segundos < 60) return "ahora";
  if (minutos < 60) return `hace ${minutos} min`;
  if (horas < 24) return `hace ${horas}h`;
  if (dias < 30) return `hace ${dias} días`;
  const meses = Math.floor(dias / 30);
  return `hace ${meses} meses`;
}

export function duracionFormateada(
  inicio: string | Date,
  fin?: string | Date | null,
): string {
  const d1 = new Date(inicio).getTime();
  const d2 = fin ? new Date(fin).getTime() : Date.now();
  const diff = d2 - d1;
  if (diff < 0) return "0m";
  const horas = Math.floor(diff / 3600000);
  const minutos = Math.floor((diff % 3600000) / 60000);
  if (horas > 0) return `${horas}h ${minutos}m`;
  return `${minutos}m`;
}
