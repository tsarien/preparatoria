import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Skeleton from "@mui/material/Skeleton";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import BarChartIcon from "@mui/icons-material/BarChart";
import { useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { formatoPesos } from "../dominio/dinero";
import { usePersonaje } from "../features/personaje/PersonajeContext";
import { T } from "../textos";
import { C } from "../theme/tokens";
import { XpBar } from "./XpBar";

const enlaceSx = (activo: boolean) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: 0.75,
  minHeight: 44,
  px: 1,
  color: C.turquesa,
  fontWeight: 700,
  textDecoration: "none",
  borderBottom: `3px solid ${activo ? C.turquesa : "transparent"}`,
  "&:hover": { borderBottomColor: "rgba(34,199,214,.6)" },
});

function Etiqueta({
  icono,
  titulo,
  children,
}: {
  icono: ReactNode;
  titulo: string;
  children: ReactNode;
}) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      {icono}
      <Box sx={{ lineHeight: 1.15 }}>
        <Box sx={{ fontSize: "1rem", color: C.turquesa, fontWeight: 600 }}>
          {titulo}
        </Box>
        <Box sx={{ fontWeight: 800, fontSize: "1.25rem" }}>{children}</Box>
      </Box>
    </Box>
  );
}

const sprite = (nombre: string, tam: number) => (
  <Box
    component="img"
    className="pixel"
    src={`/img/sprites/${nombre}.png`}
    alt=""
    width={tam}
    height={tam}
    sx={{ flexShrink: 0 }}
  />
);

