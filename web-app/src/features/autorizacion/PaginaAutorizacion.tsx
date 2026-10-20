import Box from "@mui/material/Box";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { MessageAlert } from "../../components/MessageAlert";
import { PixelButton } from "../../components/PixelButton";
import { StateView } from "../../components/StateView";
import { TarjetaAcceso } from "../../components/TarjetaAcceso";
import { api, ErrorApi } from "../../services/api-client";
import { T } from "../../textos";
import { C } from "../../theme/tokens";

type Fase =
  | { tipo: "cargando" }
  | { tipo: "invalido"; mensaje: string }
  | { tipo: "lista"; nombre: string }
  | { tipo: "decidida"; nombre: string; decision: "aprobar" | "rechazar" };

const FILAS = [
  {
    icono: "monedas",
    titulo: T.autorizacion.queHaceT,
    texto: T.autorizacion.queHace,
  },
  {
    icono: "doc-datos",
    titulo: T.autorizacion.queDatosT,
    texto: T.autorizacion.queDatos,
  },
  {
    icono: "prohibido",
    titulo: T.autorizacion.queNoT,
    texto: T.autorizacion.queNo,
  },
];

export function PaginaAutorizacion() {
  const { token = "" } = useParams();
  const [fase, setFase] = useState<Fase>({ tipo: "cargando" });
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    let vigente = true;
    api
      .consultarAutorizacion(token)
      .then(
        (r) =>
          vigente && setFase({ tipo: "lista", nombre: r.nombreEstudiante }),
      )
      .catch(
        (e) =>
          vigente &&
          setFase({
            tipo: "invalido",
            mensaje:
              e instanceof ErrorApi ? e.message : T.autorizacion.tokenInvalido,
          }),
      );
    return () => {
      vigente = false;
    };
  }, [token]);

  async function decidir(decision: "aprobar" | "rechazar") {
    if (enviando) return;
    setEnviando(true);
    try {
      const r = await api.decidirAutorizacion(token, decision);
      setFase({ tipo: "decidida", nombre: r.nombreEstudiante, decision });
    } catch (e) {
      setFase({
        tipo: "invalido",
        mensaje:
          e instanceof ErrorApi ? e.message : T.autorizacion.tokenInvalido,
      });
    } finally {
      setEnviando(false);
    }
  }

  const nombre =
    fase.tipo === "lista" || fase.tipo === "decidida" ? fase.nombre : "";

  return (
    <TarjetaAcceso ancho={620} aria-labelledby="titulo-autorizacion">
      <Box
        component="h1"
        id="titulo-autorizacion"
        sx={{
          typography: "h1",
          fontSize: { xs: "1.75rem", md: "2.25rem" },
          textAlign: "center",
          mb: 1,
        }}
      >
        {T.autorizacion.titulo}
      </Box>
      {fase.tipo === "cargando" && (
        <StateView tipo="cargando" texto={T.autorizacion.cargando} />
      )}
      {fase.tipo === "invalido" && (
        <Box sx={{ mt: 2 }}>
          <MessageAlert tipo="error" data-testid="token-invalido">
            {fase.mensaje}
          </MessageAlert>
        </Box>
      )}
      {(fase.tipo === "lista" || fase.tipo === "decidida") && (
        <>
          <Box sx={{ textAlign: "center", color: C.textoTenue, mb: 2 }}>
            {T.autorizacion.quiereUsar(nombre)}
          </Box>
          <Box sx={{ display: "grid", gap: 1.25, mb: 2.5 }}>
            {FILAS.map((f) => (
              <Box
                key={f.titulo}
                sx={{
                  display: "flex",
                  alignItems: "stretch",
                  border: "1px solid rgba(169,150,255,.4)",
                  borderRadius: "8px",
                  bgcolor: "rgba(18,15,48,.55)",
                }}
              >
                <Box
                  sx={{
                    width: { xs: 64, md: 84 },
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRight: "1px solid rgba(169,150,255,.3)",
                    flexShrink: 0,
                  }}
                >
                  <Box
                    component="img"
                    className="pixel"
                    src={`/img/sprites/${f.icono}.png`}
                    alt=""
                    sx={{ maxWidth: 52, maxHeight: 56, objectFit: "contain" }}
                  />
                </Box>
                <Box sx={{ p: 1.5 }}>
                  <Box sx={{ fontWeight: 800 }}>{f.titulo}</Box>
                  <Box>{f.texto}</Box>
                </Box>
              </Box>
            ))}
          </Box>
          {fase.tipo === "lista" && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 1.5,
              }}
            >
              <PixelButton
                onClick={() => decidir("aprobar")}
                disabled={enviando}
              >
                {T.autorizacion.autorizar}
              </PixelButton>
              <PixelButton
                variante="secundario"
                onClick={() => decidir("rechazar")}
                disabled={enviando}
              >
                {T.autorizacion.noAutorizar}
              </PixelButton>
            </Box>
          )}
          {fase.tipo === "decidida" && (
            <MessageAlert
              tipo={fase.decision === "aprobar" ? "exito" : "info"}
              data-testid="decision"
            >
              {fase.decision === "aprobar"
                ? T.autorizacion.gracias(fase.nombre)
                : T.autorizacion.rechazado(fase.nombre)}
            </MessageAlert>
          )}
        </>
      )}
    </TarjetaAcceso>
  );
}
