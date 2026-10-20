export function edadEn(fechaNacimiento: string, hoy: Date): number {
  const [a, m, d] = fechaNacimiento.split("-").map(Number);
  let edad = hoy.getFullYear() - a;
  const aunNoCumple =
    hoy.getMonth() + 1 < m || (hoy.getMonth() + 1 === m && hoy.getDate() < d);
  if (aunNoCumple) edad -= 1;
  return edad;
}
