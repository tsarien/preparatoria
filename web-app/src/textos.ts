import { formatoPesos } from "./dominio/dinero";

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
    resultado: "Mi resultado",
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
    completado: "Completado",
    verResultado: "Ver mi resultado",
    proximamente: "Próximamente",
    estafas: "Detectar estafas",
    arriendo: "Contrato de arriendo",
    ahorro: "Ahorro con metas",
    bloqueado: "bloqueado",
    errorCarga: "No pudimos cargar tu personaje. Intenta de nuevo.",
  },

  reto: {
    volver: "Volver a retos",
    titulo: "Distribuye tu primer salario",
    subtitulo: (salario: number) =>
      `Tu salario simulado es de ${formatoPesos(salario)}. Reparte todo el dinero entre las cinco categorías.`,
    avisoPractica: "Este dinero es de práctica. No es dinero real.",
    repartido: "Repartido",
    de: "de",
    faltan: "Faltan",
    sobran: "Sobran",
    montoAsignado: "Monto asignado",
    enviar: "Enviar reparto",
    enviando: "Enviando...",
    cancelar: "Cancelar",
    reintentar: "Reintentar",
    errorCampo: "Escribe un número entero de $0 o más.",
    exito: (xp: number) => `¡Reparto enviado! Ganaste ${xp} XP.`,
    yaCompletado:
      "Este reto ya lo completaste. Puedes volver a verlo, pero tu XP no cambia.",
    falla:
      "No pudimos calcular tu resultado. Tu reparto sigue guardado. Intenta de nuevo.",
    total: (total: number, salario: number, dif: number) =>
      total > salario
        ? `Tu reparto suma ${formatoPesos(total)}. Debe sumar exactamente ${formatoPesos(salario)}. Quita ${formatoPesos(dif)} e inténtalo de nuevo.`
        : `Tu reparto suma ${formatoPesos(total)}. Debe sumar exactamente ${formatoPesos(salario)}. Agrega ${formatoPesos(dif)} e inténtalo de nuevo.`,
    revisaCampos: "Revisa los campos marcados.",
    cuadra: "El reparto cuadra con tu salario.",
  },

  resultado: {
    titulo: "Tu resultado",
    puntaje: "Puntaje",
    xpGanado: (xp: number) => `+${xp} XP`,
    nota: "Si vuelves a enviar este reto, tu XP no cambia.",
    categoria: "Categoría",
    monto: "Monto",
    porcentaje: "% del salario",
    retro: "Retroalimentación",
    movimientos: "Movimientos",
    fecha: "Fecha",
    descripcion: "Descripción",
    volver: "Volver a mi personaje",
    vacio:
      "Aún no tienes movimientos. Completa tu primer reto para verlos aquí.",
    empezar: "Empezar reto",
    cargando: "Cargando tu resultado...",
    ingresoSalario: "Ingreso de salario",
    tuReparto: "Tu reparto",
  },

  retro: {
    basicoOk: "Cubriste lo básico: vivienda, comida y transporte.",
    basicoFalta: (lista: string) => `Te faltó cubrir lo básico: ${lista}.`,
    ahorroBajo: (p: string) =>
      `Tu ahorro es del ${p}. Una referencia común es el 20 %.`,
    ahorroCero: "Asignaste $0 a Ahorro. Intenta guardar una parte.",
    ahorroAlto: "Tu ahorro supera la referencia común del 20 %.",
    ahorroExacto: "Tu ahorro alcanza la referencia común del 20 %.",
    ocioOk: (p: string) =>
      `Tu dinero para Ocio (${p}) está dentro de lo recomendado.`,
    ocioAlto: (p: string) =>
      `Tu dinero para Ocio (${p}) está por encima de lo recomendado.`,
  },

  general: {
    paginaNoExiste: "No encontramos esta página.",
    volverInicio: "Volver al inicio",
    cargando: "Cargando...",
    errorInesperado: "Algo salió mal. Intenta de nuevo.",
  },
} as const;
