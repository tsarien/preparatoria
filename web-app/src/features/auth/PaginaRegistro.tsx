import Box from "@mui/material/Box";
import Checkbox from "@mui/material/Checkbox";
import IconButton from "@mui/material/IconButton";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import MailOutlinedIcon from "@mui/icons-material/MailOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useState, type FormEvent } from "react";
import { Link as EnlaceRouter, useNavigate } from "react-router-dom";
import { edadEn } from "../../dominio/cuentas";
import { LabeledField } from "../../components/LabeledField";
import { MessageAlert } from "../../components/MessageAlert";
import { PixelButton } from "../../components/PixelButton";
import { PracticeMoneyNotice } from "../../components/PracticeMoneyNotice";
import { TarjetaAcceso } from "../../components/TarjetaAcceso";
import { api, ErrorApi } from "../../services/api-client";
import { T } from "../../textos";
import { C } from "../../theme/tokens";

type Errores = Partial<
  Record<
    | "nombre"
    | "correo"
    | "contrasena"
    | "fechaNacimiento"
    | "correoAcudiente"
    | "consentimiento",
    string
  >
>;
const ORDEN: (keyof Errores)[] = [
  "nombre",
  "correo",
  "contrasena",
  "fechaNacimiento",
  "correoAcudiente",
  "consentimiento",
];
const ID: Record<keyof Errores, string> = {
  nombre: "registro-nombre",
  correo: "registro-correo",
  contrasena: "registro-contrasena",
  fechaNacimiento: "registro-fecha",
  correoAcudiente: "registro-acudiente",
  consentimiento: "registro-consentimiento",
};
const reCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const hoyIso = () => new Date().toISOString().slice(0, 10);

