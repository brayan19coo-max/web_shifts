/**
 * CONFIGURACIÓN DE LA MARCA
 * -------------------------------------------------------------
 * Aquí se personaliza el nombre, los textos, la moneda, el contacto,
 * el drop bloqueado y los sonidos del sitio.
 */

export const BRAND = {
  name: "Shift's",
  tagline: 'Rompiendo esquemas',
  description: 'Ropa urbana con alma de graffiti. Colecciones para tus días de base y drops para tus días de impulso.',
  logo: 'assets/images/logo.svg', // logo vectorial (letras blancas, contorno negro)
  logoSticker: 'assets/images/logo-sticker.svg', // con borde blanco tipo sticker (para fondos oscuros)
  locale: 'es-CO',
  currency: 'COP',
  // Envío gratis a partir de este valor (0 para desactivar la barra)
  freeShippingFrom: 250000,
  // Número de WhatsApp con código de país, sin "+" ni espacios.
  // Si lo dejas vacío, el checkout funciona en modo demostración.
  whatsapp: '573242887471',
  // Crew: canal de difusión de WhatsApp
  crew: {
    url: 'https://whatsapp.com/channel/0029VbCqmWhFXUugU8ZeLL2o',
    perks: [
      'Primero en enterarte de cada lanzamiento',
      'Claves de acceso anticipado',
      'Detrás de cámaras y sorpresas',
    ],
  },
  social: {
    instagram: 'https://www.instagram.com/shifts_st/',
    tiktok: 'https://www.tiktok.com/@shifts057',
  },
};

/**
 * DROP BLOQUEADO
 * -------------------------------------------------------------
 * Los productos con `drop: 'drop-03'` (en products.js) quedan ocultos
 * detrás de una clave hasta la fecha de lanzamiento. Si todavía no hay
 * productos con ese drop, al abrirse se muestra "Las piezas se revelan pronto".
 *
 * - releaseDate: fecha y hora del lanzamiento (con zona horaria de Colombia -05:00).
 *   Formato: 'AAAA-MM-DDTHH:MM:00-05:00'  (hora en formato 24 h: 7 p. m. = 19:00)
 * - earlyAccessDate: desde cuándo los que tienen la clave ya pueden comprar.
 * - offerEndDate: hasta cuándo dura el precio de oferta (salePrice) de las prendas del drop.
 * - autoUnlock: si es true, el drop se abre solo para todos cuando termina el contador.
 * - passwordHash: la clave NO se guarda en texto plano. Para cambiarla, abre
 *   /tools/generar-clave.html en el navegador, escribe tu nueva clave y
 *   pega aquí el código que te da. La clave no distingue mayúsculas/minúsculas.
 *
 * Nota: es un bloqueo para crear expectativa (acceso anticipado), no una
 * seguridad bancaria; alguien con conocimientos técnicos podría saltarlo.
 */
export const DROP = {
  id: 'drop-03',
  name: 'Drop 03',
  codename: 'X-Cops Division',
  subtitle: '',
  // Línea extra debajo del subtítulo (con un punto rojo de "grabando"). En '' no sale.
  tagline: 'THE SYSTEM IS WATCHING.',
  releaseDate: '2026-12-15T19:00:00-05:00',
  // Compra anticipada: quien ponga la clave puede comprar desde esta fecha
  // (antes de releaseDate). Si la clave se pone antes, ve las prendas pero
  // el precio sigue pixelado hasta aquí. En null = la clave solo deja ver.
  earlyAccessDate: null,
  // Oferta de lanzamiento: hasta esta fecha las prendas del drop se venden
  // a su "salePrice" (con el precio normal tachado). Después vuelven solas
  // al precio normal. En null = sin oferta.
  offerEndDate: null,
  timeZone: 'America/Bogota', // zona horaria en la que se muestra la fecha
  autoUnlock: true,
  passwordHash: 'b05f721f5d7136ef54912e8179a3f05926a6a9d8609a570f16b38180b97a8220',
  // Estética de rayos X: de vez en cuando el logo parpadea en estos colores
  // y en el fondo aparecen armas, cuchillos y dinero como en un escáner.
  // Para quitarla, borra "xray" (o pon xray: null).
  xray: {
    colors: [
      '#b0101c', // rojo sangre oscuro (camiseta negra)
      '#ff5cbe', // rosa (camiseta blanca y negra)
      '#9b4dff', // morado (camiseta negra)
    ],
  },
};

