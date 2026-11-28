import Box from "@mui/material/Box";
import { T } from "../textos";
import { C } from "../theme/tokens";

export function SaltarAlContenido() {
  return (
    <Box
      component="a"
      href="#contenido"
      onClick={(e: React.MouseEvent) => {
        e.preventDefault();
        const destino = document.getElementById("contenido");
        destino?.focus();
        destino?.scrollIntoView();
      }}
      sx={{
        position: "absolute",
        left: 8,
        top: -80,
        zIndex: 100,
        bgcolor: C.blanco,
        color: C.tinta,
        fontWeight: 800,
        px: 2,
        py: 1.25,
        borderRadius: "8px",
        "&:focus": { top: 8 },
      }}
    >
      {T.saltarAlContenido}
    </Box>
  );
}
