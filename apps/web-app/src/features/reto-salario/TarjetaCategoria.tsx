import Box from "@mui/material/Box";
import { SOLO_LECTORES } from "../../theme/accesibilidad";
import {
  NOMBRE_CATEGORIA,
  formatoPorcentaje,
  leerMonto,
  type Categoria,
} from "../../dominio/dinero";
import { porcentaje } from "../../dominio/reparto";
import { LabeledField } from "../../components/LabeledField";
import { T } from "../../textos";
import {
  C,
  COLOR_CATEGORIA,
  SPRITE_CATEGORIA,
  TEXTO_SOBRE_CATEGORIA,
} from "../../theme/tokens";

type Props = {
  categoria: Categoria;
  valor: string;
  error?: string;
  salario: number;
  onChange: (v: string) => void;
};

export function TarjetaCategoria({
  categoria,
  valor,
  error,
  salario,
  onChange,
}: Props) {
  const nombre = NOMBRE_CATEGORIA[categoria];
  const color = COLOR_CATEGORIA[categoria];
  const lectura = leerMonto(valor);
  const pct = lectura.ok
    ? formatoPorcentaje(porcentaje(lectura.valor, salario))
    : valor.trim() === ""
      ? formatoPorcentaje(0)
      : "—";
  const idCampo = `monto-${categoria}`;
  const idNombre = `nombre-${categoria}`;
  const idEtiqueta = `etiqueta-${categoria}`;

  return (
    <Box
      data-testid={`categoria-${categoria}`}
      sx={{
        border: `2px solid ${error ? C.error : C.borde}`,
        borderRadius: "12px",
        bgcolor: "rgba(18,15,48,.7)",
        p: { xs: 1.25, md: 1.75 },
        display: "grid",
        gridTemplateColumns: { xs: "56px 1fr auto", md: "1fr" },
        gridTemplateAreas: {
          xs: '"sprite campo pct"',
          md: '"nombre" "sprite" "campo" "pct"',
        },
        columnGap: 1.25,
        rowGap: { md: 1 },
        alignItems: { xs: "center", md: "stretch" },
        justifyItems: { md: "center" },
      }}
    >
      <Box
        id={idNombre}
        sx={{
          gridArea: { xs: "unset", md: "nombre" },
          display: { xs: "none", md: "inline-block" },
          bgcolor: color,
          color: TEXTO_SOBRE_CATEGORIA[categoria],
          fontWeight: 800,
          px: 3,
          py: 0.5,
          borderRadius: "8px",
        }}
      >
        {nombre}
      </Box>
      <Box
        component="img"
        className="pixel"
        src={SPRITE_CATEGORIA[categoria]}
        alt=""
        sx={{
          gridArea: "sprite",
          width: { xs: 52, md: "auto" },
          height: { xs: 52, md: 84 },
          maxWidth: "100%",
          objectFit: "contain",
        }}
      />
      <Box sx={{ gridArea: "campo", width: "100%", minWidth: 0 }}>
        <Box
          aria-hidden
          sx={{
            display: { xs: "block", md: "none" },
            fontWeight: 800,
            color,
            mb: 0.5,
          }}
        >
          {nombre}
        </Box>
        <LabeledField
          contenedorSx={{ mb: { xs: 0, md: 0 } }}
          id={idCampo}
          etiqueta={T.reto.montoAsignado}
          inicio={<span style={{ fontWeight: 800 }}>$</span>}
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          error={error}
          inputProps={{
            inputMode: "numeric",
            autoComplete: "off",
            "aria-labelledby": `${idNombre} ${idEtiqueta}`,
            "data-testid": `input-${categoria}`,
          }}
          etiquetaSx={{
            fontWeight: 600,
            fontSize: "1rem",
            display: { xs: "none", md: "block" },
          }}
          sx={{ "& input": { fontSize: "1.125rem" } }}
        />
        <Box sx={SOLO_LECTORES} id={idEtiqueta}>
          {T.reto.montoAsignado}
        </Box>
      </Box>
      <Box
        data-testid={`pct-${categoria}`}
        sx={{
          gridArea: "pct",
          fontWeight: 800,
          fontSize: "1.0625rem",
          textAlign: "center",
          borderRadius: "8px",
          px: { xs: 1, md: 0 },
          py: { xs: 0.75, md: 0 },
          minWidth: { xs: 72, md: 0 },
          bgcolor: { xs: color, md: "transparent" },
          color: { xs: TEXTO_SOBRE_CATEGORIA[categoria], md: C.blanco },
        }}
      >
        {pct}
      </Box>
    </Box>
  );
}
