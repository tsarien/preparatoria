import Alert from "@mui/material/Alert";
import type { ReactNode } from "react";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import InfoIcon from "@mui/icons-material/Info";
import { C } from "../theme/tokens";

export type TipoMensaje = "exito" | "aviso" | "error" | "info";

const ESTILO: Record<
  TipoMensaje,
  {
    color: string;
    fondo: string;
    texto: string;
    icono: ReactNode;
    role: "alert" | "status";
  }
> = {
  exito: {
    color: C.exito,
    fondo: "rgba(43,182,115,.16)",
    texto: "#FFFFFF",
    icono: <CheckCircleIcon sx={{ color: C.exito }} />,
    role: "status",
  },
  aviso: {
    color: C.naranja,
    fondo: "rgba(255,176,32,.14)",
    texto: "#FFE2A8",
    icono: <WarningAmberIcon sx={{ color: C.naranja }} />,
    role: "alert",
  },
  error: {
    color: C.error,
    fondo: "rgba(229,72,77,.16)",
    texto: "#FFD9DB",
    icono: <ErrorIcon sx={{ color: C.error }} />,
    role: "alert",
  },
  info: {
    color: C.turquesa,
    fondo: "rgba(34,199,214,.12)",
    texto: "#D4F6F9",
    icono: <InfoIcon sx={{ color: C.turquesa }} />,
    role: "status",
  },
};

type Props = {
  tipo: TipoMensaje;
  children: ReactNode;
  id?: string;
  "data-testid"?: string;
};

export function MessageAlert({ tipo, children, id, ...resto }: Props) {
  const e = ESTILO[tipo];
  return (
    <Alert
      id={id}
      role={e.role}
      icon={e.icono}
      data-testid={resto["data-testid"]}
      sx={{
        alignItems: "center",
        border: `2px solid ${e.color}`,
        bgcolor: e.fondo,
        color: e.texto,
        borderRadius: "10px",
        fontWeight: 600,
        fontSize: "1rem",
        "& .MuiAlert-message": { py: 0.5 },
        "& .MuiAlert-icon": { fontSize: 28 },
      }}
    >
      {children}
    </Alert>
  );
}