/**
 * NAVIDAD
 * -------------------------------------------------------------
 * - until: hasta cuándo se ve la web navideña (fondo rojo, mural de
 *   grafitis, esferas de SHIFT'S y Swaggy con gorro en El parche).
 *   Después de esa fecha la web vuelve sola al blanco y negro.
 * - music: la música del botón Música en temporada (un loop de Jingle Bells,
 *   de dominio público, compuesto con tools/musica-navidad.py).
 * - logo: el logo con gorro. El index.html ya lo trae puesto; fuera de
 *   temporada se cambia solo por BRAND.logoSticker.
 * - newYearFrom: desde cuándo la portada cambia a la cuenta regresiva de
 *   Año Nuevo (con fuegos artificiales) hasta XMAS.until.
 * - packId: el pack que se destaca en la portada (ver js/data/packs.js).
 *   Cuando el pack se acaba, la portada pasa a "Ver colección".
 *
 * Para quitar la Navidad del todo: borra este bloque, css/xmas.css,
 * js/components/xmas.js (y su línea en main.js) y la clase "xmas" del
 * <html> en index.html.
 */
export const XMAS = {
  until: '2027-01-01T00:00:00-05:00', // el 1 de enero vuelve el blanco y negro
  newYearFrom: '2026-12-26T00:00:00-05:00', // desde aquí la portada es la cuenta regresiva al año nuevo con fuegos artificiales
  logo: 'assets/images/shifts-4x.svg', // logo con gorro (reemplaza a BRAND.logoSticker en temporada)
  music: 'assets/sounds/navidad.mp3?v=932fa3fa', // villancico del botón Música (tools/musica-navidad.py)
  packId: 'xmas-bonnie-clyde',
  timeZone: 'America/Bogota',
};

/**
 * AYUDA (enlaces del pie de página)
 * -------------------------------------------------------------
 * Cada página se abre en una ventana al tocar su enlace en el pie.
 * Para cambiar un texto, edítalo aquí. Para ocultar una página, bórrala
 * (su enlace desaparece solo). Puedes agregar "guia-tallas" cuando tengas
 * las medidas.
 *   blocks: lista de bloques con título (title) y texto (text, o una
 *   lista de textos para varios párrafos)
 */
export const HELP = {
  envios: {
    title: 'Envíos',
    blocks: [
      { title: '¿A dónde enviamos?', text: 'A todo el país, con Inter Rapidísimo.' },
      {
        title: '¿Cuánto cuesta y cuánto tarda?',
        text: 'Depende de tu ciudad. Te confirmamos el costo y el tiempo de entrega por WhatsApp cuando haces tu pedido, antes de que pagues.',
      },
      { title: 'Tu pedido', text: 'Cada prenda sale en empaque personalizado Shift’s con stickers de regalo.' },
    ],
  },
  cambios: {
    title: 'Cambios y devoluciones',
    blocks: [
      {
        title: '¿No te quedó la talla?',
        text: 'Tienes 7 días desde que recibes tu pedido para pedir cambio de talla o color. La prenda debe estar sin usar, sin lavar y con su empaque. El cambio depende de que haya disponibilidad; si no hay, te devolvemos tu dinero. Los envíos del cambio van por cuenta tuya.',
      },
      {
        title: '¿Llegó con un defecto o no era lo que pediste?',
        text: 'Escríbenos con fotos dentro de los 15 días siguientes a la entrega. Te la cambiamos o te devolvemos el dinero, y los envíos los pagamos nosotros.',
      },
      {
        title: '¿Te arrepentiste?',
        text: 'Puedes devolver tu compra dentro de los 5 días hábiles siguientes a la entrega. La prenda debe volver como la recibiste y el envío de devolución corre por tu cuenta. Te devolvemos el dinero en máximo 15 días calendario.',
      },
      { title: 'No recibimos', text: 'Prendas usadas, lavadas, manchadas o con olores.' },
      { title: '¿Cómo lo pido?', text: 'Escríbenos por WhatsApp con tu nombre y una foto de la prenda.' },
    ],
    whatsapp: 'Hola Shift’s, necesito ayuda con un cambio o devolución.',
  },
};

/**
 * SONIDOS
 * -------------------------------------------------------------
 * Cada evento del sitio tiene un sonido. Si dejas `null`, se usa un
 * sonido sintetizado en tiempo real (no necesita archivos).
 *
 * Para usar tus propios sonidos, copia los archivos a /assets/sounds
 * y pon la ruta. Ejemplo:
 *   hover: 'assets/sounds/hover.mp3',
 *
 * Formatos recomendados: .mp3 o .ogg, cortos (< 1 s) y livianos.
 * `ambient` es la música de fondo: un loop largo (.mp3).
 */