export function PaginaRegistro() {
  const navegar = useNavigate();
  const [f, setF] = useState({
    nombre: "",
    correo: "",
    contrasena: "",
    fechaNacimiento: "",
    correoAcudiente: "",
    consentimiento: false,
  });
  const [ver, setVer] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [enlaceAcudiente, setEnlaceAcudiente] = useState<string | null>(null);
  const [verNota, setVerNota] = useState(false);

  const cambiar =
    (campo: keyof typeof f) => (e: { target: { value: string } }) =>
      setF((x) => ({ ...x, [campo]: e.target.value }));

  function validar(): Errores {
    const e: Errores = {};
    if (!f.nombre.trim()) e.nombre = T.registro.errNombre;
    if (!reCorreo.test(f.correo.trim())) e.correo = T.registro.errCorreo;
    if (f.contrasena.length < 8) e.contrasena = T.registro.errContrasena;
    if (!f.fechaNacimiento) e.fechaNacimiento = T.registro.errFecha;
    else if (edadEn(f.fechaNacimiento, new Date()) < 0)
      e.fechaNacimiento = T.registro.errFechaFutura;
    else if (
      edadEn(f.fechaNacimiento, new Date()) < 18 &&
      !reCorreo.test(f.correoAcudiente.trim())
    )
      e.correoAcudiente = T.registro.errAcudiente;
    if (!f.consentimiento) e.consentimiento = T.registro.errConsentimiento;
    return e;
  }

  function enfocarPrimero(e: Errores) {
    const primero = ORDEN.find((k) => e[k]);
    if (primero)
      setTimeout(() => document.getElementById(ID[primero])?.focus(), 0);
  }

  async function alEnviar(ev: FormEvent) {
    ev.preventDefault();
    if (enviando) return;
    setErrorGeneral(null);
    const e = validar();
    setErrores(e);
    if (Object.keys(e).length > 0) {
      enfocarPrimero(e);
      return;
    }
    setEnviando(true);
    try {
      const r = await api.registrar({ ...f });
      if (r.requiereAcudiente) {
        setEnlaceAcudiente(r.enlaceAcudiente ?? null);
        setEnviado(true);
      } else navegar("/app", { replace: true });
    } catch (err) {
      if (err instanceof ErrorApi && err.campos) {
        const e2: Errores = {};
        for (const [k, v] of Object.entries(err.campos))
          if (k in ID) e2[k as keyof Errores] = v;
        setErrores(e2);
        enfocarPrimero(e2);
      } else
        setErrorGeneral(
          err instanceof ErrorApi ? err.message : T.general.errorInesperado,
        );
    } finally {
      setEnviando(false);
    }
  }

  if (enviado) {
    return (
      <TarjetaAcceso
        aria-labelledby="titulo-esperando"
        logo={false}
        mascota="neutral"
      >
        <Box sx={{ textAlign: "center" }} data-testid="esperando-autorizacion">
          <Box
            component="h1"
            id="titulo-esperando"
            sx={{ typography: "h2", mb: 2 }}
          >
            {T.registro.esperandoTitulo}
          </Box>
          <Box
            component="img"
            className="pixel"
            src="/img/sprites/sobre-estrella.png"
            alt=""
            width={170}
            height={160}
            sx={{ my: 1 }}
          />
          <Box
            sx={{ fontSize: "1.1875rem", fontWeight: 700, my: 2 }}
            role="status"
          >
            {T.registro.esperandoMensaje}
          </Box>

          {enlaceAcudiente && (
            <Box sx={{ mb: 2 }}>
              <Box
                component={EnlaceRouter}
                to={enlaceAcudiente}
                sx={{ color: C.enlace, fontWeight: 800 }}
              >
                {T.registro.abrirEnlaceAcudiente}
              </Box>
            </Box>
          )}
          <PixelButton
            variante="secundario"
            fullWidth
            component={EnlaceRouter}
            to="/ingresar"
          >
            {T.registro.volverAIniciar}
          </PixelButton>
        </Box>
      </TarjetaAcceso>
    );
  }

  return (
    <TarjetaAcceso ancho={540} aria-labelledby="titulo-registro">
      <Box component="form" onSubmit={alEnviar} noValidate>
        <Box
          component="h1"
          id="titulo-registro"
          sx={{
            typography: "h1",
            fontSize: { xs: "2rem", md: "2.25rem" },
            m: "8px 0 14px",
          }}
        >
          {T.registro.titulo}
        </Box>
        <LabeledField
          id={ID.nombre}
          etiqueta={T.registro.nombre}
          autoComplete="given-name"
          value={f.nombre}
          onChange={cambiar("nombre")}
          error={errores.nombre}
          inicio={<PersonOutlinedIcon />}
        />
        <LabeledField
          id={ID.correo}
          etiqueta={T.registro.correo}
          type="email"
          autoComplete="email"
          value={f.correo}
          onChange={cambiar("correo")}
          error={errores.correo}
          inicio={<MailOutlinedIcon />}
        />
        <LabeledField
          id={ID.contrasena}
          etiqueta={T.registro.contrasena}
          type={ver ? "text" : "password"}
          autoComplete="new-password"
          value={f.contrasena}
          onChange={cambiar("contrasena")}
          error={errores.contrasena}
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
        <LabeledField
          id={ID.fechaNacimiento}
          etiqueta={T.registro.fechaNacimiento}
          type="date"
          autoComplete="bday"
          value={f.fechaNacimiento}
          onChange={cambiar("fechaNacimiento")}
          error={errores.fechaNacimiento}
          inputProps={{ max: hoyIso() }}
        />
        <LabeledField
          id={ID.correoAcudiente}
          etiqueta={T.registro.correoAcudiente}
          type="email"
          value={f.correoAcudiente}
          onChange={cambiar("correoAcudiente")}
          error={errores.correoAcudiente}
          ayuda={T.registro.ayudaAcudiente}
          inicio={<MailOutlinedIcon />}
        />

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
            mb: errores.consentimiento ? 0.5 : 1.5,
          }}
        >
          <Checkbox
            id={ID.consentimiento}
            checked={f.consentimiento}
            onChange={(e) =>
              setF((x) => ({ ...x, consentimiento: e.target.checked }))
            }
            slotProps={{
              input: {
                "aria-describedby": errores.consentimiento
                  ? "registro-consentimiento-error"
                  : undefined,
              },
            }}
            sx={{
              color: C.enlace,
              p: 1.25,
              "&.Mui-checked": { color: C.morado },
            }}
          />
          <Box
            component="label"
            htmlFor={ID.consentimiento}
            sx={{ cursor: "pointer" }}
          >
            {T.registro.consentimiento}{" "}
            <Box
              component="button"
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setVerNota((v) => !v);
              }}
              aria-expanded={verNota}
              aria-controls="nota-datos"
              sx={{
                color: C.enlace,
                textDecoration: "underline",
                bgcolor: "transparent",
                border: 0,
                p: 0,
                font: "inherit",
                cursor: "pointer",
              }}
            >
              {T.registro.datosPersonales}
            </Box>
            .
          </Box>
        </Box>
        {verNota && (
          <Box id="nota-datos" sx={{ mb: 1.5, color: C.textoTenue }}>
            {T.registro.datosPersonalesNota}
          </Box>
        )}
        {errores.consentimiento && (
          <Box
            id="registro-consentimiento-error"
            role="alert"
            sx={{ color: "#FFB4B7", fontWeight: 700, mb: 1.5 }}
          >
            {errores.consentimiento}
          </Box>
        )}

        <PracticeMoneyNotice
          texto={[T.registro.avisoPractica]}
          sx={{ mb: 2 }}
        />
        <PixelButton
          type="submit"
          fullWidth
          disabled={enviando}
          sx={{ fontSize: "1.25rem" }}
        >
          {enviando ? T.registro.creando : T.registro.crear}
        </PixelButton>
        {errorGeneral && (
          <Box sx={{ mt: 2 }}>
            <MessageAlert tipo="error">{errorGeneral}</MessageAlert>
          </Box>
        )}
        <Box sx={{ mt: 2.5, textAlign: "center" }}>
          {T.registro.yaTienes}{" "}
          <Box
            component={EnlaceRouter}
            to="/ingresar"
            sx={{ color: C.enlace, fontWeight: 800 }}
          >
            {T.registro.iniciaSesion}
          </Box>
        </Box>
      </Box>
    </TarjetaAcceso>
  );
}
