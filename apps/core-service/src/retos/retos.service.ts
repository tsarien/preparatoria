import {
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from "@nestjs/common";
import { exigirAcceso, type UsuarioAcceso } from "../comun/acceso.js";
import {
  calcularPuntaje,
  CATEGORIAS,
  crearMovimientos,
  mensajeTotal,
  porcentaje,
  redondear1,
  totalDe,
  XP_POR_NIVEL,
  xpDelReto,
  type Categoria,
  type Montos,
} from "../dominio/reto.js";
import { ErrorHasura } from "../hasura/errores.js";
import { HasuraService } from "../hasura/hasura.service.js";
import type { RepartoDto } from "./dto/reparto.dto.js";

type EstadoReparto = "ENVIADO" | "CALCULADO";

type FilaReto = {
  id: number;
  salario_simulado: number;
  xp_total: number;
  nivel: number;
  usuario: UsuarioAcceso;
  reparto: {
    id: number;
    estado: EstadoReparto;
    puntaje: number | null;
    xp_ganado: number | null;
    enviado_en: string;
    montos: { categoria: Categoria; monto: number }[];
  } | null;
  movimientos: { fecha: string; tipo: "INGRESO" | "GASTO"; categoria: Categoria | "SALARIO"; descripcion: string; monto: number }[];
};

const CONSULTA_RETO = `
  query Reto($usuarioId: Int!) {
    personajes(where: { usuario_id: { _eq: $usuarioId } }, limit: 1) {
      id
      salario_simulado
      xp_total
      nivel
      usuario { activo autorizacion { estado } }
      reparto { id estado puntaje xp_ganado enviado_en montos { categoria monto } }
      movimientos(order_by: { id: asc }) { fecha tipo categoria descripcion monto }
    }
  }
`;

const MUTACION_GUARDAR = `
  mutation GuardarReparto($reparto: repartos_insert_input!) {
    insert_repartos_one(object: $reparto) { id }
  }
`;

const MUTACION_CALCULAR = `
  mutation CalcularReparto(
    $repartoId: Int!, $personajeId: Int!, $puntaje: Int!, $xp: Int!, $ahora: timestamptz!,
    $movimientos: [movimientos_insert_input!]!
  ) {
    update_repartos(
      where: { id: { _eq: $repartoId }, estado: { _eq: "ENVIADO" } }
      _set: { estado: "CALCULADO", puntaje: $puntaje, xp_ganado: $xp, calculado_en: $ahora }
    ) { affected_rows }
    update_personajes(where: { id: { _eq: $personajeId } }, _inc: { xp_total: $xp }) { affected_rows }
    insert_movimientos(objects: $movimientos) { affected_rows }
  }
`;

const retoYaCompletado = () =>
  new ConflictException({
    codigo: "RETO_YA_COMPLETADO",
    mensaje: "Este reto ya lo completaste. Puedes volver a verlo, pero tu XP no cambia.",
  });

const calculoPendiente = () =>
  new ConflictException({ codigo: "CALCULO_PENDIENTE", mensaje: "Tu reparto ya está guardado. Usa Reintentar." });

const calculoNoDisponible = () =>
  new ServiceUnavailableException({
    codigo: "CALCULO_NO_DISPONIBLE",
    mensaje: "No pudimos calcular tu resultado. Tu reparto sigue guardado. Intenta de nuevo.",
  });

const aMontos = (filas: { categoria: Categoria; monto: number }[]) =>
  Object.fromEntries(filas.map((m) => [m.categoria, m.monto])) as Montos;

@Injectable()
export class RetosService {
  constructor(private readonly hasura: HasuraService) {}

  async enviar(usuarioId: number, datos: RepartoDto) {
    const p = await this.leer(usuarioId);
    if (p.reparto?.estado === "CALCULADO") throw retoYaCompletado();
    if (p.reparto?.estado === "ENVIADO") throw calculoPendiente();

    const montos = Object.fromEntries(CATEGORIAS.map((c) => [c, datos.montos[c.toLowerCase() as keyof typeof datos.montos]])) as Montos;
    const total = totalDe(montos);
    if (total !== p.salario_simulado) {
      throw new UnprocessableEntityException({
        codigo: "REPARTO_NO_CUADRA",
        mensaje: mensajeTotal(total, p.salario_simulado),
        detalles: { total, salario: p.salario_simulado, diferencia: Math.abs(total - p.salario_simulado) },
      });
    }

    let repartoId: number;
    try {
      const r = await this.hasura.consultar<{ insert_repartos_one: { id: number } }>(MUTACION_GUARDAR, {
        reparto: {
          personaje_id: p.id,
          montos: { data: CATEGORIAS.map((c) => ({ categoria: c, monto: montos[c] })) },
        },
      });
      repartoId = r.insert_repartos_one.id;
    } catch (e) {
      if (e instanceof ErrorHasura && e.violaRestriccion("repartos_personaje_id_key")) throw retoYaCompletado();
      throw e;
    }

    await this.calcularYGuardar(p.id, repartoId, montos, p.salario_simulado);
    return this.resultado(usuarioId);
  }

  async reintentar(usuarioId: number) {
    const p = await this.leer(usuarioId);
    if (!p.reparto) throw new NotFoundException({ codigo: "SIN_REPARTO_GUARDADO", mensaje: "Aún no has enviado tu reparto." });
    if (p.reparto.estado === "CALCULADO") throw retoYaCompletado();
    await this.calcularYGuardar(p.id, p.reparto.id, aMontos(p.reparto.montos), p.salario_simulado);
    return this.resultado(usuarioId);
  }

  async resultado(usuarioId: number) {
    const p = await this.leer(usuarioId);
    const billetera = p.movimientos.reduce((s, m) => s + (m.tipo === "INGRESO" ? m.monto : -m.monto), 0);
    const personaje = {
      salarioSimulado: p.salario_simulado,
      billetera,
      nivel: p.nivel,
      xp: p.xp_total,
      xpEnNivel: p.xp_total % XP_POR_NIVEL,
      xpPorNivel: XP_POR_NIVEL,
    };
    const reparto = p.reparto
      ? CATEGORIAS.map((c) => {
          const monto = p.reparto!.montos.find((m) => m.categoria === c)?.monto ?? 0;
          return { categoria: c, monto, porcentaje: redondear1(porcentaje(monto, p.salario_simulado)) };
        })
      : [];

    if (p.reparto?.estado !== "CALCULADO") {
      return {
        completado: false,
        estado: p.reparto ? "ENVIADO" : "SIN_REPARTO",
        reparto,
        movimientos: [],
        personaje,
        mensaje: p.reparto
          ? "Tu reparto está guardado, pero falta calcular el resultado. Usa Reintentar."
          : "Aún no tienes movimientos. Completa tu primer reto para verlos aquí.",
      };
    }

    return {
      completado: true,
      estado: "CALCULADO",
      puntaje: p.reparto.puntaje,
      xpGanado: p.reparto.xp_ganado,
      enviadoEn: p.reparto.enviado_en,
      reparto,
      retroalimentacion: calcularPuntaje(aMontos(p.reparto.montos), p.salario_simulado).retro,
      movimientos: p.movimientos,
      personaje,
    };
  }

  private async leer(usuarioId: number): Promise<FilaReto> {
    const r = await this.hasura.consultar<{ personajes: FilaReto[] }>(CONSULTA_RETO, { usuarioId });
    const p = r.personajes[0];
    exigirAcceso(p?.usuario);
    return p;
  }

  private async calcularYGuardar(personajeId: number, repartoId: number, montos: Montos, salario: number) {
    const { puntaje } = calcularPuntaje(montos, salario);
    const xp = xpDelReto(puntaje);
    const movimientos = crearMovimientos(montos, salario).map((m) => ({ ...m, personaje_id: personajeId, reparto_id: repartoId }));
    try {
      await this.hasura.consultar(MUTACION_CALCULAR, {
        repartoId,
        personajeId,
        puntaje,
        xp,
        ahora: new Date().toISOString(),
        movimientos,
      });
    } catch (e) {
      if (e instanceof ErrorHasura && e.violaRestriccion("movimientos_reparto_id_categoria_key")) throw retoYaCompletado();
      if (e instanceof ErrorHasura) throw calculoNoDisponible();
      throw e;
    }
  }
}
