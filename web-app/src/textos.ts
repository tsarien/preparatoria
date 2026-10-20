export const T = {
  marca: "preparatorIA",
  saltarAlContenido: "Saltar al contenido",

  // Inicio de sesión
  ingresar: {
    titulo: "Inicia sesión",
    correo: "Correo electrónico",
    contrasena: "Contraseña",
    entrar: "Entrar",
    entrando: "Entrando...",
    sinCuenta: "¿Aún no tienes cuenta?",
    registrate: "Regístrate",
    autorizacionPendiente:
      "Tu acudiente aún debe autorizarte. Cuando lo haga podrás entrar.",
    credenciales:
      "Correo o contraseña incorrectos. Revisa los datos e inténtalo de nuevo.",
    mostrarContrasena: "Mostrar contraseña",
    ocultarContrasena: "Ocultar contraseña",
    camposVacios: "Escribe tu correo y tu contraseña.",
    pendiente:
      "Tus datos están completos. El inicio de sesión se conecta en la siguiente versión.",
  },

  // Registro
  registro: {
    titulo: "Crea tu cuenta",
    nombre: "Nombre",
    correo: "Correo electrónico",
    contrasena: "Contraseña",
    fechaNacimiento: "Fecha de nacimiento",
    correoAcudiente: "Correo de tu acudiente",
    ayudaAcudiente: "Si eres menor de 18 años, tu acudiente debe autorizarte.",
    consentimiento: "Acepto el tratamiento de mis",
    datosPersonales: "datos personales",
    avisoPractica:
      "Aquí manejas dinero de práctica. No pedimos datos bancarios.",
    crear: "Crear cuenta",
    creando: "Creando tu cuenta...",
    yaTienes: "¿Ya tienes cuenta?",
    iniciaSesion: "Inicia sesión",
    esperandoTitulo: "Esperando autorización",
    esperandoMensaje:
      "Enviamos un correo a tu acudiente. Cuando lo autorice podrás entrar.",
    volverAIniciar: "Volver a inicio de sesión",
    errNombre: "Escribe tu nombre.",
    errCorreo: "Escribe un correo válido, por ejemplo nombre@correo.com.",
    errContrasena: "La contraseña debe tener al menos 8 caracteres.",
    errFecha: "Escribe tu fecha de nacimiento.",
    errFechaFutura: "La fecha de nacimiento no puede ser futura.",
    errAcudiente: "Escribe el correo de tu acudiente para continuar.",
    errConsentimiento:
      "Debes aceptar el tratamiento de tus datos personales para crear la cuenta.",
    errCorreoEnUso:
      "Ese correo ya está registrado. Inicia sesión o usa otro correo.",
    datosPersonalesNota:
      "En este prototipo los datos se guardan solo en este navegador. Usa datos ficticios.",
    pendiente:
      "Tus datos están completos. La creación de la cuenta se conecta en la siguiente versión.",
  },

  // Generales
  general: {
    paginaNoExiste: "No encontramos esta página.",
    volverInicio: "Volver al inicio",
    cargando: "Cargando...",
    errorInesperado: "Algo salió mal. Intenta de nuevo.",
  },
} as const;
