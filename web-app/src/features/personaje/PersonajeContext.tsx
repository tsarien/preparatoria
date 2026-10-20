import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { api, ErrorApi, type Personaje } from "../../services/api-client";

type EstadoCarga = "cargando" | "listo" | "error";
type Valor = {
  personaje: Personaje | null;
  estado: EstadoCarga;
  recargar: () => void;
  actualizar: (p: Partial<Personaje>) => void;
};

const Ctx = createContext<Valor | null>(null);

export function PersonajeProvider({ children }: { children: ReactNode }) {
  const [personaje, setPersonaje] = useState<Personaje | null>(null);
  const [estado, setEstado] = useState<EstadoCarga>("cargando");
  const [intento, setIntento] = useState(0);
  const navegar = useNavigate();

  useEffect(() => {
    let vigente = true;
    api
      .obtenerPersonaje()
      .then((p) => {
        if (!vigente) return;
        setPersonaje(p);
        setEstado("listo");
      })
      .catch((e) => {
        if (!vigente) return;
        if (e instanceof ErrorApi && e.codigo === "NO_AUTENTICADO")
          navegar("/ingresar", { replace: true });
        else setEstado("error");
      });
    return () => {
      vigente = false;
    };
  }, [intento, navegar]);

  const recargar = useCallback(() => {
    setEstado("cargando");
    setIntento((n) => n + 1);
  }, []);
  const actualizar = useCallback(
    (p: Partial<Personaje>) =>
      setPersonaje((anterior) => (anterior ? { ...anterior, ...p } : anterior)),
    [],
  );

  return (
    <Ctx.Provider value={{ personaje, estado, recargar, actualizar }}>
      {children}
    </Ctx.Provider>
  );
}

export function usePersonaje(): Valor {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePersonaje se usa dentro de PersonajeProvider");
  return v;
}
