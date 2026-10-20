import Box from "@mui/material/Box";
import { Outlet, useNavigate } from "react-router-dom";
import { SaltarAlContenido } from "../../components/SaltarAlContenido";
import { SessionBar } from "../../components/SessionBar";
import { PersonajeProvider } from "../../features/personaje/PersonajeContext";
import { api } from "../../services/api-client";

export function AuthLayout() {
  return (
    <PersonajeProvider>
      <Contenido />
    </PersonajeProvider>
  );
}

function Contenido() {
  const navegar = useNavigate();
  const cerrar = async () => {
    try {
      await api.cerrarSesion();
    } finally {
      navegar("/ingresar", { replace: true });
    }
  };
  return (
    <>
      <SaltarAlContenido />
      <SessionBar alCerrarSesion={cerrar} />
      <Box
        component="main"
        id="contenido"
        tabIndex={-1}
        sx={{
          maxWidth: 1240,
          mx: "auto",
          px: { xs: 1.25, md: 2 },
          py: { xs: 1.5, md: 3 },
          outline: "none",
        }}
      >
        <Outlet />
      </Box>
    </>
  );
}
