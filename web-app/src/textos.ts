export const T = {
  marca: "preparatorIA",
  saltarAlContenido: "Saltar al contenido",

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
  },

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
    abrirEnlaceAcudiente: "Abrir el enlace del acudiente (simulado)",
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
  },

  autorizacion: {
    titulo: "Solicitud de autorización",
    queHaceT: "Qué hace:",
    queHace: "reparte un salario simulado entre cinco categorías.",
    queDatosT: "Qué datos se guardan:",
    queDatos:
      "nombre, correo, fecha de nacimiento y sus decisiones en los retos.",
    queNoT: "Qué no pedimos:",
    queNo: "datos bancarios ni financieros de su familia.",
    autorizar: "Autorizar",
    noAutorizar: "No autorizar",
    gracias: (nombre: string) =>
      `Gracias. ${nombre} ya puede entrar a preparatorIA.`,
    rechazado: (nombre: string) =>
      `Listo. Registramos que no autorizas. ${nombre} no podrá entrar.`,
    tokenInvalido: "Este enlace no es válido o ya fue usado.",
    cargando: "Cargando la solicitud...",
    quiereUsar: (nombre: string) => `${nombre} quiere usar preparatorIA`,
  },

  barra: {
    personaje: "Mi personaje",
    hola: (nombre: string) => `Hola, ${nombre}`,
    billetera: "Billetera",
    nivel: (n: number) => `Nivel ${n}`,
    xp: (xp: number) => `${xp} / 500 XP`,
    cerrarSesion: "Cerrar sesión",
    abrirMenu: "Abrir menú",
    cerrarMenu: "Cerrar menú",
    navegacion: "Navegación principal",
    progresoXp: "Progreso de XP",
  },

  personaje: {
    titulo: "Mi personaje",
    cargando: "Cargando tu personaje...",
    salario: "Salario simulado",
    billetera: "Billetera",
    nivelXp: (n: number, xp: number) => `Nivel ${n} · ${xp} / 500 XP`,
    tuReto: "Tu reto",
    retoTitulo: "Distribuye tu primer salario",
    retoTexto: "Reparte tu salario en cinco categorías.",
    empezar: "Empezar reto",
    proximamente: "Próximamente",
    estafas: "Detectar estafas",
    arriendo: "Contrato de arriendo",
    ahorro: "Ahorro con metas",
    bloqueado: "bloqueado",
    errorCarga: "No pudimos cargar tu personaje. Intenta de nuevo.",
    retoPronto: "El reto se habilita en la siguiente versión.",
  },

  reto: {
    reintentar: "Reintentar",
  },

  general: {
    paginaNoExiste: "No encontramos esta página.",
    volverInicio: "Volver al inicio",
    cargando: "Cargando...",
    errorInesperado: "Algo salió mal. Intenta de nuevo.",
  },
} as const;
