export function validarCiBoliviano(ci: string): {
  valido: boolean;
  error?: string;
} {
  const cleaned = ci.replace(/[.\-\s]/g, "");

  if (!/^\d+$/.test(cleaned)) {
    return { valido: false, error: "CI debe contener solo números" };
  }

  if (cleaned.length < 4 || cleaned.length > 15) {
    return { valido: false, error: "CI debe tener entre 4 y 15 dígitos" };
  }

  return { valido: true };
}
