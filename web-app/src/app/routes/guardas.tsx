import { useEffect, useState, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { api } from "../../services/api-client";

function useSesion(): boolean | null {
  const [hay, setHay] = useState<boolean | null>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    let vigente = true;
    api.haySesion().then((v) => vigente && setHay(v));
    return () => {
      vigente = false;
    };
  }, [pathname]);
  return hay;
}

/** Sin sesión, las rutas de /app llevan al inicio de sesión. */
export function RutaProtegida({ children }: { children: ReactNode }) {
  const hay = useSesion();
  if (hay === null) return null;
  return hay ? <>{children}</> : <Navigate to="/ingresar" replace />;
}

/** Con sesión, ingresar y registro llevan al panel. */
export function RutaSoloVisitantes({ children }: { children: ReactNode }) {
  const hay = useSesion();
  if (hay === null) return null;
  return hay ? <Navigate to="/app" replace /> : <>{children}</>;
}
