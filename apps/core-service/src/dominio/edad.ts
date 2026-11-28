export const MAYORIA_DE_EDAD = 18;

export function edadEn(fechaNacimiento: string, hoy: Date): number {
  const [anio, mes, dia] = fechaNacimiento.split("-").map(Number);
  let edad = hoy.getFullYear() - anio;
  const aunNoCumple = hoy.getMonth() + 1 < mes || (hoy.getMonth() + 1 === mes && hoy.getDate() < dia);
  if (aunNoCumple) edad -= 1;
  return edad;
}
