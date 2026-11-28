import Box from "@mui/material/Box";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GlassCard } from "../../components/GlassCard";
import { Mascota } from "../../components/Mascota";
import { MessageAlert, type TipoMensaje } from "../../components/MessageAlert";
import { PixelButton } from "../../components/PixelButton";
import { PracticeMoneyNotice } from "../../components/PracticeMoneyNotice";
import { SalaryMeter } from "../../components/SalaryMeter";
import { StateView } from "../../components/StateView";
import {
  CATEGORIAS,
  SALARIO_SIMULADO,
  formatoPesos,
  type Categoria,
} from "../../dominio/dinero";
import {
  entradasVacias,
  sumaParcial,
  validarReparto,
  type Entradas,
} from "../../dominio/reparto";
import { api, ErrorApi, type Personaje } from "../../services/api-client";
import { T } from "../../textos";
import { C } from "../../theme/tokens";
import { usePersonaje } from "../personaje/PersonajeContext";
import { TarjetaCategoria } from "./TarjetaCategoria";

function Subtitulo({ salario }: { salario: number }) {
  const texto = T.reto.subtitulo(salario);
  const monto = formatoPesos(salario);
  const i = texto.indexOf(monto);
  return (
    <>
      {texto.slice(0, i)}
      <b>{monto}</b>
      {texto.slice(i + monto.length)}
    </>
  );
}

type Alerta = { tipo: TipoMensaje; texto: string } | null;

export function PaginaReto() {
  const { personaje, estado } = usePersonaje();
  if (estado === "cargando")
    return <StateView tipo="cargando" texto={T.personaje.cargando} />;
  if (estado === "error" || !personaje)
    return <StateView tipo="falla" texto={T.personaje.errorCarga} />;
  return <FormularioReto personaje={personaje} />;
}

