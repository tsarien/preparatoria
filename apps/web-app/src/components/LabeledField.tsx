import Box from "@mui/material/Box";
import OutlinedInput, {
  type OutlinedInputProps,
} from "@mui/material/OutlinedInput";
import type { ReactNode } from "react";
import { C } from "../theme/tokens";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutlined";

type Props = Omit<OutlinedInputProps, "id" | "error" | "label"> & {
  id: string;
  etiqueta: string;
  ayuda?: string;
  error?: string | null;
  inicio?: ReactNode;
  fin?: ReactNode;
  etiquetaSx?: object;
  contenedorSx?: object;
};

export function LabeledField({
  id,
  etiqueta,
  ayuda,
  error,
  inicio,
  fin,
  etiquetaSx,
  contenedorSx,
  sx,
  inputProps,
  ...resto
}: Props) {
  const idAyuda = ayuda ? `${id}-ayuda` : undefined;
  const idError = error ? `${id}-error` : undefined;
  const describe = [idAyuda, idError].filter(Boolean).join(" ") || undefined;
  return (
    <Box sx={{ mb: 2, ...contenedorSx }}>
      <Box
        component="label"
        htmlFor={id}
        sx={{
          display: "block",
          fontWeight: 800,
          mb: 0.5,
          color: C.blanco,
          ...etiquetaSx,
        }}
      >
        {etiqueta}
      </Box>
      <OutlinedInput
        id={id}
        fullWidth
        error={Boolean(error)}
        startAdornment={
          inicio ? (
            <Box sx={{ display: "flex", color: C.tinta, mr: 1.25 }}>
              {inicio}
            </Box>
          ) : undefined
        }
        endAdornment={fin}
        inputProps={{
          "aria-describedby": describe,
          "aria-invalid": error ? true : undefined,
          ...inputProps,
        }}
        sx={{
          bgcolor: C.grisClaro,
          color: C.tinta,
          borderRadius: "6px",
          minHeight: 48,
          "& input": { py: 1.25, color: C.tinta, fontWeight: 600 },
          "& fieldset": {
            borderColor: error ? C.error : "transparent",
            borderWidth: error ? 3 : 2,
          },
          "&:hover fieldset": { borderColor: error ? C.error : C.morado },
          "&.Mui-focused fieldset": {
            borderColor: error ? C.error : C.turquesa,
            borderWidth: 3,
          },
          ...(sx as object),
        }}
        {...resto}
      />
      {ayuda && (
        <Box
          id={idAyuda}
          sx={{ mt: 0.5, fontSize: "1rem", color: C.textoTenue }}
        >
          {ayuda}
        </Box>
      )}
      {error && (
        <Box
          id={idError}
          role="alert"
          sx={{
            mt: 0.5,
            display: "flex",
            gap: 0.75,
            alignItems: "center",
            color: "#FFB4B7",
            fontWeight: 700,
          }}
        >
          <ErrorOutlineIcon sx={{ fontSize: 20, color: C.error }} />
          {error}
        </Box>
      )}
    </Box>
  );
}
