import { Navigate, Route, Routes } from "react-router-dom";
import { PublicLayout } from "../layouts/PublicLayout";
import { PaginaIngresar } from "../../features/auth/PaginaIngresar";
import { PaginaRegistro } from "../../features/auth/PaginaRegistro";
import { PaginaNoEncontrada } from "../../features/auth/PaginaNoEncontrada";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Navigate to="/ingresar" replace />} />
        <Route path="/ingresar" element={<PaginaIngresar />} />
        <Route path="/registro" element={<PaginaRegistro />} />
        <Route path="*" element={<PaginaNoEncontrada />} />
      </Route>
    </Routes>
  );
}