function FormularioReto({ personaje }: { personaje: Personaje }) {
  const { actualizar } = usePersonaje();
  const navegar = useNavigate();
  const [entradas, setEntradas] = useState<Entradas>(entradasVacias());
  const [errCampos, setErrCampos] = useState<
    Partial<Record<Categoria, string>>
  >({});
  const [alerta, setAlerta] = useState<Alerta>(() =>
    personaje.retoCompletado
      ? { tipo: "aviso", texto: T.reto.yaCompletado }
      : null,
  );
  const [enviando, setEnviando] = useState(false);
  const [falla, setFalla] = useState(false);
  const [mostrarAviso] = useState(() => !personaje.avisoPracticaVisto);
  const iniciado = useRef(false);

  useEffect(() => {
    if (iniciado.current) return;
    iniciado.current = true;
    if (!personaje.avisoPracticaVisto) {
      api
        .marcarAvisoPracticaVisto()
        .then(() => actualizar({ avisoPracticaVisto: true }))
        .catch(() => undefined);
    }
    if (personaje.retoCompletado) {
      api
        .obtenerResultado()
        .then((r) => {
          if (r.resultado)
            setEntradas(
              Object.fromEntries(
                CATEGORIAS.map((c) => [c, String(r.resultado!.montos[c])]),
              ) as Entradas,
            );
        })
        .catch(() => undefined);
    } else {
      api
        .obtenerBorrador()
        .then((b) => b && setEntradas(b))
        .catch(() => undefined);
    }
  }, [personaje, actualizar]);

  const { total, porCategoria } = useMemo(
    () => sumaParcial(entradas),
    [entradas],
  );
  const salario = personaje.salario ?? SALARIO_SIMULADO;

  function cambiar(c: Categoria, v: string) {
    setEntradas((e) => ({ ...e, [c]: v }));
    setErrCampos((e) => (e[c] ? { ...e, [c]: undefined } : e));
  }

  async function enviar() {
    if (enviando) return;
    setAlerta(null);
    setFalla(false);

    const v = validarReparto(entradas, salario);
    if (!v.ok) {
      if (v.tipo === "campo") {
        setErrCampos(
          Object.fromEntries(
            v.camposInvalidos.map((c) => [c, T.reto.errorCampo]),
          ),
        );
        setAlerta({ tipo: "error", texto: T.reto.revisaCampos });
        setTimeout(
          () =>
            document.getElementById(`monto-${v.camposInvalidos[0]}`)?.focus(),
          0,
        );
      } else {
        setErrCampos({});
        setAlerta({ tipo: "error", texto: v.mensaje });
      }
      return;
    }
    setErrCampos({});
    setEnviando(true);
    try {
      const r = await api.enviarReparto(entradas);
      actualizar(r.personaje);
      navegar("/app/resultado", { state: { exito: r.resultado.xpGanado } });
    } catch (e) {
      setEnviando(false);
      const err = e instanceof ErrorApi ? e : null;
      if (err?.codigo === "FALLA_SERVICIO") setFalla(true);
      else if (err?.codigo === "RETO_COMPLETADO")
        setAlerta({ tipo: "aviso", texto: err.message });
      else
        setAlerta({
          tipo: "error",
          texto: err?.message ?? T.general.errorInesperado,
        });
    }
  }

  return (
    <GlassCard
      component="section"
      aria-labelledby="titulo-reto"
      sx={{ p: { xs: 1.75, md: 3 }, overflow: "visible" }}
    >
      <Box
        component={Link}
        to="/app"
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: 1,
          minHeight: 44,
          color: C.blanco,
          textDecoration: "none",
          fontSize: "1rem",
        }}
      >
        <ArrowBackIcon aria-hidden sx={{ color: C.enlace }} /> {T.reto.volver}
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr auto" },
          gap: { xs: 1.5, md: 3 },
          alignItems: "end",
          mb: 2,
        }}
      >
        <Box>
          <Box
            component="h1"
            id="titulo-reto"
            sx={{
              typography: "h1",
              fontSize: { xs: "1.75rem", md: "2.75rem" },
              mb: 0.75,
            }}
          >
            {T.reto.titulo}
          </Box>
          <Box
            sx={{ fontSize: { xs: "1rem", md: "1.125rem" } }}
            data-testid="subtitulo-reto"
          >
            <Subtitulo salario={salario} />
          </Box>
        </Box>
        {mostrarAviso && (
          <Box sx={{ position: "relative", pt: { md: 5 } }}>
            <Mascota
              variante="celebrando"
              ancho={96}
              sx={{
                position: "absolute",
                right: 24,
                top: { xs: -20, md: -34 },
                display: { xs: "none", md: "block" },
              }}
            />
            <PracticeMoneyNotice
              texto={[T.reto.avisoPractica]}
              sx={{ position: "relative", zIndex: 1 }}
            />
          </Box>
        )}
      </Box>

      {falla ? (
        <StateView
          tipo="falla"
          sinTarjeta
          texto={
            <MessageAlert tipo="error" data-testid="falla-servicio">
              {T.reto.falla}
            </MessageAlert>
          }
          accion={
            <PixelButton
              variante="secundario"
              onClick={() => enviar()}
              disabled={enviando}
            >
              {enviando ? T.reto.enviando : T.reto.reintentar}
            </PixelButton>
          }
        />
      ) : (
        <Box
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            void enviar();
          }}
          noValidate
        >
          <SalaryMeter
            total={total}
            salario={salario}
            porCategoria={porCategoria}
          />
          {alerta && (
            <Box sx={{ mt: 1.5 }}>
              <MessageAlert tipo={alerta.tipo} data-testid="alerta-reto">
                {alerta.texto}
              </MessageAlert>
            </Box>
          )}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(5, 1fr)" },
              gap: { xs: 1, md: 1.5 },
              mt: 2,
            }}
          >
            {CATEGORIAS.map((c) => (
              <TarjetaCategoria
                key={c}
                categoria={c}
                valor={entradas[c]}
                error={errCampos[c]}
                salario={salario}
                onChange={(v) => cambiar(c, v)}
              />
            ))}
          </Box>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              justifyContent: "center",
              gap: 1.5,
              mt: 2.5,
            }}
          >
            <PixelButton
              type="submit"
              disabled={enviando}
              endIcon={<ArrowForwardIcon />}
              sx={{ minWidth: { md: 360 } }}
            >
              {enviando ? T.reto.enviando : T.reto.enviar}
            </PixelButton>
            <PixelButton
              variante="secundario"
              component={Link}
              to="/app"
              disabled={enviando}
              sx={{ minWidth: { md: 220 } }}
            >
              {T.reto.cancelar}
            </PixelButton>
          </Box>
        </Box>
      )}
    </GlassCard>
  );
}
