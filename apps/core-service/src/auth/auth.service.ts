import { ConflictException, Injectable } from "@nestjs/common";
import { hash } from "@node-rs/argon2";
import { createHash, randomBytes } from "node:crypto";
import { datosInvalidos } from "../comun/errores-api.js";
import { edadEn, MAYORIA_DE_EDAD } from "../dominio/edad.js";
import { ErrorHasura } from "../hasura/errores.js";
import { HasuraService } from "../hasura/hasura.service.js";
import type { RegistroDto } from "./dto/registro.dto.js";

const MUTACION_REGISTRO = `
  mutation Registrar($usuario: usuarios_insert_input!) {
    insert_usuarios_one(object: $usuario) { id }
  }
`;

export type RespuestaRegistro =
  | { estadoAutorizacion: "PENDIENTE"; enlaceAutorizacion: string; mensaje: string }
  | { estadoAutorizacion: "NO_REQUERIDA"; mensaje: string };

export const hashDelToken = (token: string) => createHash("sha256").update(token).digest("hex");

@Injectable()
export class AuthService {
  constructor(private readonly hasura: HasuraService) {}

  async registrar(datos: RegistroDto): Promise<RespuestaRegistro> {
    const ahora = new Date();
    const edad = edadEn(datos.fechaNacimiento, ahora);
    if (edad < 0) {
      throw datosInvalidos([{ campo: "fechaNacimiento", mensaje: "La fecha de nacimiento no puede ser futura." }]);
    }
    const esMenor = edad < MAYORIA_DE_EDAD;
    if (esMenor && !datos.correoAcudiente) {
      throw datosInvalidos([{ campo: "correoAcudiente", mensaje: "Escribe el correo de tu acudiente para continuar." }]);
    }

    const token = esMenor ? randomBytes(32).toString("base64url") : null;
    const usuario = {
      nombre: datos.nombre,
      correo: datos.correo,
      contrasena_hash: await hash(datos.contrasena),
      fecha_nacimiento: datos.fechaNacimiento,
      consentimiento_en: ahora.toISOString(),
      personaje: { data: {} },
      ...(token && {
        autorizacion: { data: { correo_acudiente: datos.correoAcudiente, token_hash: hashDelToken(token) } },
      }),
    };

    try {
      await this.hasura.consultar(MUTACION_REGISTRO, { usuario });
    } catch (e) {
      if (e instanceof ErrorHasura && e.violaRestriccion("usuarios_correo_key")) {
        throw new ConflictException({
          codigo: "CORREO_EN_USO",
          mensaje: "Ya existe una cuenta con ese correo. Inicia sesión o usa otro correo.",
        });
      }
      throw e;
    }

    if (token) {
      return {
        estadoAutorizacion: "PENDIENTE",
        enlaceAutorizacion: `/autorizacion/${token}`,
        mensaje: "Tu acudiente debe abrir el enlace de autorización. Cuando lo apruebe podrás entrar.",
      };
    }
    return { estadoAutorizacion: "NO_REQUERIDA", mensaje: "Tu cuenta está lista. Ya puedes iniciar sesión." };
  }
}
