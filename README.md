# Shift's — Rompiendo esquemas

Tienda web interactiva para la marca de ropa urbana **Shift's**, en blanco y negro con estilo graffiti: cursor personalizado, eslogan que suena como instrumento, drop bloqueado con clave, contador y logo girando en 3D, tarjetas con efecto 3D, carrito con animaciones, lookbook con scroll horizontal, música de fondo y efectos de sonido en toda la interfaz.

🌐 **Sitio publicado:** https://brayan19coo-max.github.io/web_shifts/

Hecha con **HTML, CSS y JavaScript puro, organizado en módulos ES**: no necesita frameworks, dependencias ni compilación.

## Cómo verlo

Los módulos de JavaScript no funcionan abriendo el `index.html` con doble clic (el navegador lo bloquea por seguridad), así que hay que servirlo con un servidor local. Cualquiera de estas opciones sirve:

```bash
# Con Python
python3 -m http.server 8000

# o con Node
npx serve .
```

Luego abre <http://localhost:8000>.
En VS Code también sirve la extensión **Live Server** (clic derecho en `index.html` → *Open with Live Server*).

## Personalizar

| Quiero cambiar…                                     | Archivo                          |
|-----------------------------------------------------|----------------------------------|
| Nombre, eslogan, moneda, WhatsApp, redes            | `js/config.js` → `BRAND`         |
| Drop bloqueado: nombre, fecha, clave                | `js/config.js` → `DROP`          |
| Navidad: hasta cuándo, logo con gorro, pack destacado | `js/config.js` → `XMAS`        |
| Packs (precio, prendas, fecha de cierre)            | `js/data/packs.js`               |
| Link y beneficios del Crew (WhatsApp)               | `js/config.js` → `BRAND.crew`    |
| Logo (vectorial)                                    | `assets/images/logo.svg` y `logo-sticker.svg` (tu archivo de Inkscape queda en `logo-original.svg`) |
| Sonidos y volúmenes                                 | `js/config.js` → `SOUNDS`, `AUDIO` |
| Productos, precios, tallas, colores, fotos          | `js/data/products.js`            |
| Colores de la marca y tipografías                   | `css/base.css` → `:root`         |
| Textos del lookbook, manifiesto, footer             | `index.html`                     |

- **Fotos reales:** agrega `images: ['assets/images/mi-foto.jpg', …]` a un producto (una por color, en el mismo orden que `colors`). Si no hay fotos, se muestra una ilustración de la prenda teñida con el color elegido.
- **Pedidos por WhatsApp:** configurado al +57 324 288 7471. El botón *Finalizar compra* abre WhatsApp con el pedido ya escrito (productos, tallas, colores y total).
- **Sonidos:** mira [`assets/sounds/LEEME.md`](assets/sounds/LEEME.md) para ver qué sonido va en cada evento y dónde conseguirlos.

## Cómo agregar productos

Todo está en **`js/data/products.js`**. Al principio del archivo hay una plantilla comentada. Pasos:

1. Copia un bloque `{ ... },` existente (o la plantilla) y pégalo dentro de `PRODUCTS`.
2. Cambia los datos:

```js
{
  id: 'hoodie-graffiti',           // único, sin espacios ni tildes
  name: 'Hoodie Graffiti',
  category: 'hoodies',             // camisetas | hoodies | chaquetas | pantalones | accesorios
  type: 'hoodie',                  // dibujo si no hay foto: tee | hoodie | jacket | pants | cap | tote
  price: 189000,                   // sin puntos ni $
  tag: 'Nuevo',                    // opcional
  description: 'Felpa de 420 g con el logo bordado.',
  colors: [
    { name: 'Negro', hex: '#111111' },
    { name: 'Blanco', hex: '#f4f4f4' },
  ],
  sizes: ['S', 'M', 'L', 'XL'],
  images: [                        // opcional: una foto por color, mismo orden
    'assets/images/productos/hoodie-graffiti-negro.jpg',
    'assets/images/productos/hoodie-graffiti-blanco.jpg',
  ],
  drop: 'drop-02',                 // opcional: lo esconde en el drop bloqueado
},
```

3. Guarda las fotos en `assets/images/productos/` (.jpg o .webp, formato vertical 4:5 o cuadrado, fondo liso, idealmente < 300 KB).
4. Recarga la página. Si algo no aparece, revisa que no falten comas, llaves o comillas.