export function SessionBar({ alCerrarSesion }: { alCerrarSesion: () => void }) {
  const { personaje, estado } = usePersonaje();
  const [abierto, setAbierto] = useState(false);
  const listo = estado === "listo" && personaje;
  const nombre = personaje?.nombre ?? "";

  const billetera = listo ? (
    formatoPesos(personaje.billetera)
  ) : (
    <Skeleton width={64} sx={{ bgcolor: "rgba(169,150,255,.25)" }} />
  );
  const nivel = listo ? personaje.nivel : null;
  const xp = listo ? personaje.xpEnNivel : 0;

  const bloqueBilletera = (
    <Etiqueta
      icono={
        <Box
          component="img"
          className="pixel"
          src="/img/icono-saldo.png"
          alt=""
          width={36}
          height={32}
          sx={{ objectFit: "contain", display: { xs: "none", sm: "block" } }}
        />
      }
      titulo={T.barra.billetera}
    >
      <span data-testid="barra-billetera">{billetera}</span>
    </Etiqueta>
  );

  const bloqueNivel = (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
      <Box sx={{ display: { xs: "none", sm: "block" }, lineHeight: 0 }}>
        {sprite("estrella", 28)}
      </Box>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Box
          sx={{ fontWeight: 800, fontSize: "1rem" }}
          data-testid="barra-nivel"
        >
          {nivel ? (
            T.barra.nivel(nivel)
          ) : (
            <Skeleton width={56} sx={{ bgcolor: "rgba(169,150,255,.25)" }} />
          )}
        </Box>
        <XpBar xp={xp} ancho="100%" sx={{ minWidth: { xs: 96, md: 120 } }} />
        <Box
          sx={{
            fontSize: "1rem",
            color: C.enlace,
            textAlign: "right",
            fontWeight: 700,
            whiteSpace: "nowrap",
          }}
          data-testid="barra-xp"
        >
          {listo ? T.barra.xp(xp) : " "}
        </Box>
      </Box>
    </Box>
  );

  const enlaces = (
    <>
      <Box
        component={NavLink}
        to="/app"
        end
        sx={{ ...enlaceSx(false) }}
        className=""
        style={({ isActive }) => ({
          borderBottomColor: isActive ? C.turquesa : "transparent",
        })}
      >
        <PersonOutlinedIcon aria-hidden /> {T.barra.personaje}
      </Box>
      <Box
        component={NavLink}
        to="/app/resultado"
        sx={{ ...enlaceSx(false) }}
        style={({ isActive }) => ({
          borderBottomColor: isActive ? C.turquesa : "transparent",
        })}
      >
        <BarChartIcon aria-hidden /> {T.barra.resultado}
      </Box>
    </>
  );

  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        px: { xs: 1, md: 2 },
        pt: { xs: 1, md: 1.5 },
      }}
    >
      <Box
        sx={{
          maxWidth: 1240,
          mx: "auto",
          display: "flex",
          alignItems: "center",
          gap: { xs: 1.25, md: 2.5 },
          bgcolor: "rgba(20,17,52,.94)",
          border: `2px solid ${C.borde}`,
          borderRadius: "14px",
          px: { xs: 1.25, md: 2.25 },
          py: { xs: 0.75, md: 1 },
          boxShadow: "0 6px 20px rgba(8,6,30,.55)",
        }}
      >
        <Link
          to="/app"
          aria-label={T.marca}
          style={{ display: "flex", flexShrink: 0 }}
        >
          <Box
            component="img"
            src="/img/logo-horizontal.png"
            alt={T.marca}
            sx={{
              display: { xs: "none", md: "block" },
              height: 46,
              filter: "brightness(1.45) saturate(.95)",
            }}
          />
          <Box
            component="img"
            src="/img/logo-icon.png"
            alt={T.marca}
            sx={{ display: { xs: "block", md: "none" }, height: 40 }}
          />
        </Link>

        <Box
          component="nav"
          aria-label={T.barra.navegacion}
          sx={{ display: { xs: "none", md: "flex" }, gap: 1.5, flexShrink: 0 }}
        >
          {enlaces}
        </Box>

        <Box
          sx={{
            display: { xs: "none", lg: "flex" },
            alignItems: "center",
            gap: 1,
            ml: 1,
            pl: 2,
            borderLeft: "1px solid rgba(169,150,255,.3)",
          }}
        >
          {sprite("avatar-cara", 44)}
          <Box
            sx={{
              fontWeight: 800,
              fontSize: "1.0625rem",
              whiteSpace: "nowrap",
            }}
            data-testid="barra-hola"
          >
            {listo ? (
              T.barra.hola(nombre)
            ) : (
              <Skeleton width={90} sx={{ bgcolor: "rgba(169,150,255,.25)" }} />
            )}
          </Box>
        </Box>

        <Box
          sx={{
            flex: 1,
            display: "flex",
            justifyContent: { xs: "space-between", md: "flex-end" },
            alignItems: "center",
            gap: { xs: 1, md: 3 },
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              pl: { md: 2 },
              borderLeft: { md: "1px solid rgba(169,150,255,.3)" },
            }}
          >
            {bloqueBilletera}
          </Box>
          <Box
            sx={{
              minWidth: { xs: 0, md: 170 },
              pl: { md: 2 },
              borderLeft: { md: "1px solid rgba(169,150,255,.3)" },
              flex: { xs: 1, md: "none" },
            }}
          >
            {bloqueNivel}
          </Box>
        </Box>

        <Box sx={{ display: { xs: "none", md: "block" }, flexShrink: 0 }}>
          <Box
            component="button"
            onClick={alCerrarSesion}
            sx={{
              ...enlaceSx(false),
              bgcolor: "transparent",
              border: 0,
              borderBottom: "3px solid transparent",
              font: "inherit",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <LogoutIcon aria-hidden /> {T.barra.cerrarSesion}
          </Box>
        </Box>

        <IconButton
          onClick={() => setAbierto(true)}
          aria-label={T.barra.abrirMenu}
          sx={{
            display: { xs: "inline-flex", md: "none" },
            color: C.blanco,
            width: 48,
            height: 48,
          }}
        >
          <MenuIcon />
        </IconButton>
      </Box>

      <Drawer
        anchor="right"
        open={abierto}
        onClose={() => setAbierto(false)}
        slotProps={{
          paper: {
            sx: {
              bgcolor: C.panel,
              border: `2px solid ${C.borde}`,
              width: 280,
              p: 2,
            },
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              fontWeight: 800,
            }}
          >
            {sprite("avatar-cara", 40)}
            {listo ? T.barra.hola(nombre) : ""}
          </Box>
          <IconButton
            onClick={() => setAbierto(false)}
            aria-label={T.barra.cerrarMenu}
            sx={{ color: C.blanco, width: 48, height: 48 }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
        <Box
          component="nav"
          aria-label={T.barra.navegacion}
          onClick={() => setAbierto(false)}
          sx={{ display: "grid", gap: 1 }}
        >
          {enlaces}
        </Box>
        <Box sx={{ mt: 2 }}>
          <Box
            component="button"
            onClick={() => {
              setAbierto(false);
              alCerrarSesion();
            }}
            sx={{
              ...enlaceSx(false),
              bgcolor: "transparent",
              border: 0,
              font: "inherit",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <LogoutIcon aria-hidden /> {T.barra.cerrarSesion}
          </Box>
        </Box>
      </Drawer>
    </Box>
  );
}
