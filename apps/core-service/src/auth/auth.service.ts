import { ConflictException, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { hash, verify } from "@node-rs/argon2";
import { datosInvalidos } from "../comun/errores-api.js";
import { primerNombre } from "../comun/nombres.js";
import { hashDelToken, nuevoToken } from "../comun/tokens.js";
import { edadEn, MAYORIA_DE_EDAD } from "../dominio/edad.js";
import { ErrorHasura } from "../hasura/errores.js";
import { HasuraService } from "../hasura/hasura.service.js";
import type { LoginDto } from "./dto/login.dto.js";
import type { RegistroDto } from "./dto/registro.dto.js";
import { DURACION_SESION_SEGUNDOS, type ContenidoToken } from "./sesion.js";

const MUTACION_REGISTRO = `
  mutation Registrar($usuario: usuarios_insert_input!) {
    insert_usuarios_one(object: $usuario) { id }
  }
`;

const CONSULTA_LOGIN = `
  query Login($correo: String!) {
    usuarios(where: { correo: { _eq: $correo } }, limit: 1) {
      id
      nombre
      contrasena_hash
      activo
      autorizacion { estado }
    }
  }
`;

type FilaLogin = {
  id: number;
  nombre: string;
  contrasena_hash: string;
  activo: boolean;
  autorizacion: { estado: "PENDIENTE" | "APROBADA" | "RECHAZADA" } | null;
};

export type RespuestaRegistro =
  | { estadoAutorizacion: "PENDIENTE"; enlaceAutorizacion: string; mensaje: string }
  | { estadoAutorizacion: "NO_REQUERIDA"; mensaje: string };

const credencialesIncorrectas = () =>
  new UnauthorizedException({
    codigo: "CREDENCIALES_INCORRECTAS",
    mensaje: "Correo o contraseña incorrectos. Revisa los datos e inténtalo de nuevo.",
  });

@Injectable()
export class AuthService {
  private hashDeRelleno?: Promise<string>;

  constructor(
    private readonly hasura: HasuraService,
    private readonly jwt: JwtService,
  ) {}

  async iniciarSesion(datos: LoginDto) {
    const r = await this.hasura.consultar<{ usuarios: FilaLogin[] }>(CONSULTA_LOGIN, { correo: datos.correo });
    const usuario = r.usuarios[0];

    if (!usuario) {
      await verify(await this.relleno(), datos.contrasena);
      throw credencialesIncorrectas();
    }
    const contrasenaCorrecta = await verify(usuario.contrasena_hash, datos.contrasena).catch(() => false);
    if (!contrasenaCorrecta || !usuario.activo) throw credencialesIncorrectas();

    if (usuario.autorizacion && usuario.autorizacion.estado !== "APROBADA") {
      throw new ForbiddenException({
        codigo: "AUTORIZACION_NO_APROBADA",
        mensaje: "Tu acudiente aún debe autorizarte. Cuando lo haga podrás entrar.",
      });
    }

    const contenido: ContenidoToken = { sub: usuario.id, rol: "ESTUDIANTE" };
    return {
      accessToken: await this.jwt.signAsync(contenido),
      expiraEn: new Date(Date.now() + DURACION_SESION_SEGUNDOS * 1000).toISOString(),
      usuario: { nombre: primerNombre(usuario.nombre) },
    };
  }

  private relleno() {
    this.hashDeRelleno ??= hash(nuevoToken());
    return this.hashDeRelleno;
  }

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

    const token = esMenor ? nuevoToken() : null;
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
