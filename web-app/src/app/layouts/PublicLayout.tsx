import Box from "@mui/material/Box";
import { Outlet } from "react-router-dom";
import { SaltarAlContenido } from "../../components/SaltarAlContenido";

export function PublicLayout() {
  return (
    <>
      <SaltarAlContenido />
      <Box
        component="main"
        id="contenido"
        tabIndex={-1}
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: 2,
          py: { xs: 3, md: 5 },
          outline: "none",
        }}
      >
        <Outlet />
      </Box>
    </>
  );
}
