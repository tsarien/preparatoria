import { Injectable } from "@nestjs/common";
import { sesionNoValida } from "../auth/sesion.guard.js";
import { exigirAcceso } from "../comun/acceso.js";
import { primerNombre } from "../comun/nombres.js";
import { XP_POR_NIVEL } from "../dominio/reto.js";
import { HasuraService } from "../hasura/hasura.service.js";

const CONSULTA_PERSONAJE = `
  query Personaje($usuarioId: Int!) {
    personajes(where: { usuario_id: { _eq: $usuarioId } }, limit: 1) {
      salario_simulado
      xp_total
      nivel
      aviso_practica_visto
      usuario { nombre activo autorizacion { estado } }
      reparto { estado }
      ingresos: movimientos_aggregate(where: { tipo: { _eq: "INGRESO" } }) { aggregate { sum { monto } } }
      gastos: movimientos_aggregate(where: { tipo: { _eq: "GASTO" } }) { aggregate { sum { monto } } }
    }
  }
`;

const MUTACION_AVISO_VISTO = `
  mutation AvisoVisto($usuarioId: Int!) {
    update_personajes(where: { usuario_id: { _eq: $usuarioId } }, _set: { aviso_practica_visto: true }) {
      affected_rows
    }
  }
`;

type Suma = { aggregate: { sum: { monto: number | null } } };

type FilaPersonaje = {
  salario_simulado: number;
  xp_total: number;
  nivel: number;
  aviso_practica_visto: boolean;
  usuario: { nombre: string; activo: boolean; autorizacion: { estado: string } | null };
  reparto: { estado: "ENVIADO" | "CALCULADO" } | null;
  ingresos: Suma;
  gastos: Suma;
};

@Injectable()
export class PersonajeService {
  constructor(private readonly hasura: HasuraService) {}

  async obtener(usuarioId: number) {
    const r = await this.hasura.consultar<{ personajes: FilaPersonaje[] }>(CONSULTA_PERSONAJE, { usuarioId });
    const p = r.personajes[0];
    exigirAcceso(p?.usuario);

    const ingresos = p.ingresos.aggregate.sum.monto ?? 0;
    const gastos = p.gastos.aggregate.sum.monto ?? 0;
    return {
      nombre: primerNombre(p.usuario.nombre),
      salarioSimulado: p.salario_simulado,
      billetera: ingresos - gastos,
      nivel: p.nivel,
      xp: p.xp_total,
      xpEnNivel: p.xp_total % XP_POR_NIVEL,
      xpPorNivel: XP_POR_NIVEL,
      retoCompletado: p.reparto?.estado === "CALCULADO",
      avisoPracticaVisto: p.aviso_practica_visto,
    };
  }

  async marcarAvisoVisto(usuarioId: number) {
    const r = await this.hasura.consultar<{ update_personajes: { affected_rows: number } }>(MUTACION_AVISO_VISTO, {
      usuarioId,
    });
    if (r.update_personajes.affected_rows === 0) throw sesionNoValida();
  }
}
