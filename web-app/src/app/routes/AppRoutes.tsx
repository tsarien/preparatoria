import { Navigate, Route, Routes } from "react-router-dom";
import { AuthLayout } from "../layouts/AuthLayout";
import { PublicLayout } from "../layouts/PublicLayout";
import { RutaProtegida, RutaSoloVisitantes } from "./guardas";
import { PaginaIngresar } from "../../features/auth/PaginaIngresar";
import { PaginaRegistro } from "../../features/auth/PaginaRegistro";
import { PaginaAutorizacion } from "../../features/autorizacion/PaginaAutorizacion";
import { PaginaPersonaje } from "../../features/personaje/PaginaPersonaje";
import { PaginaReto } from "../../features/reto-salario/PaginaReto";
import { PaginaResultado } from "../../features/resultado/PaginaResultado";
import { PaginaNoEncontrada } from "../../features/auth/PaginaNoEncontrada";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Navigate to="/ingresar" replace />} />
        <Route path="/ingresar" element={<RutaSoloVisitantes><PaginaIngresar /></RutaSoloVisitantes>} />
        <Route path="/registro" element={<RutaSoloVisitantes><PaginaRegistro /></RutaSoloVisitantes>} />
        <Route path="/autorizacion/:token" element={<PaginaAutorizacion />} />
        <Route path="*" element={<PaginaNoEncontrada />} />
      </Route>
      <Route path="/app" element={<RutaProtegida><AuthLayout /></RutaProtegida>}>
        <Route index element={<PaginaPersonaje />} />
        <Route path="retos/distribuir-salario" element={<PaginaReto />} />
        <Route path="resultado" element={<PaginaResultado />} />
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Route>
    </Routes>
  );
}
