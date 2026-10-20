import Box from "@mui/material/Box";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PixelButton } from "../../components/PixelButton";
import { StateView } from "../../components/StateView";
import { TarjetaAcceso } from "../../components/TarjetaAcceso";
import { api } from "../../services/api-client";
import { T } from "../../textos";

export function PaginaPersonaje() {
  const navegar = useNavigate();
  const [nombre, setNombre] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let vigente = true;
    api
      .obtenerPersonaje()
      .then((p) => vigente && setNombre(p.nombre))
      .catch(() => vigente && setError(true));
    return () => {
      vigente = false;
    };
  }, []);

  const cerrar = async () => {
    try {
      await api.cerrarSesion();
    } finally {
      navegar("/ingresar", { replace: true });
    }
  };

  if (error) return <StateView tipo="falla" texto={T.personaje.errorCarga} />;
  if (nombre === null)
    return <StateView tipo="cargando" texto={T.personaje.cargando} />;

  return (
    <TarjetaAcceso aria-labelledby="titulo-personaje" mascota="celebrando">
      <Box sx={{ textAlign: "center" }}>
        <Box
          component="h1"
          id="titulo-personaje"
          sx={{ typography: "h2", mb: 2 }}
        >
          {T.barra.hola(nombre)}
        </Box>
        <Box sx={{ fontSize: "1.125rem", mb: 3 }}>
          {T.personaje.enConstruccion}
        </Box>
        <PixelButton variante="secundario" fullWidth onClick={cerrar}>
          {T.barra.cerrarSesion}
        </PixelButton>
      </Box>
    </TarjetaAcceso>
  );
}