export const SOUNDS = {
  hover: 'assets/sounds/hover.mp3?v=709187bb',         // pasar el mouse sobre botones/productos
  click: 'assets/sounds/click.mp3?v=f39f8c7c',         // clic en botones
  open: 'assets/sounds/open.mp3?v=5679890c',           // abrir carrito / vista rápida / menú
  close: 'assets/sounds/close.mp3?v=7b525840',         // cerrar paneles
  add: 'assets/sounds/add.mp3?v=d36ed1e9',             // agregar al carrito
  remove: 'assets/sounds/remove.mp3?v=c260218f',       // quitar del carrito
  success: 'assets/sounds/success.mp3?v=11176881',     // compra / suscripción exitosa
  error: 'assets/sounds/error.mp3?v=080a2560',         // validación fallida (falta talla, clave incorrecta)
  whoosh: '',                                          // transiciones (filtros, intro): sin archivo, usa el soplido suave de js/audio/synth.js
  tick: 'assets/sounds/tick.mp3?v=c3d23c3a',           // pequeños detalles (colores, cantidades, contador)
  note: 'assets/sounds/note.mp3?v=b1257806',           // letras de "Rompiendo esquemas" (se afina por letra)
  spray: 'assets/sounds/spray.mp3?v=06594c7f',         // clic en el logo (lata de aerosol)
  unlock: 'assets/sounds/unlock.mp3?v=bed277cb',       // drop desbloqueado
  ambient: 'assets/sounds/ambient.mp3?v=8160c148',     // música de fondo en loop
};

/**
 * SWAGGY — el brother de la marca
 * -------------------------------------------------------------
 * Nutria con lentes deportivos oscuros. Vive en "El parche", donde se
 * puede interactuar con él y entrar al arcade de mini juegos.
 * Las frases se escogen al azar según lo que pase.
 */
