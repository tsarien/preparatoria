export type Entorno = {
  PORT: number;
  HASURA_GRAPHQL_URL: string;
  HASURA_GRAPHQL_ADMIN_SECRET: string;
  CORS_ORIGENES: string[];
  JWT_SECRETO: string;
};

const CORS_POR_DEFECTO = "http://localhost:5173,http://localhost:4173";

export function validarEntorno(crudo: Record<string, unknown>): Entorno {
  const errores: string[] = [];

  const texto = (clave: string): string => {
    const valor = crudo[clave];
    if (typeof valor !== "string" || valor.trim() === "") {
      errores.push(`Falta ${clave}.`);
      return "";
    }
    return valor.trim();
  };

  const url = texto("HASURA_GRAPHQL_URL");
  if (url && !/^https?:\/\/\S+$/.test(url)) {
    errores.push("HASURA_GRAPHQL_URL debe empezar con http:// o https://.");
  }

  const secreto = texto("HASURA_GRAPHQL_ADMIN_SECRET");

  const jwtSecreto = texto("JWT_SECRETO");
  if (jwtSecreto && jwtSecreto.length < 32) {
    errores.push("JWT_SECRETO debe tener al menos 32 caracteres.");
  }
  if (jwtSecreto && jwtSecreto === secreto) {
    errores.push("JWT_SECRETO debe ser distinto de HASURA_GRAPHQL_ADMIN_SECRET.");
  }

  const puerto = Number(crudo.PORT ?? 3000);
  if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) {
    errores.push("PORT debe ser un número entero entre 1 y 65535.");
  }

  const origenes = String(crudo.CORS_ORIGENES ?? CORS_POR_DEFECTO)
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  for (const origen of origenes) {
    if (!/^https?:\/\/[^/\s]+$/.test(origen)) {
      errores.push(`CORS_ORIGENES: "${origen}" debe ser como http://dominio:puerto, sin ruta ni / final.`);
    }
  }

  if (errores.length > 0) {
    throw new Error(`Configuración inválida en .env:\n- ${errores.join("\n- ")}`);
  }

  return {
    PORT: puerto,
    HASURA_GRAPHQL_URL: url,
    HASURA_GRAPHQL_ADMIN_SECRET: secreto,
    CORS_ORIGENES: origenes,
    JWT_SECRETO: jwtSecreto,
  };
}