Para agregar una categoría nueva, añádela en `CATEGORIES` (el mismo archivo).

**Agotados:** agrega `soldOut: true,` a un producto para mostrarlo con el sello "Sold out" (se ve, pero no se puede comprar), o `soldOutSizes: ['S', 'M'],` para agotar solo algunas tallas.

## Sonido en el iPhone

Safari del iPhone calla el audio de las páginas cuando el interruptor de silencio está puesto. `js/audio/audio-session.js` le dice a Safari que la web es reproducción (como un video) cuando el usuario activa el sonido, así suenan la música y los efectos igual que en el PC; El parche (`swaggy3d.html`) hace lo mismo. Si iOS pausa el audio (una llamada, bloquear la pantalla), se reactiva solo en el siguiente toque.

## Navidad y packs

- **Temporada:** todo lo navideño (fondo rojo, mural de grafitis, esferas de SHIFT'S y Swaggy, logo con gorro y Swaggy con gorro en El parche) se ve hasta `XMAS.until` en `js/config.js`. Después (desde el 1 de enero) la web vuelve sola al blanco y negro, con el logo normal.
- Los estilos están en `css/xmas.css` (paleta de 5 colores al inicio del archivo) y la decoración en `js/components/xmas.js`. Las imágenes están en `assets/images/navidad/`.
- **Packs:** se definen en `js/data/packs.js` (prendas, precio y `endsAt`). En la portada, el botón *Arma tu pack* abre una ventana donde se elige color y talla de cada prenda; el pack entra al carrito como una sola línea y sale detallado en el pedido de WhatsApp. Cualquier botón con `data-pack-open="id-del-pack"` abre esa ventana.
- La portada (`js/components/pack-hero.js`) muestra el precio, el descuento y un contador hasta `endsAt`. Cuando el pack se acaba (incluso con la página abierta) pasa a *Ver colección* y los packs guardados en los carritos desaparecen solos.
- **Música navideña:** en temporada el botón *Música* pone `assets/sounds/navidad.mp3`, un loop de villancico clásico sobre *Jingle Bells* (dominio público) compuesto con código en `tools/musica-navidad.py` (celesta, campanitas, cuerdas, bajo, cascabeles y campanas). Desde el 1 de enero vuelve sola `ambient.mp3`.
- **Regalo y cupones en el carrito** (`js/components/cart-extras.js`, `js/core/checkout-store.js`): la casilla *Es un regalo* con mensaje para la tarjeta (máx. 200 letras) y el campo *Código de descuento*. Ambos salen en el pedido de WhatsApp. Los códigos se definen en `js/data/coupons.js` (porcentaje y fecha de vencimiento).
- **Atrapa los regalos:** juego del arcade de Swaggy que solo sale en temporada (`season: 'xmas'` en `js/components/swaggy/games/index.js`). Al hacer 40 puntos o más gana el código `SWAGGY10` (10 %) y lo puede poner en su carrito con un botón. Se cambia en `prize: { minScore, coupon }`.
- **Pídeselo a alguien** (`js/components/ask-gift.js`): en la portada, en la ventana del pack y en la vista rápida de cada prenda. Abre el menú de compartir del celular (o WhatsApp en compu) con un link `?pack=…` o `?prenda=…` que abre directo eso en la web.
- **Año Nuevo** (`js/components/new-year.js` y `fireworks.js`): desde `XMAS.newYearFrom` (26 de diciembre) la portada es una cuenta regresiva al año nuevo con fuegos artificiales; a la medianoche dice *¡Feliz 2027!* y los fuegos se vuelven lluvia.
- **Quitar la Navidad del todo:** borra `XMAS` de `config.js`, `css/xmas.css`, `js/components/xmas.js` (y su línea en `main.js`) y la clase `xmas` del `<html>` en `index.html`.

## Lookbook

Se edita en **`js/data/lookbook.js`**: título, temporada, la **portada** (`cover`, la carta de arriba del mazo; al tocarla salen los looks como cartas) y la lista de looks (nombre, frase, foto y colores de la tarjeta). Las fotos van en `assets/images/lookbook/` (verticales, .jpg o .webp, < 400 KB). Las del Drop 01 (Saint Mode) son de @crisstian._s y se optimizaron de 35 MB a 1.5 MB (1000×1500 px).

## Drop bloqueado con clave

Drop actual: **Drop 02 — Bonnie & Clyde** · *FUERA DE LA LEY. DENTRO DEL DROP.* · 20 de octubre, 7:00 p. m.

- Se configura en `js/config.js` → `DROP` (nombre, apodo, frase, fecha, clave).
- Los productos con `drop: 'drop-02'` no salen en la tienda: aparecen en la sección del drop cuando se abre. Si todavía no hay ninguno, se muestra "Las piezas se revelan pronto 👀".
- **Clave:** se comparte en el Crew. No distingue mayúsculas. Para cambiarla, abre `/tools/generar-clave.html`, escribe la nueva clave y pega el código en `DROP.passwordHash`. La clave nunca queda escrita tal cual en el código.
- **Animación de bóveda:** se abre una caja fuerte (perilla, manija, pestillos y puerta) al poner la clave correcta, cuando el contador llega a cero con la página abierta y la primera vez que alguien ve el drop ya lanzado. Se puede saltar con clic o Esc.
- Con `autoUnlock: true`, el drop se abre solo para todos a la hora del lanzamiento.
- Quien lo desbloquea queda desbloqueado en ese navegador.
- Es un bloqueo "de expectativa": sirve para crear hype, pero alguien con conocimientos técnicos podría saltarlo.
- Para un drop nuevo: cambia `id`, `name`, `codename`, `subtitle` y `releaseDate` en `DROP` y usa ese mismo `id` en los productos.

## Swaggy — el brother de la marca

Nutria con lentes deportivos oscuros. En la página se ve el **Swaggy 3D** (el modelo de la escena `Swaggy de Shift's`, grabado cuadro por cuadro en `assets/images/swaggy/3d/`, reproducido por `js/components/swaggy/sw3d.js`). Botón flotante (abajo a la izquierda) que abre **El parche de Swaggy**:
- **La calle 3D:** si el navegador tiene WebGL, el parche abre `swaggy3d.html` (la calle de Swaggy en 3D, cel shading, con el gato, las palomas, el Viejo Chigüi y la vitrina) dentro de un iframe. Ahí lo tocas, le pasas cosas, se enoja, come, duerme y se acuerda de ti. En la calle hay una **máquina de arcade**: si la tocas, Swaggy camina hasta ella, se pone a jugar y se abre el arcade de la web (también con el botón **▶ Arcade** de arriba). Mientras juegas, la calle se pausa para no gastar batería, y al volver Swaggy reacciona a tu puntaje. Usa Three.js guardado en `assets/vendor/three/`. Sin WebGL queda el Swaggy de siempre.
  - `swaggy3d.html` se genera desde el proyecto de la calle 3D (no se edita a mano).
  - Rendimiento de la calle: al arrancar, todo lo que no se mueve se junta en una malla por material (`bakeStatic`) y las piezas hermanas de palomas, arcade y vitrina también (`bakeLocal`): la calle pasó de ~700 a ~370 dibujos por cuadro. Con `swaggy3d.html?debug` quedan `scene` y `renderer` en `window.__swgDebug` para revisarla desde la consola.
  - La web y la calle se hablan con mensajes (`postMessage`, solo del mismo sitio): `swaggy:arcade` (la calle pide abrir el arcade), `swaggy:result` (la web le cuenta el puntaje), `swaggy:pause`, `swaggy:say` (que diga una frase) y `swaggy:season` (en Navidad la calle se pone en modo invierno: sale con gorro 🎅 y aparece el botón *Gorro*, la calle queda nevada y sigue nevando, hay un arbolito con regalos donde estaba el cono, luces que titilan en la pared y la vitrina, no llueve, y cuando Swaggy baila suena *Jingle Bells* con cascabeles). Todo eso está en `swaggy3d.html`, en la parte «Navidad».
- **Arcade pixel art:** todos los juegos se ven como máquina de arcade: el lienzo se dibuja a baja resolución (cada pixel del juego mide 2 o 3 de pantalla), con una paleta fija de 40 colores y tramado, letra *Press Start 2P*, marco de máquina y líneas de pantalla CRT. Está en `games/pixel.js`; con `PIXEL.enabled = false` vuelve al dibujo normal.
- **Por toda la página:** se asoma por un borde al llegar a cada sección (una vez por visita), celebra cuando agregas algo al carrito, se pone triste si lo quitas, baila cuando haces el pedido y sale en la bóveda cuando se abre el drop. Además está **escondido** en algún lugar (solo asoman las orejas y los lentes): si lo encuentras y lo tocas, te dice algo o te da una pista y se esconde en otro lado. Código en `js/components/swaggy/roam.js`.
- **Arcade** con 8 mini juegos (el récord de cada uno se guarda en el navegador de cada persona):
  - **Swaggy Flap:** vuela con la lata de propulsor entre muros; un toque = un impulso. Un golpe y se acaba. Cada 10 muros cambia el escenario (barrio → azoteas → metro → neón → tormenta) y desde el metro hay muros que suben y bajan.
  - **Tap the Drop:** para el contador del lanzamiento lo más cerca de 00.000. Combos, y desde la ronda 4 los números se esconden.
  - **Stack Drop:** apila prendas dobladas; lo que sobresale se corta. Caídas perfectas = combo. El paisaje sube con la torre: calle → edificios → azoteas → nubes (con viento) → espacio.
  - **Combo Spray:** une 3 o más latas del mismo color en 60 s; cadenas y bombas de pintura suman tiempo.
  - **Esquiva al guardia:** mantén presionado para pintar el muro y suelta cuando el guardia voltee. Cada 2 muros cambia el escenario; desde el muro 3 hay un perro que se despierta con el ruido y desde el muro 5 una cámara de seguridad que barre el muro.
  - **Ritmo Shift's:** toca los 3 carriles al ritmo; cada acierto suena una nota y el beat se acelera. La tarima cambia con la velocidad (garaje → block party → disco → tarima → festival) con público que salta al beat.
  - **Escape del muro:** corre y salta conos, canecas y vallas (doble salto). Cada 300 puntos cambia el escenario (barrio → puente → metro → azoteas → tormenta → neón), cada uno con su propio obstáculo.
  - Los fondos de los escenarios están en `js/components/swaggy/games/scenes.js`; la lista de sprites para el arte final, en `assets/images/juegos/LEEME.md`.
  - **Animaciones:** Swaggy se anima cuadro por cuadro en los juegos con el modelo 3D grabado (correr en 4 patas, saltar, aletear, pintar, bailar…): tiras en `assets/images/juegos/3d/`, cargadas por `games/poses.js`.
  - **Música:** cada juego tiene su beat hecho con código (`games/music.js`: estilos calle, rápido y tensión) que sube de intensidad con los niveles; en Ritmo Shift's el beat va sincronizado con las latas. Botón ♪ en el juego para apagarla. Se apaga también con el botón de sonido del sitio.
  - **Atrapa la lata:** atrapa las latas buenas y esquiva las negras.
  - Para agregar más juegos: `js/components/swaggy/games/index.js`. Cada juego se descarga solo cuando alguien lo abre (`load`), así la web no baja los 8 juegos al entrar.
- Nombre, frases (una lista por situación: saludo, toque, caricia, molesto, dormido, despertar, cosas que dice solo, juego…) y premio se editan en `js/config.js` → `SWAGGY`. El premio (`prize`) está apagado; si lo activas, quien lo gane lo reclama por WhatsApp con su puntaje (con `game: 'runner'`, por ejemplo, aplica solo a ese juego).
- **Ya no hay Swaggy 2D:** en la página es el Swaggy 3D grabado (`sw3d.js`), en el parche es la calle 3D (`swaggy3d.html`) y en los juegos son tiras del 3D (`games/poses.js`, `assets/images/juegos/3d/`).

## Estructura

```
index.html                 Estructura de la página
swaggy3d.html              La calle 3D de Swaggy (se abre dentro del parche)
css/
  base.css                 Variables de diseño (colores, fuentes), reset
  layout.css               Header, menú móvil, secciones, footer
  components.css           Botones, cursor, tarjetas, modal, carrito, toasts
  sections.css             Loader, hero, marquee, lookbook, manifiesto, crew
  drop.css / vault.css     Drop bloqueado y animación de la bóveda
  pack.css                 Ventana "Arma tu pack" y su línea en el carrito
  xmas.css                 Todo lo navideño (tema, mural, esferas, portada del pack)
  animations.css           Keyframes y revelados al hacer scroll
js/
  main.js                  Punto de entrada: inicializa cada módulo
  config.js                ⭐ Configuración de marca y sonidos
  data/products.js         ⭐ Catálogo
  data/lookbook.js         ⭐ Looks del lookbook
  data/packs.js            ⭐ Packs (varias prendas a precio especial)
  core/
    bus.js                 Bus de eventos entre módulos
    store.js               Store reactivo mínimo
    cart-store.js          Estado del carrito: prendas y packs (se guarda en el navegador)
    season.js              ¿Es temporada navideña?
  audio/
    sound-manager.js       Carga, reproduce y controla sonidos/música
    synth.js               Sonidos sintetizados (respaldo sin archivos)
  components/
    loader.js              Pantalla de entrada (con / sin sonido)
    drop-lock.js           Drop bloqueado: contador, clave, desbloqueo
    logo3d.js              Logo girando en 3D (se puede arrastrar)
    vault.js               Animación de caja fuerte al abrir un drop
    xmas.js                Decoración navideña y logo con gorro
    pack-hero.js           Portada del pack: precio, contador y fin del pack
    pack-builder.js        Ventana "Arma tu pack" (color y talla de cada prenda)
    modal.js               Abrir/cerrar ventanas (foco, Esc, scroll)
    swaggy/                Swaggy: 3D en la página (sw3d.js), el parche (spot.js) y juegos (games/, pixel.js = modo arcade)
    cursor.js              Cursor personalizado
    header.js              Cabecera, controles de sonido, menú móvil
    hero.js                Logo musical + parallax
    magnetic.js            Botones magnéticos
    product-art.js         Ilustraciones SVG de prendas
    product-card.js        Tarjeta con inclinación 3D y colores
    product-grid.js        Grilla y filtros
    quick-view.js          Modal de vista rápida
    cart.js                Carrito lateral, checkout, confeti
    lookbook.js            Carrusel del lookbook (arrastre con mouse / dedo)
    lookbook-deck.js       Mazo con portada: al tocarla salen los looks como cartas
    manifesto.js           Texto que se ilumina con el scroll
    crew.js                Sección Crew (canal de WhatsApp)
    reveal.js              Animaciones de entrada
    toast.js               Notificaciones
  utils/                   Helpers de DOM, formato, almacenamiento y sha256
tools/
  generar-clave.html       Genera el código de una nueva clave del drop
  version.py               Pone huellas anti-caché a los JS, CSS y sonidos
assets/
  sounds/                  Tus sonidos (ver LEEME.md)
  images/                  Logo, favicon y productos/ (tus fotos)
```

Cada componente es independiente y se comunica con los demás a través del **bus de eventos** o del **store del carrito**. Para quitar una sección, borra su bloque en `index.html` y su línea `init…()` en `js/main.js`.

## Sonido en el HTML

Cualquier elemento puede sonar solo con atributos:

```html
<button data-sfx="click" data-sfx-hover="hover">Comprar</button>
```

## Accesibilidad

- Navegable con teclado (foco visible, `Esc` cierra paneles, foco atrapado en modales).
- Respeta `prefers-reduced-motion`: se desactivan animaciones fuertes y el lookbook pasa a un carrusel normal.
- El sonido siempre es opcional, se puede apagar desde la cabecera y la preferencia se recuerda.

## Caché (importante al publicar cambios de código)

Cada archivo JS, CSS y de sonido lleva una "huella" de su contenido (`?v=...`), para que el navegador nunca mezcle archivos nuevos con copias viejas guardadas. Después de cambiar código, ejecuta:

```bash
python3 tools/version.py
```

Si solo editas datos (productos, lookbook) desde GitHub y no corres el script, el cambio puede tardar hasta ~10 minutos en verse (lo que dura el caché de GitHub Pages).

Además, cada módulo se inicia aislado: si uno falla, el resto del sitio sigue funcionando, y si el JavaScript no arranca, la pantalla de entrada ofrece recargar.

## Publicarlo gratis

Al ser un sitio estático, puedes publicarlo en **GitHub Pages** (Settings → Pages → rama `main`, carpeta `/`), **Netlify** o **Vercel** arrastrando la carpeta.
