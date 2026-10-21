import Box from "@mui/material/Box";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { GlassCard } from "../../components/GlassCard";
import { Mascota } from "../../components/Mascota";
import { PixelButton } from "../../components/PixelButton";
import { StateView } from "../../components/StateView";
import {
  CATEGORIAS,
  NOMBRE_CATEGORIA,
  formatoPesos,
  formatoPorcentaje,
} from "../../dominio/dinero";
import { porcentaje } from "../../dominio/reparto";
import { api, type VistaResultado } from "../../services/api-client";
import { T } from "../../textos";
import {
  C,
  COLOR_CATEGORIA,
  SPRITE_CATEGORIA,
  TEXTO_SOBRE_CATEGORIA,
} from "../../theme/tokens";

const fechaCorta = (iso: string) =>
  new Date(iso).toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

type Carga =
  | { tipo: "cargando" }
  | { tipo: "error" }
  | { tipo: "listo"; vista: VistaResultado };

export function PaginaResultado() {
  const [carga, setCarga] = useState<Carga>({ tipo: "cargando" });
  const [intento, setIntento] = useState(0);
  const exito = (useLocation().state as { exito?: number } | null)?.exito;

  useEffect(() => {
    let vigente = true;
    api
      .obtenerResultado()
      .then((vista) => vigente && setCarga({ tipo: "listo", vista }))
      .catch(() => vigente && setCarga({ tipo: "error" }));
    return () => {
      vigente = false;
    };
  }, [intento]);

  if (carga.tipo === "cargando")
    return <StateView tipo="cargando" texto={T.resultado.cargando} />;
  if (carga.tipo === "error")
    return (
      <StateView
        tipo="falla"
        texto={T.personaje.errorCarga}
        accion={
          <PixelButton
            variante="secundario"
            onClick={() => {
              setCarga({ tipo: "cargando" });
              setIntento((n) => n + 1);
            }}
          >
            {T.reto.reintentar}
          </PixelButton>
        }
      />
    );

  const { resultado, movimientos, salario } = carga.vista;

  if (!resultado) {
    return (
      <GlassCard
        component="section"
        aria-labelledby="titulo-resultado"
        sx={{ p: { xs: 2, md: 3 } }}
      >
        <VolverARetos />
        <Box
          component="h1"
          id="titulo-resultado"
          sx={{
            typography: "h1",
            fontSize: { xs: "1.75rem", md: "2.75rem" },
            mb: 1,
          }}
        >
          {T.resultado.titulo}
        </Box>
        <StateView
          tipo="vacio"
          sinTarjeta
          texto={T.resultado.vacio}
          accion={
            <PixelButton
              component={Link}
              to="/app/retos/distribuir-salario"
              endIcon={<ArrowForwardIcon />}
            >
              {T.resultado.empezar}
            </PixelButton>
          }
        />
      </GlassCard>
    );
  }

  return (
    <GlassCard
      component="section"
      aria-labelledby="titulo-resultado"
      sx={{ p: { xs: 1.75, md: 3 } }}
    >
      <VolverARetos />
      <Box
        component="h1"
        id="titulo-resultado"
        sx={{
          typography: "h1",
          fontSize: { xs: "1.75rem", md: "2.75rem" },
          mb: 1.5,
        }}
      >
        {T.resultado.titulo}
      </Box>

      {exito !== undefined && (
        <Box
          role="status"
          data-testid="exito-reparto"
          sx={{
            mb: 2,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            bgcolor: "rgba(43,182,115,.2)",
            border: `3px solid ${C.exito}`,
            borderRadius: "12px",
            px: 2,
            py: 1.5,
            fontSize: { xs: "1.25rem", md: "1.625rem" },
            fontWeight: 800,
          }}
        >
          <CheckCircleIcon
            aria-hidden
            sx={{ color: C.exito, fontSize: { xs: 36, md: 46 } }}
          />
          {T.reto.exito(exito)}
        </Box>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "minmax(280px, 380px) 1.25fr 1.1fr",
          },
          gap: { xs: 1.5, md: 2 },
          alignItems: "stretch",
        }}
      >
        {/* Puntaje */}
        <Box
          sx={{
            border: `2px solid ${C.borde}`,
            borderRadius: "12px",
            bgcolor: "rgba(18,15,48,.7)",
            p: 2,
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 1,
          }}
        >
          <Mascota variante="celebrando" ancho={150} />
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr auto 1fr",
              alignItems: "center",
              gap: 2,
              width: "100%",
              border: "1px solid rgba(169,150,255,.35)",
              borderRadius: "10px",
              py: 1,
              px: 1.5,
            }}
          >
            <Box>
              <Box sx={{ fontWeight: 800 }}>{T.resultado.puntaje}</Box>
              <Box
                data-testid="puntaje"
                sx={{
                  fontSize: "3.25rem",
                  lineHeight: 1,
                  fontWeight: 900,
                  color: C.naranja,
                }}
              >
                {resultado.puntaje}
              </Box>
            </Box>
            <Box
              aria-hidden
              sx={{
                width: "2px",
                alignSelf: "stretch",
                bgcolor: "rgba(169,150,255,.4)",
              }}
            />
            <Box
              data-testid="xp-ganado"
              sx={{ fontSize: "2.25rem", fontWeight: 900, color: C.enlace }}
            >
              {T.resultado.xpGanado(resultado.xpGanado)}
            </Box>
          </Box>
          <Box sx={{ fontSize: "1rem", color: C.textoTenue }}>
            {T.resultado.nota}
          </Box>
        </Box>

        <Box
          sx={{
            border: `2px solid ${C.borde}`,
            borderRadius: "12px",
            bgcolor: "rgba(18,15,48,.7)",
            p: { xs: 1, md: 1.5 },
            overflowX: "auto",
          }}
          tabIndex={0}
          role="region"
          aria-label={T.resultado.tuReparto}
        >
          <Box
            component="h2"
            sx={{
              typography: "h3",
              mb: 1,
              display: { xs: "block", md: "none" },
            }}
          >
            {T.resultado.tuReparto}
          </Box>
          <Box
            component="table"
            data-testid="tabla-reparto"
            sx={{
              width: "100%",
              borderCollapse: "collapse",
              "& th": {
                textAlign: "left",
                fontWeight: 700,
                p: 1,
                borderBottom: "1px solid rgba(169,150,255,.4)",
              },
              "& td": {
                p: { xs: 0.75, md: 1.1 },
                borderBottom: "1px solid rgba(169,150,255,.15)",
              },
              "& th:not(:first-of-type), & td:not(:first-of-type)": {
                textAlign: "right",
              },
            }}
          >
            <thead>
              <tr>
                <th scope="col">{T.resultado.categoria}</th>
                <th scope="col">{T.resultado.monto}</th>
                <th scope="col">{T.resultado.porcentaje}</th>
              </tr>
            </thead>
            <tbody>
              {CATEGORIAS.map((c) => (
                <tr key={c}>
                  <td>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Box
                        aria-hidden
                        sx={{
                          width: 14,
                          height: 14,
                          borderRadius: "50%",
                          bgcolor: COLOR_CATEGORIA[c],
                          flexShrink: 0,
                          display: { xs: "none", md: "block" },
                        }}
                      />
                      <Box
                        component="img"
                        className="pixel"
                        src={SPRITE_CATEGORIA[c]}
                        alt=""
                        width={30}
                        height={30}
                        sx={{ objectFit: "contain" }}
                      />
                      {NOMBRE_CATEGORIA[c]}
                    </Box>
                  </td>
                  <td data-testid={`monto-${c}`}>
                    {formatoPesos(resultado.montos[c])}
                  </td>
                  <td>
                    <Box
                      component="span"
                      sx={{
                        display: "inline-block",
                        minWidth: { xs: 64, md: 0 },
                        borderRadius: "6px",
                        px: { xs: 0.75, md: 0 },
                        bgcolor: { xs: COLOR_CATEGORIA[c], md: "transparent" },
                        color: { xs: TEXTO_SOBRE_CATEGORIA[c], md: C.blanco },
                        fontWeight: 700,
                        textAlign: "center",
                      }}
                    >
                      {formatoPorcentaje(
                        porcentaje(resultado.montos[c], salario),
                      )}
                    </Box>
                  </td>
                </tr>
              ))}
            </tbody>
          </Box>
        </Box>

        <Box
          sx={{
            border: `2px solid ${C.borde}`,
            borderRadius: "12px",
            bgcolor: "rgba(18,15,48,.7)",
            p: { xs: 1.5, md: 2 },
          }}
        >
          <Box
            component="h2"
            sx={{
              typography: "h2",
              mb: 1.25,
              fontSize: { xs: "1.375rem", md: "1.75rem" },
            }}
          >
            {T.resultado.retro}
          </Box>
          <Box
            component="ul"
            sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 1 }}
          >
            {resultado.retro.map((r) => (
              <Box
                component="li"
                key={r.texto}
                data-testid="retro-item"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                  p: 1.25,
                  borderRadius: "8px",
                  border: `2px solid ${r.tipo === "bien" ? C.exito : C.naranja}`,
                  bgcolor:
                    r.tipo === "bien"
                      ? "rgba(43,182,115,.14)"
                      : "rgba(255,176,32,.12)",
                }}
              >
                {r.tipo === "bien" ? (
                  <CheckCircleIcon
                    aria-hidden
                    sx={{ color: C.exito, fontSize: 32 }}
                  />
                ) : (
                  <LightbulbIcon
                    aria-hidden
                    sx={{ color: C.naranja, fontSize: 32 }}
                  />
                )}
                <span>{r.texto}</span>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      <Box
        component="section"
        aria-labelledby="titulo-movimientos"
        sx={{
          mt: 2,
          border: `2px solid ${C.borde}`,
          borderRadius: "12px",
          bgcolor: "rgba(18,15,48,.7)",
          p: { xs: 1.5, md: 2 },
          overflowX: "auto",
        }}
        tabIndex={0}
      >
        <Box
          component="h2"
          id="titulo-movimientos"
          sx={{ typography: "h3", mb: 1 }}
        >
          {T.resultado.movimientos}
        </Box>
        <Box
          component="table"
          data-testid="tabla-movimientos"
          sx={{
            width: "100%",
            borderCollapse: "collapse",
            "& th": {
              textAlign: "left",
              fontWeight: 700,
              p: { xs: 0.5, md: 1 },
              color: C.textoTenue,
              borderBottom: "1px solid rgba(169,150,255,.4)",
            },
            "& td": {
              p: { xs: 0.5, md: 1 },
              borderBottom: "1px solid rgba(169,150,255,.15)",
            },
            "& th:last-of-type, & td:last-of-type": { textAlign: "right" },
          }}
        >
          <thead>
            <tr>
              <th scope="col">{T.resultado.fecha}</th>
              <th scope="col">{T.resultado.descripcion}</th>
              <th scope="col">{T.resultado.monto}</th>
            </tr>
          </thead>
          <tbody>
            {movimientos.map((m) => (
              <tr key={m.id} data-testid="movimiento">
                <td style={{ whiteSpace: "nowrap" }}>{fechaCorta(m.fecha)}</td>
                <td>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Box
                      component="img"
                      className="pixel"
                      src={
                        m.categoria
                          ? SPRITE_CATEGORIA[m.categoria]
                          : "/img/icono-saldo.png"
                      }
                      alt=""
                      width={26}
                      height={26}
                      sx={{
                        objectFit: "contain",
                        display: { xs: "none", sm: "block" },
                      }}
                    />
                    {m.descripcion}
                  </Box>
                </td>
                <td
                  style={{
                    fontWeight: 800,
                    color: m.monto >= 0 ? "#5BE3A1" : "#FF8F93",
                    whiteSpace: "nowrap",
                  }}
                >
                  {m.monto >= 0 ? "+" : "−"}
                  {formatoPesos(Math.abs(m.monto))}
                </td>
              </tr>
            ))}
          </tbody>
        </Box>
      </Box>

      <Box sx={{ display: "flex", justifyContent: "center", mt: 2.5 }}>
        <PixelButton
          component={Link}
          to="/app"
          endIcon={<ArrowForwardIcon />}
          sx={{ minWidth: { md: 380 }, width: { xs: "100%", md: "auto" } }}
        >
          {T.resultado.volver}
        </PixelButton>
      </Box>
    </GlassCard>
  );
}

function VolverARetos() {
  return (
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
      }}
    >
      <ArrowBackIcon aria-hidden sx={{ color: C.enlace }} /> {T.reto.volver}
    </Box>
  );
}
