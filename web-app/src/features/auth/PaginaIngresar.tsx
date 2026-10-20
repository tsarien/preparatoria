import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import MailOutlinedIcon from "@mui/icons-material/MailOutlined";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useState, type FormEvent } from "react";
import { Link as EnlaceRouter } from "react-router-dom";
import { LabeledField } from "../../components/LabeledField";
import { MessageAlert } from "../../components/MessageAlert";
import { PixelButton } from "../../components/PixelButton";
import { TarjetaAcceso } from "../../components/TarjetaAcceso";
import { T } from "../../textos";
import { C } from "../../theme/tokens";

export function PaginaIngresar() {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [ver, setVer] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  function alEnviar(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setAviso(null);
    if (!correo.trim() || !contrasena) {
      setError(T.ingresar.camposVacios);
      return;
    }

    setAviso(T.ingresar.pendiente);
  }

  return (
    <TarjetaAcceso aria-labelledby="titulo-ingresar">
      <Box component="form" onSubmit={alEnviar} noValidate>
        <Box
          component="h1"
          id="titulo-ingresar"
          sx={{
            typography: "h1",
            fontSize: { xs: "2rem", md: "2.25rem" },
            m: "12px 0 16px",
          }}
        >
          {T.ingresar.titulo}
        </Box>
        <LabeledField
          id="ingresar-correo"
          etiqueta={T.ingresar.correo}
          type="email"
          autoComplete="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          inicio={<MailOutlinedIcon />}
        />
        <LabeledField
          id="ingresar-contrasena"
          etiqueta={T.ingresar.contrasena}
          type={ver ? "text" : "password"}
          autoComplete="current-password"
          value={contrasena}
          onChange={(e) => setContrasena(e.target.value)}
          inicio={<LockOutlinedIcon />}
          fin={
            <IconButton
              onClick={() => setVer((v) => !v)}
              aria-label={
                ver
                  ? T.ingresar.ocultarContrasena
                  : T.ingresar.mostrarContrasena
              }
              aria-pressed={ver}
              edge="end"
              sx={{ color: C.tinta, width: 44, height: 44 }}
            >
              {ver ? <VisibilityOffIcon /> : <VisibilityIcon />}
            </IconButton>
          }
        />
        <PixelButton
          type="submit"
          fullWidth
          sx={{ mt: 1, fontSize: "1.25rem" }}
        >
          {T.ingresar.entrar}
        </PixelButton>
        {error && (
          <Box sx={{ mt: 2 }}>
            <MessageAlert tipo="error" data-testid="error-ingresar">
              {error}
            </MessageAlert>
          </Box>
        )}
        {aviso && (
          <Box sx={{ mt: 2 }}>
            <MessageAlert tipo="info">{aviso}</MessageAlert>
          </Box>
        )}
        <Box
          sx={{
            mt: 2.5,
            pt: 2,
            borderTop: "1px solid rgba(169,150,255,.25)",
            textAlign: "center",
          }}
        >
          {T.ingresar.sinCuenta}{" "}
          <Box
            component={EnlaceRouter}
            to="/registro"
            sx={{ color: C.enlace, fontWeight: 800 }}
          >
            {T.ingresar.registrate}
          </Box>
        </Box>
      </Box>
    </TarjetaAcceso>
  );
}