export const SWAGGY = {
  name: 'Swaggy',
  spotName: 'El parche de Swaggy',
  // Frases: se escoge una al azar. Puedes agregar, quitar o cambiar las que quieras.
  phrases: {
    // Al entrar al parche
    greet: ['¡Epa! Llegaste justo a tiempo 😎', 'Bienvenido al parche. Aquí no se entra, se llega.', 'Uy, ese outfit… me gusta cómo vienes.', '¿Qué más pues? Póngase cómodo.'],
    // Al volver después de 2 días o más
    back: ['¡Volviste! Te estaba guardando el puesto 🥹', 'Mira quién regresó… el que era.', 'Te demoraste, pero valió la pena.'],
    // Al tocarlo
    tap: ['¡Epa! Con cuidado, que estoy recién planchado.', 'Jaja, eso hace cosquillas 😂', '¿Me llamaste? Aquí estoy.', 'Tócame otra vez y te hago un paso.', 'Rompiendo esquemas 😎', '¿Ya viste lo que viene en el drop? 👀'],
    // Al acariciarlo (pasar el dedo/mouse por encima)
    pet: ['Uff… así sí 😌', 'Eso, justo detrás de la oreja.', 'Con cariño, como hacemos la ropa.'],
    // Al tocarlo demasiado
    annoyed: ['¡Ey, ey! Los lentes no se tocan 😤', 'Suave, que me despeinas.', 'Ya, ya… respeto con el brother.', 'Me vas a arrugar el outfit.'],
    // Cuando se duerme
    sleepy: ['…zzz', 'Soñando con el próximo drop…', 'Cinco minutos más…'],
    // Al despertarlo
    wake: ['¡Estoy despierto! …casi.', '¿Eh? ¿Quién? Ah, eras tú 😅', 'Uy, me dormí. ¿Me perdí de algo?'],
    // Lo que dice solo, cuando nadie lo toca
    idle: ['¿Jugamos algo o qué?', 'El arcade está ahí, eh 👉', 'Día de base o día de impulso: ¿qué eres hoy?', 'Estos lentes no me los quito ni para dormir.', 'Fuera de la ley 🤫', 'Yo con esta cadena y tú con ese estilo… qué combo.'],
    // Cuando se sube los lentes y guiña
    glasses: ['Te guiño, pero no le digas a nadie 😉', 'Sí, hay ojos aquí debajo.'],
    // Cuando baila
    dance: ['Esta es mi canción 🎶', 'Mira este paso, brother.'],
    // Cuando se estira
    stretch: ['Aaaah… estiramiento de nutria.'],
    // Burbuja del botón flotante
    invite: ['¿Jugamos? 🕹️', 'Ven al parche 👀', 'Psst… por aquí 🦦', 'Tengo un juego para ti.'],
    // Al cambiarle la ropa en el clóset
    closet: ['¿Cómo me veo? 😎', 'Este outfit es otro nivel.', 'Ropa nueva, actitud nueva.', 'Con esto salgo a la calle de una.'],
    // Al volver del juego al parche
    home: ['¿Otra o qué?', 'Buena esa. ¿Revancha?', 'Descansa los dedos y vuelve.'],
    // Al perder en un juego
    gameOver: ['Casi, casi. Otra más.', 'Nada mal… pero yo sé que das más.', 'Esa estuvo cerca 😅', 'Tranqui, hasta los grandes caen.'],
    // Al romper el récord
    record: ['¡Récord nuevo! Eres una leyenda 🔥', 'Rompiste el récord. Respeto 😎', 'Eso merece un aplauso 👏'],

    // ----- Swaggy por la página -----
    // Cuando se asoma al llegar a cada sección (una vez por visita)
    sections: {
      tienda: ['Pilas con esto, que se va rápido 👀', 'Aquí está lo bueno.', 'Yo me llevaría todo, pero no tengo bolsillos.'],
      drop: ['Shhh… aquí se guarda lo que viene 🤫', '¿Tienes la clave? Yo no he dicho nada.'],
      lookbook: ['Toca la portada y mira las cartas 🃏', 'Qué fotos, brother. Míralas todas.'],
      nosotros: ['Léela, que la escribimos con cariño.', 'Esta es la historia del parche.'],
      crew: ['En el Crew sueltan las claves primero 🤫', 'Únete al Crew, nos vemos allá.'],
      footer: ['¿Ya te vas? Vuelve pronto 🦦', 'Llegaste al final… o al comienzo 😎'],
    },
    // Carrito
    cartAdd: ['¡Buena elección! 🔥', 'Eso te va a quedar brutal.', 'Uy, ese es de los míos.'],
    cartRemove: ['Nooo, ¿por qué? 🥲', 'Me dolió, pero te entiendo.', 'Bueno… él se lo pierde.'],
    checkout: ['¡Eso! Nos vemos en WhatsApp 🥳', 'Pedido listo. ¡A estrenar! 🔥'],
    // Dentro de la bóveda cuando se abre el drop
    vault: ['Fuera de la ley 😎', 'Yo no vi nada… 🤫'],
    // Swaggy escondido: lo que dice cuando alguien lo encuentra
    secret: ['¡Me encontraste! 👀', 'Shhh… no le digas a nadie que me escondo aquí.', 'Pista: las claves se sueltan en el Crew 🤫', 'Pista: el drop se abre solo cuando llega la hora ⏰', 'Tienes buen ojo. Eso se nota hasta en cómo te vistes 😎', 'Me escondo bien, pero tú buscas mejor.'],

    // ----- Más frases por la web -----
    // Al cerrar una prenda que estabas mirando ({name} = la prenda)
    afterView: ['La {name} te estaba mirando también 👀', 'Esa {name} no se va a comprar sola, eh.', 'Buen ojo con la {name}.', 'Mírala por detrás también, ahí está lo bueno.'],
    // Si vuelves otro día, recuerda lo último que miraste
    remember: ['¿Todavía pensando en la {name}? Yo también 👀', 'Volviste por la {name}, ¿cierto? Te entiendo.', 'La {name} sigue aquí… por ahora.'],
    // Carrito y envío gratis ({falta} = lo que falta)
    almostFree: ['Te faltan {falta} para el envío gratis 👀', 'Uy, a {falta} del envío gratis…'],
    freeShipping: ['¡Envío gratis desbloqueado! 🚚', 'Listo, el envío va por nuestra cuenta 📦'],
    // Clave incorrecta en el drop
    dropWrong: ['Esa no es, brother 😅', 'Casi… pero no. Las claves salen en el Crew.', 'Intenta otra, que yo no te la puedo decir 🤐'],
    // Al tocar el campo de la clave del drop
    dropKey: ['No estoy mirando, escribe tranquilo 🙈', 'Yo no vi nada 🙈', 'Tápate, que hay ojos por todos lados 👀'],
    // Último minuto antes del lanzamiento
    dropFinal: ['¡Ya casi! No te muevas de aquí ⏰', 'Último minuto… ¿sientes eso?', 'Prepárate, que esto se abre ya.'],
    // Al cambiar de drop en el lookbook
    lookbookSwitch: ['Ese drop fue una locura.', 'Clásico. Todavía lo uso.', 'Mira cómo hemos crecido 🥹'],
    // Si bajas la página muy rápido (una vez por visita)
    scrollFast: ['¡Ey, más despacio! Te estás saltando lo bueno 😵‍💫', 'Frena, frena, que me mareo 🌀'],
    // Frases escondidas: salen muy de vez en cuando al tocarlo
    rare: [
      'Si lees esto, eres de los reales 🫡',
      'Esta frase sale muy poco. Tómale captura 📸',
      'Psst… en el Crew pasan cosas que aquí no salen.',
      'Dato: las nutrias se toman de la mano para no separarse. Como el parche.',
      'Doble clic al logo del drop. No te digo más.',
    ],
  },

  // Frases que cambian con el drop activo (DROP.id en config): se suman a las de arriba
  byDrop: {
    'drop-03': {
      sections: {
        drop: ['El sistema te está mirando 👁️', 'Aquí se escanea todo… hasta las intenciones 🔍', 'X-Cops Division: nadie entra sin clave.'],
        tienda: ['Todo lo que ves aquí pasó por el escáner 🔍'],
      },
      idle: ['Estos lentes ven a través de todo 😎', 'Psst… algo se está escaneando en el drop.', 'The system is watching… y yo también 👀'],
      tap: ['¡Alto ahí! Era broma 🚨', 'Manos arriba… para el selfie 📸'],
      dropWrong: ['Acceso denegado 🚨', 'El escáner dice que no.'],
      secret: ['Pista: X-Cops sale el 15 de diciembre a las 7 de la noche ⏰'],
    },
  },

  // Frases por fecha y hora (salen a veces, mezcladas con las normales).
  // from/to = 'MM-DD' · days = días del mes · weekday = 0 domingo … 6 sábado · hours = [desde, hasta)
  dates: {
    navidad: { from: '12-01', to: '12-25', phrases: ['¿Ya tienes el regalo? Yo digo que una Shift’s 🎁', 'Navidad sin estrenar no es Navidad 🎄'] },
    anoNuevo: { from: '12-26', to: '01-06', phrases: ['Año nuevo, outfit nuevo 🎆', 'Este año también rompemos esquemas.'] },
    quincena: { days: [14, 15, 16, 29, 30, 31, 1], phrases: ['¿Ya cayó la quincena? 👀', 'Quincena y drop nuevo… qué casualidad.'] },
    viernesNoche: { weekday: 5, hours: [18, 24], phrases: ['Viernes en la noche… ¿y ese outfit para salir?', 'Hoy se sale bien vestido 😎'] },
    madrugada: { hours: [0, 5], phrases: ['¿Qué haces despierto a esta hora? Yo cuidando la tienda 🌙', 'Las mejores compras se hacen de madrugada 🦉'] },
  },
  // Clóset: la ropa que se le puede poner a Swaggy (en El parche → 👕 Clóset).
  // unlock: cómo se gana (sin unlock = disponible de una):
  //   'days3'  → visitar la web 3 días distintos
  //   'drop03' → desbloquear el Drop 03 (con la clave o cuando salga)
  //   'found3' → encontrar a Swaggy escondido 3 veces
  looks: [
    { id: 'base', name: 'Al natural' },
    { id: 'clyde-roja', name: 'Clyde negra/roja' },
    { id: 'clyde-azul', name: 'Clyde blanca/azul' },
    { id: 'bonnie', name: 'Bonnie negra/rosa' },
    { id: 'saint', name: 'Saint Mode', unlock: 'days3', hint: 'Visita la web 3 días distintos' },
    // locked: true = bloqueado para todos (no se puede ganar todavía). Quita "locked" cuando salga el drop.
    { id: 'xcops', name: '???', unlock: 'drop03', locked: true, hint: 'Llega con el Drop 03' },
    { id: 'pijama', name: 'Pijama', unlock: 'found3', hint: 'Encuentra a Swaggy escondido 3 veces' },
  ],
  // Premio de los mini juegos. En null = sin premio.
  // Ejemplo: { minScore: 60, text: '10 % de descuento en tu próxima compra' }
  // Para que aplique a un solo juego, agrega game: 'flap' | 'tapdrop' | 'stack' | 'combo' | 'guard' | 'rhythm' | 'runner' | 'catch'.
  // Quien lo gane recibe un botón para reclamarlo por WhatsApp con su puntaje.
  prize: null,
};

/** Volúmenes por defecto (0 a 1). */
export const AUDIO = {
  sfxVolume: 0.7,
  musicVolume: 0.35,
  gameMusicVolume: 0.55, // música de los mini juegos
  // Ajustes por sonido:
  // - volume: 0 a 1, relativo al volumen general de efectos
  // - cooldown: milisegundos mínimos entre una repetición y la siguiente
  perSound: {
    hover: { volume: 0.45, cooldown: 250 },
    tick: { cooldown: 30 },
  },
};
