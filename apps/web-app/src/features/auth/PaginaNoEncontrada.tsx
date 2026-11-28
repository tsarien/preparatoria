import Box from "@mui/material/Box";
import { Link } from "react-router-dom";
import { PixelButton } from "../../components/PixelButton";
import { TarjetaAcceso } from "../../components/TarjetaAcceso";
import { T } from "../../textos";

export function PaginaNoEncontrada() {
  return (
    <TarjetaAcceso logo={false} mascota="pensativo" aria-labelledby="titulo-404">
      <Box sx={{ textAlign: "center" }}>
        <Box component="h1" id="titulo-404" sx={{ typography: "h2", mb: 3 }}>{T.general.paginaNoExiste}</Box>
        <PixelButton component={Link} to="/">{T.general.volverInicio}</PixelButton>
      </Box>
    </TarjetaAcceso>
  );
}
