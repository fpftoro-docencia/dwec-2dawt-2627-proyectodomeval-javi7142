# Huellas · Gestión de una protectora de animales

[![Integración continua](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/actions/workflows/ci.yml/badge.svg)](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/actions/workflows/ci.yml)

## Mi proyecto

**Huellas** es una aplicación web para los voluntarios de una protectora de animales. Cada voluntario (o casa de acogida) lleva el control de los animales que tiene a su cargo: los da de alta, los edita, anota sus vacunas y marca cuándo los adoptan. El coordinador de la protectora, que es el administrador, gestiona además a los voluntarios.

Está hecha con JavaScript sin librerías (solo el CSS de Bootstrap) y sin APIs remotas: los usuarios y los animales se guardan en el navegador.

> ⚠️ **Todos los datos de ejemplo son inventados.** El repositorio y la web publicada son públicos, así que ningún nombre, DNI, teléfono ni microchip del proyecto pertenece a una persona o a un animal reales.

**Roles:**

| Rol | Quién es | Qué puede hacer |
|-----|----------|-----------------|
| Usuario | Voluntario o casa de acogida | Ver y gestionar solo sus animales |
| Administrador | Coordinador. Es el primer usuario que se registra | Lo mismo que un usuario, y además entrar en «Usuarios» para dar o quitar el rol de administrador a otros |

**Web publicada:** <https://huellas-protectora-zeta.vercel.app>

### La entidad

La entidad es el **animal** que el voluntario tiene a su cargo. La ficha (`ficha.html`) tiene un campo por fila de esta tabla, y la última columna dice dónde queda cada dato en el objeto que se guarda. Ese objeto está descrito con `@typedef` en `js/datos/animales.js` (`Animal`, `Vacuna` y `Adopcion`), y los valores que guarda son los `value` del formulario.

| Campo | Control en la ficha | Obligatorio | Regla de validación | Mensaje si no se cumple | Se guarda en |
|-------|---------------------|:-----------:|---------------------|-------------------------|--------------|
| Nombre | Texto (`#nombre`) | Sí | Expresión regular `^\p{L}[\p{L} '-]{1,29}$` con la bandera `u` | «El nombre empieza por una letra y tiene de 2 a 30 caracteres: letras, espacios, apóstrofos o guiones.» | `nombre`, sin espacios a los lados |
| Especie | Lista desplegable (`#especie`) | Sí | Una de la lista: `perro`, `gato`, `conejo` u `otro` | «Elige una especie.» | `especie` |
| Sexo | Botones de opción (`sexo`) | Sí | `hembra` o `macho` | «Elige el sexo.» | `sexo` |
| Fecha de ingreso | Fecha (`#ingreso`) | Sí | No posterior a hoy (el `max` lo pone el código) | «La fecha de ingreso no puede ser futura.» | `ingreso`, como `AAAA-MM-DD` |
| Peso (kg) | Número (`#peso`) | Sí | Entre 0,1 y 100, con un decimal como mucho (`step="0.1"`) | «El peso debe estar entre 0,1 y 100 kg, con un decimal como mucho.» | `peso`, como número |
| Microchip | Texto (`#microchip`) | Sí | Expresión regular `^\d{15}$` | «El microchip tiene 15 dígitos.» | `microchip`, como texto (así no se pierden los ceros del principio) |
| Foto | Galería de botones de opción con fotos (`foto`, en `#galeria-fotos`) | Sí | Una de las fotos de su especie; la galería se activa al elegir la especie | «Elige una foto.» | `foto`: el nombre del archivo de `img/fotos/` sin la extensión (`perro-1`) |
| Estado | Botones de opción (`estado`; empieza en «En acogida») | Sí | `acogida`, `disponible` o `adoptado` | «Elige el estado.» | `estado` |
| Esterilizado | Casilla (`#esterilizado`) | No | — | — | `esterilizado`, `true` o `false` |
| **Fecha de esterilización** (campo condicional: solo si la casilla está marcada) | Fecha (`#fecha-esterilizacion`) | Sí, si está esterilizado | No futura (sí puede ser anterior al ingreso: hay animales que llegan ya esterilizados) | «La esterilización no puede ser una fecha futura.» | `fechaEsterilizacion`, o `null` si no está esterilizado |
| **Adoptante: nombre** (campo condicional: solo si el estado es «Adoptado») | Texto (`#adoptante-nombre`) | Sí, si está adoptado | El mismo validador que el nombre (`data-validar="nombre"`) | «Escribe el nombre del adoptante.» si falta; si no cumple la regla, el mismo mensaje que el nombre | `adopcion.nombre` |
| **Adoptante: DNI** (campo condicional) | Texto (`#adoptante-dni`) | Sí, si está adoptado | Expresión regular `^\d{8}[A-Z]$` **y** letra de control (abajo) | «El DNI tiene 8 cifras y una letra, como 12345678Z.» / «La letra no corresponde al número del DNI.» | `adopcion.dni` |
| **Adoptante: teléfono** (campo condicional) | Teléfono (`#adoptante-telefono`) | No | Expresión regular `^[679]\d{8}$` | «El teléfono tiene 9 cifras y empieza por 6, 7 o 9.» | `adopcion.telefono`, o `null` si se deja vacío |
| **Vacunas** (grupo dinámico, de **0 a 3**): tipo | Lista desplegable (`vacunaTipo`, desde `#plantilla-vacuna`) | Sí, en cada vacuna | `rabia`, `polivalente`, `triple-felina`, `leucemia-felina`, `mixomatosis` u `otra` | «Elige la vacuna.» | `vacunas[i].tipo` |
| **Vacunas** (grupo dinámico, de **0 a 3**): fecha | Fecha (`vacunaFecha`, desde `#plantilla-vacuna`) | Sí, en cada vacuna | No futura (sí puede ser anterior al ingreso: hay animales que llegan ya vacunados) | «La fecha de la vacuna no puede ser futura.» | `vacunas[i].fecha` |

Además, cada animal tiene un `id` único, que pone el módulo de datos al darlo de alta, y `adopcion` vale `null` si el estado no es «Adoptado». Las fechas se guardan como las da el campo de fecha (`AAAA-MM-DD`). Si falta un campo obligatorio, el mensaje dice qué hay que escribir o elegir («Escribe la fecha de ingreso.», «Elige el sexo.»); los textos de cada campo están en `MENSAJES_FICHA` de `js/paginas/ficha.js`.

**Cómo cumple los mínimos del requisito 13:**

- **Cinco campos o más, con tres tipos de control o más:** nueve campos fijos, más los condicionales y las vacunas, con siete controles distintos (texto, número, fecha, lista desplegable, botones de opción, casilla y teléfono).
- **Campo condicional:** la fecha de esterilización solo aparece con la casilla marcada, y los datos del adoptante, con el estado «Adoptado». Mientras no tocan están ocultos y desactivados (`hidden` y `disabled`), así que no se envían ni se guardan.
- **Grupo dinámico:** las vacunas, de 0 a 3, se añaden desde el `<template>` `#plantilla-vacuna` y cada una se puede quitar. «Añadir vacuna» se desactiva al llegar a 3.
- **Tres validadores con expresión regular o más:** nombre, microchip, DNI y teléfono, los cuatro propios del tema. El del DNI comprueba además con código la letra de control.

**La letra de control va en el DNI del adoptante,** no en un código de ficha: el DNI es un dato que se pide de verdad al adoptar, ya está en la ficha y su regla es conocida, mientras que un código de ficha sería un dato inventado solo para tener algo que comprobar. La regla: 8 cifras y una letra, que es la de `TRWAGMYFPDXBNJZSQVHLCKE` en la posición del resto de dividir el número entre 23. Por ejemplo, 12345678 entre 23 da de resto 14, la posición de la `Z`: `12345678Z` es válido y `12345678A` no. En la aplicación se usan siempre DNI inventados.

Las fotos de los animales son recortes de imágenes de Unsplash (licencia gratuita); sus autores están en [img/fotos/CREDITOS.md](img/fotos/CREDITOS.md). Los animales y sus datos son inventados.

### El registro de usuarios

Las reglas de formato están en `js/logica/validadores.js`: cada validador devuelve el mensaje de error, o nada si el valor es válido. Un campo vacío lo controla el atributo `required`, y su mensaje dice qué hay que escribir («Escribe una contraseña.», «Repite la contraseña.»).

| Campo | Control | Regla | Mensaje |
|-------|---------|-------|---------|
| Usuario | Texto | Expresión regular `^\p{L}[\p{L}\d_.-]{2,19}$` con la bandera `u`, y que no esté ocupado | «El usuario empieza por una letra y tiene de 3 a 20 caracteres: letras, cifras, puntos o guiones.» / «Ese usuario ya existe. Elige otro nombre.» |
| Correo | Correo | Expresión regular `^[^\s@]+@[^\s@]+\.[^\s@]+$` | «Escribe un correo como nombre@ejemplo.org.» |
| Contraseña | Contraseña | Al menos 8 caracteres, una minúscula `\p{Ll}`, una mayúscula `\p{Lu}` y una cifra `\d`. Los requisitos se marcan mientras se escribe | «La contraseña necesita 8 caracteres o más, una minúscula, una mayúscula y una cifra.» |
| Repetir contraseña | Contraseña | Igual que la contraseña | «Las contraseñas no coinciden.» |
| Aceptación | Casilla | Marcada | «Debes aceptar las condiciones.» |

### Páginas

| Página | Acceso | Qué hace |
|--------|--------|----------|
| `index.html` | Pública | Inicio de sesión. Si ya hay sesión, lleva directamente al listado |
| `registro.html` | Pública | Alta de un voluntario con la validación de la contraseña en vivo. El primero que se registra es administrador |
| `listado.html` | Usuarios | Los animales del usuario en tarjetas, con buscador, contador, paginación y borrado con confirmación |
| `ficha.html` | Usuarios | Alta y edición de un animal, con campo condicional y grupo dinámico de vacunas |
| `usuarios.html` | Administradores | Listado de voluntarios con buscador y paginación, para dar o quitar el rol de administrador |

## Arquitectura y módulos

Cada página HTML carga **un solo** módulo, el de su página (`<script type="module" src="js/paginas/ficha.js">`), y ese módulo importa lo que necesita. El código está repartido en cuatro carpetas según lo que hace cada módulo:

| Carpeta | Qué hay | ¿Usa el DOM? | Cómo se prueba |
|---------|---------|:------------:|----------------|
| `js/datos/` | Un módulo por cada cosa que se guarda: sesión, usuarios y animales, y el catálogo de fotos | No | Unitarios, con `AlmacenFalso` |
| `js/logica/` | Funciones puras: validadores, `paginar`, búsqueda, filtros, fechas, resúmenes y el paso del formulario al objeto que se guarda | No | Unitarios, sin nada más |
| `js/componentes/` | Piezas de la interfaz que se repiten o que tienen su propio comportamiento: avisos, cabecera, protección, paginación, validación de formularios, tarjetas, vacunas… | Sí | Integración, dentro de su página |
| `js/paginas/` | Una por página: lee la sesión, protege la página y une componentes, datos y lógica | Sí | Integración (happy-dom) y E2E |

`js/clave.js` (el resumen de la contraseña) viene del punto de partida y no se modifica.

### Qué usa cada módulo

Las flechas van del módulo que importa al importado. Para que se lean bien, hay un diagrama por grupo de páginas y otro con lo que se usan entre sí los componentes, los datos y la lógica.

**Acceso y registro** (`index.html` y `registro.html`):

```mermaid
flowchart LR
  index[paginas/index] --> avisos[componentes/avisos]
  index --> escena[componentes/escena]
  index --> pisadas[componentes/pisadas]
  index --> validacion[componentes/validacion-formulario]
  index --> verClave[componentes/ver-clave]
  index --> sesion[datos/sesion]
  index --> usuarios[datos/usuarios]
  registro[paginas/registro] --> avisos
  registro --> escena
  registro --> pisadas
  registro --> validacion
  registro --> verClave
  registro --> sesion
  registro --> usuarios
  registro --> validadores[logica/validadores]
```

**Listado y administración** (`listado.html` y `usuarios.html`), que comparten la búsqueda y la paginación:

```mermaid
flowchart LR
  listado[paginas/listado] --> avisos[componentes/avisos]
  listado --> cabecera[componentes/cabecera]
  listado --> proteccion[componentes/proteccion]
  listado --> controles[componentes/controles-paginacion]
  listado --> atajo[componentes/atajo-busqueda]
  listado --> transicion[componentes/transicion]
  listado --> tarjeta[componentes/tarjeta-animal]
  listado --> perfil[componentes/perfil-animal]
  listado --> animales[datos/animales]
  listado --> fotos[datos/fotos]
  listado --> sesion[datos/sesion]
  listado --> busqueda[logica/busqueda]
  listado --> paginacion[logica/paginacion]
  listado --> paginaUrl[logica/pagina-url]
  listado --> filtros[logica/filtros]
  listado --> resumen[logica/resumen]
  usuariosP[paginas/usuarios] --> avisos
  usuariosP --> cabecera
  usuariosP --> proteccion
  usuariosP --> controles
  usuariosP --> atajo
  usuariosP --> transicion
  usuariosP --> filaUsuario[componentes/fila-usuario]
  usuariosP --> sesion
  usuariosP --> usuarios[datos/usuarios]
  usuariosP --> busqueda
  usuariosP --> paginacion
  usuariosP --> paginaUrl
  usuariosP --> resumenUsuarios[logica/resumen-usuarios]
```

**Ficha** (`ficha.html`):

```mermaid
flowchart LR
  ficha[paginas/ficha] --> avisos[componentes/avisos]
  ficha --> cabecera[componentes/cabecera]
  ficha --> proteccion[componentes/proteccion]
  ficha --> validacion[componentes/validacion-formulario]
  ficha --> condicionales[componentes/campos-condicionales]
  ficha --> galeria[componentes/galeria-fotos]
  ficha --> vacunas[componentes/grupo-vacunas]
  ficha --> cartilla[componentes/cartilla]
  ficha --> rellenar[componentes/rellenar-ficha]
  ficha --> animales[datos/animales]
  ficha --> sesion[datos/sesion]
  ficha --> fechas[logica/fechas]
  ficha --> normalizar[logica/normalizar-animal]
```

**Entre componentes, datos y lógica:**

```mermaid
flowchart LR
  validacion[componentes/validacion-formulario] --> validadores[logica/validadores]
  validacion --> avisos[componentes/avisos]
  proteccion[componentes/proteccion] --> avisos
  proteccion --> sesion[datos/sesion]
  cabecera[componentes/cabecera] --> sesion
  filaUsuario[componentes/fila-usuario] --> sesion
  tarjeta[componentes/tarjeta-animal] --> fotos[datos/fotos]
  perfil[componentes/perfil-animal] --> tarjeta
  perfil --> fotos
  galeria[componentes/galeria-fotos] --> fotos
  vacunas[componentes/grupo-vacunas] --> tarjeta
  cartilla[componentes/cartilla] --> tarjeta
  cartilla --> fotos
  cartilla --> fechas[logica/fechas]
  cartilla --> progreso[logica/progreso-ficha]
  usuarios[datos/usuarios] --> clave[clave]
  usuarios --> sesion
  animales[datos/animales] --> usuarios
  resumenUsuarios[logica/resumen-usuarios] --> sesion
  resumenUsuarios --> busqueda[logica/busqueda]
```

Las flechas solo bajan: una página usa componentes, datos y lógica; un componente usa datos y lógica; la lógica no importa ningún componente ni ninguna página. Por eso la lógica y los datos se pueden probar solos, sin página.

### Los módulos

| Módulo | Qué hace | DOM | Exporta |
|--------|----------|:---:|---------|
| `clave.js` | Resumen SHA-256 de una contraseña con `crypto.subtle` (no se modifica) | No | `resumirClave` |
| `datos/sesion.js` | Guarda, lee y borra la sesión (usuario y rol); lo estropeado se lee como `null` | No | `CLAVE_SESION`, `ROLES`, `guardarSesion`, `leerSesion`, `borrarSesion` |
| `datos/usuarios.js` | Alta de voluntarios (el primero es administrador), comprobación de la contraseña por su resumen, rol guardado y cambio de rol sin quedarse sin administradores | No | `CLAVE_USUARIOS`, `normalizarNombre`, `leerUsuarios`, `existeUsuario`, `registrarUsuario`, `rolDeUsuario`, `cambiarRol`, `comprobarCredenciales` |
| `datos/animales.js` | Alta, lectura, búsqueda, edición y borrado de los animales de cada usuario; `@typedef` `Animal`, `Vacuna` y `Adopcion` | No | `PREFIJO_ANIMALES`, `claveAnimales`, `leerAnimales`, `buscarAnimal`, `crearAnimal`, `editarAnimal`, `borrarAnimal` |
| `datos/fotos.js` | Catálogo congelado de las 23 fotos, con su especie, su color de fondo y su lado | No | `FOTOS`, `fotosDeEspecie`, `buscarFoto` |
| `logica/validadores.js` | Validadores con expresión regular (usuario, correo, contraseña, nombre, microchip, teléfono y DNI con su letra), reunidos en el objeto `validadores` | No | `requisitosClave`, `validarUsuario`, `validarCorreo`, `validarClave`, `validarNombre`, `validarMicrochip`, `validarTelefono`, `letraDni`, `validarDni`, `validadores` |
| `logica/paginacion.js` | `paginar`: los elementos de una página, la página corregida y el total | No | `paginar` |
| `logica/busqueda.js` | Buscar sin mayúsculas ni tildes, esperar a que se deje de teclear y el texto del contador | No | `normalizarTexto`, `filtrarPorTexto`, `debounce`, `textoContador` |
| `logica/filtros.js` | Filtrar los animales por estado y contar cuántos hay de cada uno | No | `ESTADOS_FILTRABLES`, `FILTRO_TODOS`, `filtrarPorEstado`, `contarPorEstado` |
| `logica/pagina-url.js` | Leer y escribir `?pagina=` en la consulta de la dirección | No | `leerPagina`, `escribirPagina` |
| `logica/fechas.js` | Fecha de hoy como `AAAA-MM-DD` y fecha corta `DD/MM/AAAA` | No | `fechaCorta`, `fechaDeHoy` |
| `logica/normalizar-animal.js` | Pasa lo leído con `FormData` al objeto `Animal` que se guarda | No | `normalizarAnimal` |
| `logica/progreso-ficha.js` | Cuántos datos obligatorios faltan en la ficha y cómo se dice | No | `CAMPOS_OBLIGATORIOS`, `datosPendientes`, `textoProgreso` |
| `logica/resumen.js` | Frases de la portada del listado: animales a cargo y los que no tienen vacunas | No | `animalesActivos`, `nombresSinVacunas`, `textoResumen`, `textoPendiente` |
| `logica/resumen-usuarios.js` | Frase de la portada de «Usuarios» | No | `textoResumenUsuarios` |
| `componentes/avisos.js` | Evento propio `aviso`, su único oyente en `document` y el aviso guardado para la página siguiente | Sí | `CLAVE_AVISO`, `lanzarAviso`, `dejarAviso`, `iniciarAvisos` |
| `componentes/proteccion.js` | Protección de las páginas por sesión y por rol, y «Cerrar sesión» | Sí | `protegerPagina`, `iniciarCierreSesion` |
| `componentes/cabecera.js` | Nombre, rol e inicial en la cabecera; «Usuarios» solo para administradores | Sí | `iniciarCabecera` |
| `componentes/validacion-formulario.js` | Validación en tiempo real de cualquier formulario | Sí | `AVISO_REVISAR`, `iniciarValidacion` |
| `componentes/ver-clave.js` | El ojo que enseña u oculta la contraseña | Sí | `iniciarVerClave` |
| `componentes/escena.js` | Cambia el animal y el color de la portada | Sí | `iniciarEscena` |
| `componentes/pisadas.js` | Rastro de pisadas bajo el puntero | Sí | `iniciarPisadas` |
| `componentes/controles-paginacion.js` | «Anterior», números y «Siguiente», con un solo oyente | Sí | `pintarControles`, `iniciarControles` |
| `componentes/atajo-busqueda.js` | La tecla `/` lleva al buscador | Sí | `iniciarAtajoBusqueda` |
| `componentes/transicion.js` | Pinta un cambio con `startViewTransition` si el navegador la tiene | Sí | `conTransicion` |
| `componentes/tarjeta-animal.js` | Tarjeta del listado desde `#plantilla-animal`, y los textos de estado, especie, sexo y peso | Sí | `MAX_VACUNAS`, `ESTADOS`, `ESPECIES`, `SEXOS`, `textoPeso`, `textoVacunas`, `crearTarjeta` |
| `componentes/perfil-animal.js` | Perfil lateral en el `<dialog id="perfil">` | Sí | `VACUNAS`, `textoFecha`, `rellenarPerfil`, `abrirPerfil`, `iniciarPerfil` |
| `componentes/fila-usuario.js` | Chapa de un usuario desde `#plantilla-usuario` | Sí | `NOMBRES_ROL`, `crearFilaUsuario` |
| `componentes/galeria-fotos.js` | Fotos de la especie elegida como botones de opción | Sí | `AYUDA_SIN_ESPECIE`, `AYUDA_CON_FOTOS`, `pintarGaleria`, `iniciarGaleriaFotos` |
| `componentes/campos-condicionales.js` | Enseña u oculta (y activa o desactiva) la esterilización y la adopción | Sí | `mostrarCondicional`, `actualizarCondicionales`, `iniciarCamposCondicionales` |
| `componentes/grupo-vacunas.js` | Grupo dinámico de 0 a 3 vacunas desde `#plantilla-vacuna` | Sí | `textoContador`, `crearFilaVacuna`, `iniciarGrupoVacunas` |
| `componentes/cartilla.js` | La cartilla que se rellena sola mientras se escribe | Sí | `SIN_DATO`, `SIN_NOMBRE`, `NOMBRES_VACUNAS`, `crearSellos`, `iniciarCartilla` |
| `componentes/rellenar-ficha.js` | Pone en el formulario los datos de un animal guardado | Sí | `rellenarFicha` |
| `paginas/index.js` | Inicio de sesión | Sí | `iniciarAcceso` |
| `paginas/registro.js` | Registro | Sí | `iniciarRegistro` |
| `paginas/listado.js` | Listado de animales | Sí | `iniciarListado` |
| `paginas/ficha.js` | Alta y edición de un animal | Sí | `FICHA_NO_ENCONTRADA`, `iniciarFicha` |
| `paginas/usuarios.js` | Zona de administración | Sí | `iniciarUsuarios` |

### Objetos y patrones de diseño

No uso clases en la aplicación. Los objetos se hacen de tres formas, según lo que necesitan:

- **Objetos literales congelados** para lo que no cambia: `ROLES`, `FOTOS`, `ESTADOS`, `ESPECIES` o el objeto `validadores`, con `Object.freeze` para que nadie los cambie sin querer.
- **Objetos de datos en JSON** para lo que se guarda: un `Usuario`, una `Sesion` o un `Animal`. Solo tienen datos (están descritos con `@typedef`) y las funciones del módulo de datos los leen y los guardan.
- **Funciones fábrica** para los componentes que tienen estado: `iniciarValidacion(formulario, opciones)` devuelve un objeto con sus métodos `{ validarTodo, validarCampo, reiniciar }`, e `iniciarGrupoVacunas(elementos, opciones)` devuelve `{ anadir }`. Lo que guardan dentro (los campos ya tocados en un `WeakSet`, el número de la siguiente fila de vacuna) vive en el cierre de la función y no se ve desde fuera: solo se puede cambiar con esos métodos.

Además, hay objetos con métodos que se pasan como parámetro: el almacenamiento (`getItem`, `setItem` y `removeItem`, sea `localStorage`, `sessionStorage` o el `AlmacenFalso` de los tests, que sí es una clase) y la dirección del listado (`{ leer, guardar }`).

Los patrones de diseño que uso:

| Patrón | Dónde | Por qué |
|--------|-------|---------|
| **Inyección de dependencias** | Cada página se inicia con `iniciar…(documento, dependencias)`: por ejemplo, `iniciarFicha(document, { almacenSesion, almacenAnimales, navegar, busqueda, hoy })`. Los módulos de datos reciben el almacenamiento (`leerAnimales(almacen, usuario)`), y `registrarUsuario` y `crearAnimal` reciben la función que calcula el resumen o el `id` | Ningún módulo usa `localStorage`, `location` o la fecha de hoy por su cuenta: se los pasa quien lo llama. En la web se le pasa lo real (última línea de cada página) y en los tests, dobles. Así se puede probar una página entera sin tocar el almacenamiento del navegador ni navegar de verdad |
| **Estrategia** | El objeto `validadores` de `logica/validadores.js` reúne una función por regla (`usuario`, `correo`, `clave`, `nombre`, `microchip`, `telefono` y `dni`). `iniciarValidacion` elige la de cada campo por su atributo: `validadores[campo.dataset.validar]?.(campo.value)`. Las reglas de cada página que miran otro campo van en `reglasExtra` (repetir la contraseña, fechas que no pueden ser anteriores al ingreso) | El componente de validación no sabe nada de ningún formulario: cambiar o añadir una regla es añadir una función al objeto y un `data-validar` en el HTML, sin tocar el componente. Los tres formularios usan el mismo |
| **Observador** (eventos propios) | `lanzarAviso(elemento, mensaje, tipo)` lanza el `CustomEvent` `aviso` con burbuja y un único oyente en `document` lo pinta. El grupo de vacunas lanza `cambio-vacunas` y la cartilla lo escucha | Quien avisa no sabe quién lo muestra, y el grupo de vacunas no conoce la cartilla. Cualquier módulo puede avisar sin importar nada más que `lanzarAviso` |
| **Función fábrica con estado privado** | `iniciarValidacion` y `iniciarGrupoVacunas` | Cada formulario tiene su propia validación, con su propia lista de campos tocados, sin variables globales |
| **Delegación de eventos** | Lista de animales, de usuarios, filtros, paginación, vacunas, ojo de la contraseña y pisadas | Un oyente en el contenedor sirve para los elementos que se crean después. Está explicado en «Eventos» |

### Cómo reciben las páginas lo que necesitan

Cada módulo de página exporta su función `iniciar…` y, en su última línea, se llama a sí mismo con lo real del navegador. Por ejemplo, `js/paginas/listado.js`:

```js
iniciarListado(document, {
  almacenSesion: sessionStorage,
  almacenAnimales: localStorage,
  // `replace`: la página protegida no se queda en el historial, así «Atrás» no vuelve a ella
  navegar: (pagina) => location.replace(pagina),
  direccion: {
    leer: () => location.search,
    // `replaceState`: cambiar de página no llena el historial, y «Atrás» sale del listado
    guardar: (consulta) => history.replaceState(null, '', consulta),
  },
});
```

| Dependencia | En la web | En los tests de integración |
|-------------|-----------|-----------------------------|
| `almacenSesion` | `sessionStorage` | `new AlmacenFalso()` con una sesión escrita a mano (o sin ella) |
| `almacenUsuarios`, `almacenAnimales` | `localStorage` | `new AlmacenFalso()` con usuarios o animales inventados |
| `navegar` | `location.replace(pagina)` | `vi.fn()`: el test comprueba a qué página iría sin salir de ella |
| `direccion` (listado y usuarios) | `location.search` y `history.replaceState` | Un objeto con `leer` y `guardar` hechos con `vi.fn()` que recuerda la última consulta |
| `busqueda` (ficha) | `location.search` | La cadena `'?id=a1'` |
| `hoy` (ficha) | La fecha del equipo (`fechaDeHoy()`) | Una fecha fija, para que el `max` de las fechas no dependa del día en que se pasan los tests |
| `resumir` (acceso y registro) | `resumirClave` (por defecto) | Se puede pasar un doble con `vi.fn()`, como en los tests de `usuarios.js` |

Así, el test de la ficha carga `ficha.html` en happy-dom y llama a `iniciarFicha(document, { almacenSesion, almacenAnimales, navegar, hoy: HOY, busqueda })` con sus dobles: puede comprobar el objeto exacto que se guarda en el `AlmacenFalso` y que `navegar` se ha llamado con `'listado.html'`, sin depender de lo que haya en el navegador ni del día de hoy.

### JSDoc y `npm run docs`

Todos los módulos de `js/` empiezan con un comentario `@module` que dice para qué sirven y, en las páginas, qué HTML necesitan (sus `id` y sus atributos `data-*`). Cada función lleva su descripción en español, `@param` y `@returns` con sus tipos, y además:

- `@typedef` de los datos: `Sesion`, `Usuario`, `Animal`, `Vacuna`, `Adopcion`, `Foto` y `Paginacion`, y de los objetos que devuelven los componentes (`ValidacionFormulario`, `GrupoVacunas`…);
- `@listens` y `@fires` en las funciones que escuchan o lanzan eventos (`@fires aviso`, `@fires cambio-vacunas`, `@listens blur`…);
- `@example` en las funciones puras, con lo que devuelven (`paginar(letras, 2, 2); // { elementos: ['c', 'd'], pagina: 2, totalPaginas: 3 }`).

`npm run docs` ejecuta JSDoc con `jsdoc.json`: lee todo `js/`, usa este README como portada (`"readme": "README.md"`) y deja la documentación en HTML en `docs/`, que no se sube al repositorio (está en `.gitignore`). Se abre con `docs/index.html`.

## Cómo ejecutarlo

### En el Dev Container

1. Clona el repositorio y ábrelo en VS Code (con Docker en marcha y la extensión *Dev Containers*).
2. Elige **«Reopen in Container»** (o «Reabrir en el contenedor»). La primera vez construye la imagen de `.devcontainer/Dockerfile`: Node.js 24 sobre Debian 12, con Chromium para Playwright ya instalado. Al crearse, el contenedor ejecuta `npm install`.
3. Cada vez que VS Code se conecta, el contenedor arranca `npx serve@14.2.6 --no-clipboard --listen 3901 .` y VS Code abre la web en **<http://localhost:3901>**.

La web tiene que abrirse en `localhost` (o con HTTPS): el registro y el inicio de sesión calculan el resumen de la contraseña con `crypto.subtle`, que el navegador solo deja usar en un contexto seguro. Y siempre en el mismo puerto: el navegador guarda `localStorage` por dirección y puerto, así que las cuentas creadas en `localhost:3901` no se ven en `localhost:3902`. Para que VS Code no cambie de puerto sin avisar si el 3901 está ocupado, en mi configuración de usuario de VS Code tengo `"remote.portsAttributes": { "3901": { "requireLocalPort": true } }`.

**Sin Docker:** con Node.js 24, `npm ci` en la carpeta del proyecto y `npx serve@14.2.6 --listen 3901 .` para ver la web.

### Las órdenes

Todas se ejecutan en la terminal del Dev Container, en la carpeta del proyecto. Son las mismas que usa el *workflow* de GitHub.

| Orden | Qué hace |
|-------|----------|
| `npm test` | Pasa los tests unitarios (`tests/unitarios/`) y de integración (`tests/integracion/`) con Vitest y happy-dom |
| `npm run coverage` | Lo mismo, midiendo la cobertura de las funciones puras. Escribe el resumen en la terminal y el informe en `coverage/index.html`, y falla si las líneas cubiertas bajan del 90 % |
| `npm run e2e` | Pasa las pruebas de extremo a extremo de `e2e/` con Playwright en Chromium. Si no hay nada en el puerto 3901, arranca `serve` él solo; si ya está la web del Dev Container, la usa |
| `BASE_URL=https://huellas-protectora-zeta.vercel.app npx playwright test e2e/humo.spec.js` | La prueba de humo contra la web publicada: con `BASE_URL`, Playwright no arranca ningún servidor y prueba esa dirección |
| `npm run lint` | Revisa el código con ESLint y sus reglas propias |
| `npm run format:check` | Comprueba con Prettier que el código está formateado (no cambia nada) |
| `npm run format` | Formatea el código con Prettier |
| `npm run docs` | Genera la documentación del JSDoc en `docs/` (se abre con `docs/index.html`) |
| `npm run build` | Prepara la web publicable en `dist/`: las páginas, `css/`, `js/`, `img/` y el CSS de Bootstrap. Es lo que ejecuta Vercel |

Antes de subir una rama paso `npm run format:check`, `npm run lint`, `npm test`, `npm run coverage`, `npm run e2e`, `npm run docs` y `npm run build`, y ninguna debe dar errores.

## Almacenamiento y sesión

### Las claves

Todo se guarda como texto JSON (`JSON.stringify` al guardar y `JSON.parse` al leer) y todas las claves empiezan por `huellas.`, para no chocar con otra web que se sirva en la misma dirección (`localhost:3901`).

| Clave | Dónde | Qué guarda | Ejemplo (inventado) |
|-------|-------|------------|---------------------|
| `huellas.usuarios` | `localStorage` | La lista de todos los usuarios: nombre, correo, rol y el **resumen** SHA-256 de su contraseña (nunca la contraseña) | `[{"usuario":"lola","correo":"lola@ejemplo.org","rol":"administrador","resumen":"f0ae454df9c168225c79645a272f0825e408fa8b0778c9f4da341a2e5ddb75d4"}]` (el resumen de `Huellas123`) |
| `huellas.animales.<usuario>` | `localStorage` | Los animales de un usuario, uno por voluntario: `huellas.animales.lola`. El nombre va en minúsculas (`normalizarNombre`), así «Lola» y «lola» ven la misma lista | `[{"id":"3b241101-…","nombre":"Luna","especie":"perro","sexo":"hembra","ingreso":"2026-10-13","peso":18.4,"microchip":"941000024681357","foto":"perro-1","estado":"adoptado","esterilizado":true,"fechaEsterilizacion":"2026-10-20","adopcion":{"nombre":"Marta Prueba","dni":"12345678Z","telefono":null},"vacunas":[{"tipo":"rabia","fecha":"2026-10-15"}]}]` |
| `huellas.sesion` | `sessionStorage` | Quién ha iniciado sesión en esta pestaña y con qué rol | `{"usuario":"lola","rol":"administrador"}` |
| `huellas.aviso` | `sessionStorage` | Un aviso para la página siguiente («Te has registrado…»). La página siguiente lo lee, lo enseña y lo borra | `{"mensaje":"Has guardado la ficha de Luna.","tipo":"success"}` |

### Por qué cada dato va donde va

- **Usuarios y animales, en `localStorage`:** tienen que seguir ahí al cerrar el navegador y al día siguiente, como en una base de datos. Los animales van en una clave por usuario para que cada voluntario solo lea los suyos (`leerAnimales(almacen, usuario)` solo mira su clave) y para que borrar o editar uno no obligue a reescribir los de todos.
- **La sesión, en `sessionStorage`:** tiene que acabar al cerrar la pestaña, como pide el enunciado. Además, cada pestaña tiene la suya, así que dos personas que comparten el ordenador no heredan la sesión de la otra al abrir una pestaña nueva.
- **El aviso, en `sessionStorage`:** solo tiene que durar un salto de página. Al navegar se pierde todo lo que hay en la página actual, así que se deja guardado, `iniciarAvisos` lo recoge en la página siguiente y lo borra enseguida.

**A prueba de datos estropeados.** Cualquiera puede escribir lo que quiera en el almacenamiento desde las DevTools. Por eso las funciones que leen nunca se fían: `leerSesion` devuelve `null` si lo guardado no es JSON, no es un objeto, le falta el usuario o el rol no es uno de los dos; `leerUsuarios` y `leerAnimales` devuelven `[]` si no es una lista y descartan los elementos que no tienen la forma mínima (un usuario sin un resumen de 64 caracteres hexadecimales, un animal sin `id` o sin `vacunas`). Todo va dentro de `try … catch`, así que la página no se rompe: con una sesión estropeada se vuelve a `index.html` como si no hubiera sesión. Los tests de sesión, usuarios y animales prueban estos casos.

### Rol y protección

- **El rol se guarda en dos sitios.** El de verdad está en la lista de usuarios (`huellas.usuarios`). Al entrar o registrarse, una copia va a la sesión (`guardarSesion(sessionStorage, { usuario, rol })`), para que la cabecera sepa si enseñar «Usuarios» sin leer la lista entera. El primer usuario que se registra es administrador (`usuarios.length === 0`) y los demás, usuarios.
- **Protección por sesión.** Cada página privada empieza con `protegerPagina(leerSesion(almacenSesion), { almacenSesion, navegar })`. Sin sesión, va a `index.html` con `location.replace`, así la página protegida no se queda en el historial y «Atrás» no vuelve a ella. Para que no se vea ni un instante, el CSS oculta las páginas privadas (`.privada:not([data-sesion-comprobada])`) hasta que el JavaScript comprueba la sesión y marca el `<body>`.
- **Protección por rol.** `usuarios.html` pasa además `soloAdministradores: true`: quien no es administrador vuelve al listado con el aviso «Solo los administradores pueden entrar en «Usuarios».». Antes, `comprobarPermiso` pone la sesión al día con el rol guardado en la lista (`rolDeUsuario`): si otro administrador te ha quitado el rol, o has cambiado a mano el de tu sesión, no entras. Lo mismo antes de cada cambio de rol.
- **Siempre queda un administrador.** Tu propio botón está desactivado con una nota que explica por qué, `alternarRol` no cambia tu rol aunque alguien quite el `disabled` con las DevTools, y `cambiarRol` no le quita el rol al último administrador.
- **«Cerrar sesión»** borra `huellas.sesion`, deja un aviso y vuelve a `index.html`.

### Por qué este inicio de sesión NO es seguro

Es una simulación: no hay servidor, y todo lo que decide quién eres y qué puedes hacer está en el navegador de quien usa la web. Lo comprobé escribiendo en el almacenamiento como se haría desde las DevTools (pestaña *Application*):

- **Entrar como otra persona sin su contraseña.** Con `sessionStorage.setItem('huellas.sesion', '{"usuario":"lola","rol":"usuario"}')` y recargando `listado.html`, se ven y se pueden editar o borrar los animales de lola. La contraseña solo se comprueba al iniciar sesión; después, la página se fía de lo que dice la sesión.
- **Hacerse administrador.** Cambiar solo el rol de la sesión enseña el enlace «Usuarios», pero al entrar la página mira la lista guardada y devuelve al listado. Basta con cambiar también el `rol` en `huellas.usuarios` (`localStorage`) para entrar y cambiar el rol de cualquiera.
- **Leer los datos de todos.** Los animales de todos los voluntarios, sus correos y los resúmenes de las contraseñas están a la vista en `localStorage`. El resumen SHA-256 no se puede «deshacer», pero no lleva sal y se calcula muy deprisa: una contraseña corriente se encuentra probando una lista de contraseñas habituales y comparando resúmenes.
- **Saltarse lo que hace el JavaScript.** Quitar el `disabled` de un botón, quitar `novalidate` o llamar a las funciones desde la consola: cualquier comprobación hecha solo en el navegador se puede esquivar.

**Cómo se hace en una aplicación real:** la contraseña viaja por HTTPS a un servidor, que guarda su resumen con un algoritmo lento y con sal (bcrypt o Argon2) y la comprueba él. Si es correcta, crea la sesión en el servidor y al navegador solo le da un identificador aleatorio en una *cookie* `HttpOnly` (el JavaScript no la puede leer), `Secure` (solo por HTTPS) y `SameSite`, o un *token* firmado que no se puede cambiar sin que se note. Los datos están en la base de datos del servidor, y **el servidor comprueba en cada petición** quién eres y si tu rol te deja hacer eso. Lo que hace el navegador (ocultar «Usuarios», desactivar un botón) es solo comodidad para quien lo usa, nunca la protección.

## Funcionalidad y formularios

### Sesión y registro

**Registro (`registro.html`, `js/paginas/registro.js`).** Mientras se escribe la contraseña, un oyente de `input` en `#clave` llama a `requisitosClave(clave)`, que devuelve `{ longitud, minuscula, mayuscula, cifra }` con `true` o `false`, y marca cada `li[data-requisito]` con `data-cumple="true"` o `"false"`. El CSS pone la huella en los que se cumplen y enciende un dedo de la huella del formulario por cada uno: el código no escribe estilos. Al enviar sin errores, `registrarUsuario` comprueba que el nombre no esté ocupado (sin distinguir mayúsculas), calcula el resumen de la contraseña con `resumirClave` (es asíncrono: `await`) y guarda el usuario; si es el primero, con el rol de administrador. Después guarda la sesión, deja el aviso «Te has registrado, …» para la página siguiente y va al listado.

**Inicio de sesión (`index.html`, `js/paginas/index.js`).** Si ya hay sesión, `iniciarAcceso` va directamente al listado. Si no, al enviar, `comprobarCredenciales` busca al usuario y compara el resumen de lo escrito con el guardado. Si no coincide, avisa «El usuario o la contraseña no son correctos.» (sin decir cuál de los dos falla), vacía la contraseña y le da el foco. Si coincide, guarda la sesión, deja el aviso «Hola de nuevo, …» y va al listado con `location.replace`, para que «Atrás» no vuelva al formulario.

### Listado y paginación

**El listado (`listado.html`, `js/paginas/listado.js`).** Cada vez que algo cambia, `pintar()` hace siempre lo mismo, en este orden: lee los animales del usuario, deja los que coinciden con el buscador (`filtrarPorTexto`, por nombre, especie y microchip, sin mayúsculas ni tildes) y con el filtro de estado (`filtrarPorEstado`), y le pide a `paginar(encontrados, paginaActual, 6)` los de la página. Con lo que devuelve:

- crea las tarjetas copiando el `<template id="plantilla-animal">` (`plantilla.content.cloneNode(true)`), las rellena con `textContent` y atributos (`data-estado`, `data-fondo`, `data-lado`, `data-vacunas`, el `href` de «Editar» con `URLSearchParams`) y las pone todas a la vez con `lista.replaceChildren(...)`;
- vuelve a crear los controles con `pintarControles`: «Anterior», un botón por página y «Siguiente», con `data-pagina`, `disabled` en los extremos y `aria-current="page"` en la actual. Con una sola página se ocultan con `hidden`;
- escribe el contador («3 animales», de todas las páginas), las cifras de cada filtro, el saludo y el aviso de los animales sin vacunas.

**La página va en la dirección.** Al empezar, `leerPagina(location.search)` lee `?pagina=` con `URLSearchParams`; al pintar, `escribirPagina` la escribe ya corregida y `history.replaceState` cambia la dirección sin recargar ni llenar el historial. Así, al recargar sigues en la misma página, y `?pagina=99` o `?pagina=abc` enseñan la última o la primera, porque `paginar` corrige cualquier número a una página que existe.

**Buscador, filtros y perfil.** El buscador espera 250 ms sin teclear (`debounce`) y vuelve a la página 1; la tecla `/` lleva el foco a él. Los cuatro filtros son botones con `aria-pressed`. La foto de cada tarjeta abre el perfil en un `<dialog>` con `showModal()`, y «Borrar» abre otro `<dialog>` de confirmación: solo si su `returnValue` es `confirmar` se borra, se repinta y se avisa. Buscar, filtrar y cambiar de página se pintan dentro de `document.startViewTransition` cuando el navegador lo tiene (`conTransicion`).

### Ficha

**Lectura con `FormData`.** Al guardar, `normalizarAnimal(new FormData(formulario))` convierte lo escrito en el objeto `Animal`:

- `datos.get('nombre')`, `datos.get('peso')`… devuelven el valor de cada campo por su `name`, o `null` si el campo no se envía. Con eso se quitan los espacios de los lados (`trim`), el peso pasa a número (`Number`) y la casilla a `true` o `false` (`datos.get('esterilizado') !== null`).
- Las vacunas se leen con **`getAll`**: todas las filas tienen campos con el mismo `name`, así que `datos.getAll('vacunaTipo')` y `datos.getAll('vacunaFecha')` devuelven dos listas en el orden de la ficha, y se juntan por su posición en `{ tipo, fecha }`.
- Los datos del adoptante se juntan en `adopcion` solo si el estado es «Adoptado»; si no, `adopcion` vale `null`.

La cartilla también lee el formulario con `FormData` cada vez que cambia algo, y cuenta los datos obligatorios que faltan para su barra `<progress>`.

**Grupo dinámico de vacunas (`js/componentes/grupo-vacunas.js`).** «Añadir vacuna» copia el `<template id="plantilla-vacuna">`, que no lleva `id` porque se copia varias veces. Al copiarlo, `crearFilaVacuna(plantilla, numero)` pone `id="vacuna-tipo-2"` y `id="vacuna-fecha-2"`, enlaza cada etiqueta con `htmlFor` y cada campo con su caja de error con `aria-describedby="error-vacuna-tipo-2"`. El número sale de un contador, `siguiente`, que solo sube: si se quita la fila 2 y se añade otra, la nueva es la 4. Así nunca se repite un `id`, aunque se quiten filas del medio. Con 3 filas, «Añadir vacuna» se desactiva (`disabled`) y el texto `#contador-vacunas` dice «3 de 3 vacunas». Cada fila se quita con su botón (un solo oyente en el grupo, con `closest`) y, al añadir o quitar, el grupo lanza el evento `cambio-vacunas` para que la cartilla se entere.

**Campos condicionales (`js/componentes/campos-condicionales.js`).** La fecha de esterilización depende de la casilla «Está esterilizado» y los datos del adoptante, del estado «Adoptado». Un oyente de `change` en el formulario llama a `mostrarCondicional(bloque, visible)`, que pone `hidden` en el bloque y `disabled` en sus campos. Un campo desactivado no se valida (`willValidate` es `false`) y `FormData` no lo lee, así que lo escrito en un bloque oculto no se guarda; pero tampoco se borra, y al volver a marcar la opción aparece con lo que tenía.

**Atributos que pone el código.** El HTML lleva `required`, `minlength`, `maxlength`, `min`, `max`, `step` y `pattern` fijos. Lo que depende del momento lo pone el JavaScript:

- `max` con la fecha de hoy (`fechaDeHoy()`, en la hora del equipo) en la fecha de ingreso, la de esterilización y la de cada vacuna, porque no pueden ser futuras;
- `id`, `htmlFor` y `aria-describedby` de cada vacuna;
- `disabled` y `hidden` de los condicionales, de la galería de fotos sin especie y de «Añadir vacuna»;
- `data-fondo` y `data-lado` de las fotos de la galería y de la cartilla;
- `noValidate = true` en el formulario, `aria-invalid` en los campos con error y `aria-busy` mientras se guarda.

**Editar.** `ficha.html?id=…` lee el `id` con `new URLSearchParams(location.search).get('id')` y busca el animal con `buscarAnimal` entre los del usuario; si no lo encuentra, vuelve al listado con un aviso de error. Si lo encuentra, cambia el título y rellena el formulario: `rellenarFicha` pone `value` y `checked` en cada campo (dar valor a `campos.sexo.value` marca el botón de opción que lo tiene), `pintarGaleria` pinta las fotos de su especie con la suya marcada y `vacunas.anadir(vacuna)` crea una fila por vacuna. Como cambiar un valor desde el código no lanza `input` ni `change`, después se llama a mano a `actualizarCondicionales()` y `actualizarCartilla()`. Al guardar, `editarAnimal` sustituye los datos y conserva el `id`, así que no se duplica.

### Zona de administración

`usuarios.html` (`js/paginas/usuarios.js`) solo deja entrar a administradores (ver «Almacenamiento y sesión»). Pinta a cada usuario como una chapa copiada de `<template id="plantilla-usuario">`, con `data-rol` para el color. Usa los mismos módulos que el listado para buscar (por usuario y correo), paginar de seis en seis con `?pagina=` en la dirección y el atajo `/`: no tiene código propio de búsqueda ni de paginación.

El botón de cada chapa da o quita el rol de administrador, con un solo oyente en la lista. Tu propio botón está desactivado y su nota explica por qué (`aria-describedby`); `cambiarRol` tampoco le quita el rol al último administrador. Después de cambiar un rol se repinta, el foco vuelve al botón de esa persona y se avisa.

### La validación

La hace un único componente, `js/componentes/validacion-formulario.js`, que usan los tres formularios: `iniciarValidacion(formulario, { reglasExtra, mensajes, alEnviar })`.

**Cuándo se valida cada campo.**

1. **Al salir de él por primera vez** (`blur`, escuchado en captura en el formulario). Así el error no salta mientras se escribe por primera vez.
2. **Desde entonces, con cada cambio** (`input`): el error desaparece en cuanto se corrige. También se vuelven a mirar los campos tocados que dependen de este (si cambias la contraseña, se vuelve a mirar su repetición).
3. **Al enviar** (`submit`): `validarTodo()` valida todos los campos, sin pararse en el primero, y los da por tocados.

**De dónde sale cada mensaje.** `calcularMensaje(campo)` mira, en este orden:

1. `campo.setCustomValidity('')` para empezar limpio; si el campo está desactivado (`!campo.willValidate`), no hay error.
2. Si está vacío y es obligatorio (`validity.valueMissing`), el texto propio de la página para ese campo («Escribe el nombre del animal.», en `MENSAJES_FICHA` o `MENSAJES_REGISTRO`) o uno general.
3. El validador de su `data-validar` en el objeto `validadores` (`validadores.dni('12345678A')` → «La letra no corresponde al número del DNI.»).
4. La regla extra de la página, si la tiene (`'repetir-clave'`, `fechaEsterilizacion`, `vacunaFecha`).
5. Lo que el navegador ya ha visto en `validity` gracias a los atributos del HTML: `typeMismatch`, `badInput`, `rangeUnderflow`, `rangeOverflow`, `tooShort`, `tooLong`, `patternMismatch` y `stepMismatch`, con el texto propio de la página o uno general («El valor máximo es 100.»).

El mensaje que sale se escribe en la caja de error del campo y se pasa a `campo.setCustomValidity(mensaje)`. Así `formulario.checkValidity()` y `campo.validity.valid` dicen lo mismo que se ve en la pantalla. Los formularios llevan `novalidate`, así que el navegador no saca sus globos: todos los textos están en español y dicen cómo corregirlo.

**Errores accesibles.**

- Cada campo apunta a su caja `.invalid-feedback` con `aria-describedby`, así que un lector de pantalla lee el error al llegar al campo. En los grupos de opciones (sexo, estado, foto) el `aria-describedby` está en el `<fieldset>`.
- El campo con error lleva `aria-invalid="true"` además de la clase `is-invalid` de Bootstrap: el error no se dice solo con el color.
- Al enviar con errores, el aviso «Revisa los campos marcados en rojo.» sale en `#avisos` (`role="status"`, `aria-live="polite"`) y **el foco va al primer campo con error** (`formulario.querySelector('[aria-invalid="true"]').focus()`).
- El botón de enviar nunca se desactiva por los errores: se puede pulsar y te dice qué falta.

**Sin doble envío.** En acceso, registro y ficha, la función que guarda empieza con `if (enviando) return;` y pone `enviando = true`, desactiva el botón y marca el formulario con `aria-busy="true"`. Un segundo clic o un Intro mientras se calcula el resumen de la contraseña (que es asíncrono) o mientras se guarda no hace nada. Si el acceso falla, se quita la marca para poder volver a intentarlo.

### Expresiones regulares

Están en `js/logica/validadores.js` (salvo las tres últimas filas). Todas llevan `^` al principio y `$` al final: la regla tiene que cumplirla el texto **entero**, no solo un trozo.

| Expresión | Dónde | Acepta (inventado) | Qué significan sus partes |
|-----------|-------|--------------------|---------------------------|
| `/^\p{L}[\p{L}\d_.-]{2,19}$/u` | `validarUsuario` | `lola_23` | `\p{L}`: una letra de cualquier idioma (también `ñ` o `á`). Después, de 2 a 19 (`{2,19}`) letras, cifras (`\d`), `_`, `.` o `-`. En total, de 3 a 20 caracteres. La bandera **`u`** (Unicode) es la que hace que funcione `\p{L}` |
| `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` | `validarCorreo` | `lola@ejemplo.org` | `[^\s@]+`: uno o más caracteres que no son espacio ni `@`. Después una `@`, otro trozo, un punto (`\.`, escapado porque `.` solo significa «cualquier carácter») y otro trozo |
| `/^\p{L}[\p{L} '-]{1,29}$/u` | `validarNombre` (animal y adoptante) | `Toñi d'Ávila` | Empieza por una letra y sigue con 1 a 29 letras, espacios, apóstrofos o guiones: de 2 a 30 caracteres. Bandera `u` por `\p{L}` |
| `/^\d{15}$/` | `validarMicrochip` (y `pattern="\d{15}"` en el HTML) | `941000024681357` | Exactamente 15 cifras |
| `/^[679]\d{8}$/` | `validarTelefono` | `612345678` | Un 6, un 7 o un 9 (`[679]`) y 8 cifras más |
| `/^\d{8}[A-Z]$/` | `validarDni` | `12345678Z` | 8 cifras y una letra mayúscula |
| `/^.{8,}$/u` | `requisitosClave`: longitud | `Huellas123` | 8 caracteres o más, sin máximo (`{8,}`). Con `u`, una letra con tilde o un emoji cuentan como un carácter |
| `/\p{Ll}/u` | `requisitosClave`: minúscula | `huellas` | Una letra minúscula de cualquier idioma. Sin `^` ni `$`: basta con que haya una en cualquier sitio |
| `/\p{Lu}/u` | `requisitosClave`: mayúscula | `Huellas` | Una letra mayúscula (`Ñ` también) |
| `/\d/` | `requisitosClave`: cifra | `clave1` | Una cifra en cualquier sitio |
| `/\p{M}/gu` | `normalizarTexto` (`logica/busqueda.js`) | — | Las marcas sueltas (tildes y diéresis) que deja `normalize('NFD')`. La bandera **`g`** hace que `replace` las quite todas, no solo la primera |
| `/^(\d{4})-(\d{2})-(\d{2})$/` | `fechaCorta` (`logica/fechas.js`) | `2026-10-13` | Una fecha `AAAA-MM-DD`; los paréntesis guardan año, mes y día para escribirla como `13/10/2026` |
| `/^[0-9a-f]{64}$/` | `esUsuario` (`datos/usuarios.js`) | — | Un resumen SHA-256: 64 caracteres hexadecimales. Sirve para descartar usuarios estropeados al leer |

**Qué hace la expresión y qué hace el código.** La expresión solo comprueba la **forma** del texto. Lo demás lo hace el código:

- **Los espacios de los lados** los quita el validador con `trim()` antes de probar la expresión, y también `normalizarAnimal` antes de guardar.
- **El campo vacío** no es asunto del validador (devuelve `''`): lo comprueba `required` en el HTML, con su propio mensaje.
- **La letra del DNI:** la expresión solo dice que hay 8 cifras y una letra. `letraDni(numero)` calcula la que toca con `'TRWAGMYFPDXBNJZSQVHLCKE'[Number(numero) % 23]` y `validarDni` la compara: `12345678Z` vale y `12345678A` tiene la forma bien pero la letra mal.
- **La contraseña** no es una expresión, sino cuatro, una por requisito: así se puede marcar cada uno por separado mientras se escribe, y `validarClave` exige que se cumplan los cuatro (`every(Boolean)`).
- **Lo que depende de otro dato** tampoco es una expresión: que el usuario no esté ocupado (`existeUsuario`), que las contraseñas coincidan y que una fecha no sea futura (las fechas `AAAA-MM-DD` se comparan como texto).

## Eventos

### Eventos en el HTML

Antes de escribir un solo oyente, el HTML ya hace bastante. Esto no necesita JavaScript:

- **Enviar con Intro.** Los formularios de acceso, registro y ficha llevan un `<button type="submit">`. Al pulsar Intro dentro de un campo, el navegador lanza el evento `submit` como si se hubiera hecho clic en ese botón. Por eso no hay un oyente de `click` en «Entrar» o «Guardar».
- **Botones que no envían.** Cualquier `<button>` dentro de un formulario envía por defecto. Los que no deben hacerlo (el ojo de la contraseña, «Añadir vacuna», «Quitar esta vacuna») llevan `type="button"`. Los de fuera de un formulario (filtros, «Borrar», «Cerrar sesión») también lo llevan, para que dejen claro que no envían nada.
- **Atributos de validación con `novalidate`.** Los tres formularios llevan `novalidate`: así el navegador no saca sus globos de error y los mensajes son los del proyecto. Pero `required`, `minlength`, `maxlength`, `pattern`, `min`, `max` y los tipos `email`, `date`, `number` y `tel` siguen funcionando: el navegador los comprueba y guarda el resultado en `validity`. El código no repite esas reglas; solo les pone texto.
- **`<label for>`.** Hacer clic en una etiqueta enfoca su campo, o marca la casilla o el botón de opción. Los botones «Hembra» y «Macho» de la ficha son etiquetas de dos radios: no tienen oyente.
- **`<dialog>`.** `showModal()` pone la capa oscura, atrapa el foco dentro y cierra con Esc, sin código. Dentro, un `<form method="dialog">` cierra el diálogo al pulsar un botón `type="submit"`, sin enviar nada a ningún sitio, y deja en `dialogo.returnValue` el `value` del botón (`cancelar` o `confirmar` en el borrado). El código solo escucha el evento `close`.
- **Enlaces.** «Editar la ficha» del perfil es un `<a href>`: navegar no necesita oyente.

**Por qué no uso atributos `on…`** (`onclick="guardar()"`):

- Mezclan el HTML con el JavaScript: para saber qué hace un botón hay que mirar en dos sitios.
- Los scripts son módulos (`type="module"`), y las funciones de un módulo no son globales. Un `onclick="guardar()"` no encontraría la función.
- Solo cabe uno por evento y elemento, y el código va dentro de una cadena de texto, sin que ESLint ni Prettier lo revisen.
- Mis módulos reciben el almacenamiento y la navegación como parámetros (así se pueden probar con dobles); desde un atributo no se les puede pasar nada.
- La Definición de Hecho (condición 8) prohíbe `onclick=` y `onsubmit=` en las páginas, y se comprueba con una búsqueda.

### Tipos de eventos

| Evento | Dónde | Por qué este y no otro parecido |
|--------|-------|---------------------------------|
| `submit` | Formularios de acceso, de registro y de la ficha | **Frente a `click` en el botón:** `submit` salta con el clic y también con Intro en un campo (y con `requestSubmit()` en los tests); `click` se perdería el teclado. Además permite parar el envío con `preventDefault()` cuando hay errores. |
| `input` | Campos de texto de los formularios, buscadores y contraseña del registro | **Frente a `change`:** `input` salta con cada tecla; `change` en un campo de texto solo salta al salir de él. Para que el error desaparezca en cuanto se corrige, los requisitos de la contraseña se vean en vivo y la cartilla se rellene mientras se escribe, hace falta `input`. |
| `change` | Lista de especies, casilla de esterilizado, botones de estado | **Frente a `input`:** son controles que se eligen de golpe, no se escriben, y `change` es el evento pensado para eso. La cartilla escucha los dos: `input` para lo que se escribe y `change` para lo que se elige. |
| `blur` (en captura) | Formularios con validación | **Frente a `focusout`:** los dos significan «el foco sale del campo». `blur` no sube por el DOM y `focusout` sí. Uso `blur` para la primera validación porque dice exactamente lo que busco («salir del campo») y obliga a escucharlo en la fase de captura, que explico en «Propagación». Con `focusout` bastaría un oyente normal. |
| `click` | Botones, tarjetas, filtros, paginación y el propio diálogo | **Frente a `mousedown` o `pointerdown`:** `click` también salta con Intro y Espacio en un `<button>`, así que funciona con teclado, y no se dispara si se arrastra el puntero fuera antes de soltar. |
| `keydown` | `document` | **Frente a `keyup` o `keypress`:** el atajo `/` necesita `preventDefault()` antes de que la barra se escriba en el buscador, y eso solo se puede hacer en `keydown`. `keypress` está obsoleto. |
| `close` | Los dos `<dialog>` del listado | Salta al cerrar por cualquier vía: Esc, el botón de un `<form method="dialog">` o `close()` del clic fuera. Un oyente cubre todas. **Frente a `cancel`:** `cancel` solo salta con Esc, no con los botones. |
| `pointerover` | Rejilla de pisadas | **Frente a `mousemove`:** salta una vez al entrar en cada casilla, no con cada píxel. **Frente a `pointerenter`:** `pointerover` sube por el DOM y permite un solo oyente en el contenedor (delegación); `pointerenter` no sube. **Frente a `mouseover`:** los eventos de puntero valen también para pantallas táctiles y lápices. |
| `animationend` | Rejilla de pisadas | Avisa de que la animación del CSS ha terminado y la casilla queda libre, sin temporizadores en JavaScript que tengan que coincidir con la duración del CSS. |
| `aviso` (propio) | `document` | Un `CustomEvent` con `bubbles: true` y el texto en `detail`. Cualquier módulo avisa con `lanzarAviso(elemento, …)` sin saber quién lo muestra; un solo oyente en `document` lo pinta. |
| `cambio-vacunas` (propio) | Formulario de la ficha | Añadir o quitar una fila de vacunas no lanza `input` ni `change`, así que la cartilla no se enteraría. El grupo de vacunas lanza este evento (con la cantidad en `detail`) y la cartilla lo escucha, sin que un módulo conozca al otro. |

### Propagación

Un evento viaja en tres fases: baja desde `window` hasta el elemento (**captura**), actúa en el elemento donde ha ocurrido (**objetivo**) y vuelve a subir (**burbuja**). `addEventListener` sin tercer argumento escucha en objetivo y burbuja. En la columna «Fase» de la tabla, «objetivo» quiere decir que el oyente está en el mismo elemento donde ocurre el evento, y «burbuja» que está en un antepasado y recibe el evento cuando sube. «Delegación» es un oyente en un contenedor que averigua con `closest` qué elemento de dentro se ha pulsado.

Esta es la tabla con todos los oyentes del código, uno por cada `addEventListener` (`grep -rn "addEventListener" js/` da las mismas 29 líneas):

| Fichero | Elemento | Evento | Fase | Qué hace |
|---------|----------|--------|------|----------|
| `js/componentes/atajo-busqueda.js` | `document` | `keydown` | Burbuja | Con la tecla `/` lleva el foco al buscador, salvo que se esté escribiendo en un campo. Lo usan el listado y usuarios |
| `js/componentes/avisos.js` | `document` | `aviso` | Burbuja | Pinta en `#avisos` cada aviso que se lanza desde cualquier elemento |
| `js/componentes/campos-condicionales.js` | Formulario de la ficha | `change` | Burbuja | Enseña u oculta los bloques de esterilización y de adopción según la casilla y el estado |
| `js/componentes/cartilla.js` | Formulario de la ficha | `input` | Burbuja | Rellena la cartilla mientras se escribe en cualquier campo |
| `js/componentes/cartilla.js` | Formulario de la ficha | `change` | Burbuja | Rellena la cartilla cuando se elige una opción, una casilla o una foto |
| `js/componentes/cartilla.js` | Formulario de la ficha | `cambio-vacunas` | Burbuja | Pone los sellos de vacunas al añadir o quitar una fila |
| `js/componentes/controles-paginacion.js` | `#paginacion` | `click` | Burbuja (delegación) | Si se pulsa un botón `[data-pagina]` no desactivado, avisa de la página elegida. Listado y usuarios |
| `js/componentes/galeria-fotos.js` | Lista `#especie` | `change` | Objetivo | Vuelve a pintar las fotos de la especie elegida |
| `js/componentes/grupo-vacunas.js` | `#anadir-vacuna` | `click` | Objetivo | Añade una fila de vacuna y pone el foco en su lista |
| `js/componentes/grupo-vacunas.js` | `#grupo-vacunas` | `click` | Burbuja (delegación) | Quita la fila cuyo botón `[data-accion="quitar"]` se pulsa, también las creadas después |
| `js/componentes/perfil-animal.js` | `<dialog id="perfil">` | `click` | Objetivo | Cierra el perfil si el clic cae fuera del panel; ignora los que llegan de dentro |
| `js/componentes/pisadas.js` | `#pisadas` | `pointerover` | Burbuja (delegación) | Marca la casilla por la que pasa el puntero |
| `js/componentes/pisadas.js` | `#pisadas` | `animationend` | Burbuja (delegación) | Quita la marca de la casilla cuando acaba la animación |
| `js/componentes/proteccion.js` | `#cerrar-sesion` | `click` | Objetivo | Borra la sesión, deja un aviso y vuelve a `index.html` |
| `js/componentes/validacion-formulario.js` | Formulario | `blur` | **Captura** | La primera validación de un campo, al salir de él |
| `js/componentes/validacion-formulario.js` | Formulario | `input` | Burbuja | Vuelve a validar los campos ya tocados con cada cambio y los que dependen de ellos |
| `js/componentes/validacion-formulario.js` | Formulario | `submit` | Objetivo | Valida todo: con errores avisa y pone el foco en el primero; si todo está bien, llama a `alEnviar` |
| `js/componentes/ver-clave.js` | Formulario de acceso o de registro | `click` | Burbuja (delegación) | Enseña u oculta la contraseña con el botón `[data-ver-clave]` |
| `js/paginas/ficha.js` | Formulario de la ficha | `change` | Burbuja | Revalida los campos de los bloques ocultos para quitarles el error viejo |
| `js/paginas/listado.js` | `#lista-animales` | `click` | Burbuja (delegación) | Abre el perfil (`[data-accion="ver"]`) o pide confirmar el borrado (`[data-accion="borrar"]`) |
| `js/paginas/listado.js` | `<dialog id="perfil">` | `close` | Objetivo | Devuelve el foco a la foto que abrió el perfil |
| `js/paginas/listado.js` | `<dialog id="dialogo-borrar">` | `close` | Objetivo | Si `returnValue` es `confirmar`, borra el animal, repinta y avisa |
| `js/paginas/listado.js` | `#buscador` | `input` | Objetivo | Busca 250 ms después de dejar de teclear (`debounce`) y vuelve a la página 1 |
| `js/paginas/listado.js` | `.filtros-estado` | `click` | Burbuja (delegación) | Cambia el filtro con el botón `[data-filtro]` pulsado |
| `js/paginas/listado.js` | `#limpiar-filtros` | `click` | Objetivo | Vacía el buscador, quita el filtro y pone el foco en el buscador |
| `js/paginas/registro.js` | `#clave` | `input` | Objetivo | Marca los requisitos de la contraseña mientras se escribe |
| `js/paginas/usuarios.js` | `#lista-usuarios` | `click` | Burbuja (delegación) | Da o quita el rol de administrador con el botón `[data-accion="cambiar-rol"]` |
| `js/paginas/usuarios.js` | `#buscador` | `input` | Objetivo | Busca 250 ms después de dejar de teclear (`debounce`) y vuelve a la página 1 |
| `js/paginas/usuarios.js` | `#limpiar-filtros` | `click` | Objetivo | Vacía el buscador y pone el foco en él |

**Dónde uso la delegación y qué gano.** En la lista de animales, la lista de usuarios, los filtros, la paginación, el grupo de vacunas, el ojo de la contraseña y las casillas de las pisadas. El oyente va en el contenedor y, dentro, `evento.target.closest('[data-accion="borrar"]')` sube desde el elemento pulsado hasta el botón que busca (el `target` puede ser el icono SVG de dentro del botón, por eso no basta con mirar `target`). Gano tres cosas:

- Un solo oyente en lugar de uno por tarjeta, por chapa o por casilla (son 700 en las pisadas).
- Los elementos que se crean después funcionan sin registrar nada: `pintar()` recrea las tarjetas del listado con cada búsqueda o cambio de página, y el grupo de vacunas añade filas.
- No se acumulan oyentes que haya que quitar al repintar.

En los formularios hago algo parecido sin `closest`: un oyente en el `<form>` para `input` y `change` escucha a todos sus campos, también a las vacunas que se añaden después, y mira `evento.target` para saber cuál.

**Dónde uso la captura y por qué no servía la burbuja.** Solo en la primera validación, con `blur`: `formulario.addEventListener('blur', …, true)`. El evento `blur` no sube por el DOM, así que un oyente normal en el formulario no lo recibiría nunca; solo lo oiría uno puesto en cada campo. En la fase de captura el evento baja desde `window` hasta el campo y pasa por el formulario de camino. Así un único oyente valida todos los campos, también los creados después, y `evento.target` es el campo que ha perdido el foco.

**`stopPropagation`: no lo uso.** Sí hay un `stopImmediatePropagation()`, una vez, en el oyente de `submit` de la validación, cuando el formulario tiene errores. Junto a `preventDefault()` (que impide el envío del navegador), corta el evento para que ningún otro oyente de `submit` del mismo formulario, registrado después, reciba un envío no válido y lo trate como si lo fuera.

## Pruebas y cobertura

### La pirámide

| Tipo | Fichero | Qué prueba | Tests |
|------|---------|------------|------:|
| Unitario | `tests/unitarios/sesion.test.js` | El módulo de sesión con `AlmacenFalso` y con `sessionStorage`: guardar y leer, que no guarda la contraseña, borrar y diez formas de datos estropeados | 31 |
| Unitario | `tests/unitarios/usuarios.test.js` | El módulo de usuarios con `AlmacenFalso`: el primero es administrador, nombres repetidos, contraseña correcta e incorrecta, que solo se guarda el resumen y los datos estropeados | 20 |
| Unitario | `tests/unitarios/animales.test.js` | El módulo de animales con `AlmacenFalso` y `generarId` sustituido por un `vi.fn()` (así se sabe qué `id` sale): la clave de cada usuario, leer, buscar, dar de alta, editar sin duplicar y borrar, que un usuario no ve los animales de otro y los datos estropeados | 70 |
| Unitario | `tests/unitarios/validadores.test.js` | Los validadores del registro y de la ficha con tablas `it.each`: casos válidos con los límites (3 y 20 caracteres, 8 en la contraseña, tildes y ñ) y al menos un caso no válido por cada regla, con su motivo; la letra de control del DNI | 108 |
| Unitario | `tests/unitarios/paginacion.test.js` | `paginar`: la primera y la última página, páginas que no existen (0, negativas, 99, decimales, texto, `NaN`), la lista vacía, cuántas páginas hay, el error si `porPagina` no vale y que no cambia la lista | 45 |
| Unitario | `tests/unitarios/clave.test.js` | El `resumirClave` real con resúmenes conocidos (los tests de usuarios lo sustituyen por un doble) | 3 |
| Integración | `tests/integracion/proteccion-rol.test.js` | `usuarios.html` real en happy-dom con `AlmacenFalso` y la navegación sustituida por `vi.fn()`: quien no es administrador va a `listado.html` con el aviso de error y no ve nada, sin sesión (o con una estropeada) va a `index.html`, la sesión de administrador que ya no vale según la lista guardada también va al listado, y el administrador se queda y ve la lista | 15 |
| Integración | `tests/integracion/listado.test.js` | `listado.html` real en happy-dom con `AlmacenFalso` y dobles de navegación y dirección: búsqueda con el debounce de 250 ms (`vi.useFakeTimers()`), cambio de página y `?pagina`, contador y mensajes vacíos, filtros por estado y borrado con el diálogo | 37 |
| Integración | `tests/integracion/ficha.test.js` | `ficha.html` real en happy-dom con `AlmacenFalso` y dobles de navegación, de la fecha de hoy y de la dirección (`?id`): la validación al salir y al escribir con el mensaje de cada campo (tabla «La entidad»), los condicionales y las vacunas, el envío con errores (no guarda, avisa y lleva el foco al primer error), el envío válido comparando con `toEqual` el objeto completo guardado (adoptado y no adoptado, con vacunas), sin doble envío, y la edición con `?id` sin duplicar | 59 |
| Extremo a extremo | `e2e/sesion.spec.js` (con `e2e/ayudas.js`) | El recorrido de la sesión en Chromium: el primer usuario se registra y ve «Usuarios», cierra sesión y vuelve a entrar, contraseña incorrecta, un segundo usuario normal sin «Usuarios», acceso sin sesión y con sesión | 6 |
| Extremo a extremo | `e2e/crud.spec.js` (con `e2e/ayudas.js`) | El recorrido del CRUD en Chromium: dar de alta un animal rellenando la ficha completa (especie, foto, estado, esterilización y vacuna) y verlo en el listado, abrirlo desde «Editar» con todos sus datos, editarlo sin duplicarlo, cancelar el borrado y borrarlo con confirmación; en cada paso se recarga la página para comprobar que lo guardado sigue ahí | 5 |
| Extremo a extremo | `e2e/humo.spec.js` | La prueba de humo: la página de inicio responde, tiene su título «Iniciar sesión \| Huellas» y muestra el formulario de acceso (usuario, contraseña y «Entrar»). No crea datos ni depende del almacenamiento, así que se ejecuta sola, en local o contra la web publicada con `BASE_URL`: `npx playwright test e2e/humo.spec.js` | 3 |

En total, `npm test` pasa **388** tests unitarios y de integración en 9 ficheros, y `npm run e2e`, **14** pruebas de extremo a extremo en 3 ficheros.

**Por qué cada cosa va en su nivel:**

- **Unitario:** los módulos de datos y la lógica pura. No usan el DOM: reciben el almacenamiento como parámetro (se les da un `AlmacenFalso`) o solo trabajan con lo que reciben. Son los más rápidos (milisegundos) y los que dicen exactamente qué regla falla, así que ahí van los muchos casos: cada límite de cada validador, cada página que no existe, cada forma de dato estropeado.
- **Integración:** una página entera con todos sus módulos juntos, en happy-dom. Prueban lo que ningún módulo hace solo: que el `blur` llegue a la validación y salga el mensaje en su caja, que el envío guarde el objeto correcto, que la búsqueda espere 250 ms y repinte, que la protección por rol no deje ver nada. No necesitan un navegador de verdad ni guardan nada en él, porque las páginas reciben sus dependencias como parámetros.
- **De extremo a extremo:** pocos recorridos completos, como los haría una persona, en Chromium de verdad y con `localStorage` y `sessionStorage` reales: registrarse, entrar, salir, dar de alta, editar y borrar, recargando para comprobar que lo guardado sigue ahí. Son los más lentos (segundos) y los únicos que prueban lo que happy-dom no tiene: el CSS, la navegación entre páginas y el `step` de los decimales del peso. Por eso no repiten los casos raros: esos ya están en los niveles de abajo.

### Cómo se simulan el usuario, los servicios y el tiempo

- **El usuario**, en los tests de integración: `tests/pagina.js` tiene `cargarPagina`, `escribir(campo, valor)`, que cambia el valor y lanza `input` con burbuja, como al teclear, y `salir(campo)`, que lanza `blur`, que no sube y la validación recibe en captura; `ficha.test.js` añade sus propias ayudas, como `elegir(lista, valor)`, que lanza `input` y `change` como el navegador al cambiar una lista; los clics son `boton.click()`, y el envío es `formulario.requestSubmit()`, que lanza `submit` igual que el botón o Intro (`submit()` se lo saltaría). En los E2E, Playwright hace clics, escribe y pulsa Tab de verdad, y busca cada elemento por su rol y su etiqueta (`getByRole`, `getByLabel`).
- **Los servicios:** el almacenamiento es un `AlmacenFalso` (un `Map` con `getItem`, `setItem` y `removeItem`); la navegación es `navegar: vi.fn()`, y el test comprueba con qué página se ha llamado (`expect(navegar).toHaveBeenCalledExactlyOnceWith('index.html')`); la dirección del listado es un objeto `{ leer, guardar }` hecho con `vi.fn()`; en los tests de usuarios, el resumen de la contraseña es `vi.fn(async () => 'a'.repeat(64))`, y en los de animales, `generarId` también es un `vi.fn()`.
- **El tiempo:** el buscador del listado se prueba con `vi.useFakeTimers()` y `vi.advanceTimersByTime(249)` y `(1)`: no busca antes de 250 ms y sí justo después, sin esperar de verdad. La ficha recibe la fecha de hoy como parámetro (`hoy: HOY`), así que el `max` de las fechas no depende del día en que se pasan los tests.

### Las mismas pruebas E2E con `serve` y contra la web desplegada

`playwright.config.js` lee la variable `BASE_URL`:

- **Sin ella** (en mi equipo y en el trabajo `E2E` de `ci.yml`), arranca `npx serve@14.2.6 --listen 3901 .` y prueba `http://localhost:3901`. Si la web del Dev Container ya está en ese puerto, la reutiliza (`reuseExistingServer`).
- **Con ella** (`despliegue.yml` y el trabajo `Humo` de `release.yml`), no arranca nada y prueba esa dirección: `BASE_URL=https://huellas-protectora-zeta.vercel.app npx playwright test e2e/humo.spec.js`.

Para que valgan en los dos sitios, las pruebas usan direcciones relativas (`page.goto('/registro.html')`) y buscan los elementos por lo que se lee en la página, no por cómo está montada. Cada prueba empieza con un contexto nuevo de Playwright, con el almacenamiento vacío, así que no dependen unas de otras ni de lo que haya en la web desplegada. Contra la web desplegada salieron dos carreras que con `serve` no salían (las cuento en «Integración continua» y en «Despliegue continuo»): por eso las pruebas de alta y de edición esperan a que la ficha esté preparada antes de escribir.

### Salida de `npm run coverage`

```text
> mi-aplicacion@1.0.0 coverage
> vitest run --coverage

 RUN  v5.1.0 /work
      Coverage enabled with v8

 ✓ tests/unitarios/usuarios.test.js (20 tests) 19ms
 ✓ tests/unitarios/animales.test.js (70 tests) 25ms
 ✓ tests/unitarios/clave.test.js (3 tests) 7ms
 ✓ tests/unitarios/validadores.test.js (108 tests) 13ms
 ✓ tests/integracion/proteccion-rol.test.js (15 tests) 207ms
 ✓ tests/integracion/listado.test.js (37 tests) 759ms
 ✓ tests/unitarios/sesion.test.js (31 tests) 6ms
 ✓ tests/unitarios/paginacion.test.js (45 tests) 7ms
 ✓ tests/integracion/ficha.test.js (59 tests) 1716ms

 Test Files  9 passed (9)
      Tests  388 passed (388)
   Start at  15:45:57
   Duration  6.61s (environment 89%, tests 7%, import 2%, worker 1%, transform 1%)

 % Coverage report from v8
----------------|---------|----------|---------|---------|-------------------
File            | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
----------------|---------|----------|---------|---------|-------------------
All files       |     100 |      100 |     100 |     100 |
 paginacion.js  |     100 |      100 |     100 |     100 |
 validadores.js |     100 |      100 |     100 |     100 |
----------------|---------|----------|---------|---------|-------------------
```

### Salida de `npm run e2e`

```text
> mi-aplicacion@1.0.0 e2e
> playwright test

Running 14 tests using 3 workers

  ✓   1 [chromium] › e2e/humo.spec.js:12:3 › Prueba de humo › la página de inicio responde (236ms)
  ✓   4 [chromium] › e2e/humo.spec.js:18:3 › Prueba de humo › la página de inicio tiene su título (180ms)
  ✓   5 [chromium] › e2e/humo.spec.js:24:3 › Prueba de humo › la página de inicio muestra el formulario de inicio de sesión (177ms)
  ✓   3 [chromium] › e2e/sesion.spec.js:17:3 › Sesión › el primer usuario se registra, entra en el listado y ve «Usuarios» porque es administrador (872ms)
  ✓   2 [chromium] › e2e/crud.spec.js:24:3 › CRUD de animales › da de alta un animal con la ficha completa y lo ve en el listado, también tras recargar (2.7s)
  ✓   6 [chromium] › e2e/sesion.spec.js:28:3 › Sesión › cierra la sesión, vuelve a la página de acceso y vuelve a entrar con sus datos (3.3s)
  ✓   8 [chromium] › e2e/sesion.spec.js:43:3 › Sesión › con una contraseña incorrecta avisa y se queda en la página de acceso (1.9s)
  ✓   7 [chromium] › e2e/crud.spec.js:47:3 › CRUD de animales › la ficha guardada se abre desde «Editar» con todos sus datos, también tras recargar (4.3s)
  ✓   9 [chromium] › e2e/sesion.spec.js:56:3 › Sesión › un segundo usuario entra como usuario normal y no ve «Usuarios» (4.3s)
  ✓  11 [chromium] › e2e/sesion.spec.js:68:3 › Sesión › sin sesión, el listado lleva a la página de acceso (211ms)
  ✓  10 [chromium] › e2e/crud.spec.js:82:3 › CRUD de animales › edita el animal: cambia sus datos, no se duplica y los cambios siguen al recargar (4.0s)
  ✓  12 [chromium] › e2e/sesion.spec.js:75:3 › Sesión › con la sesión iniciada, la página de acceso lleva directamente al listado (2.2s)
  ✓  13 [chromium] › e2e/crud.spec.js:120:3 › CRUD de animales › al borrar, si se cancela en el diálogo el animal sigue ahí, también tras recargar (5.3s)
  ✓  14 [chromium] › e2e/crud.spec.js:140:3 › CRUD de animales › borra el animal al confirmar en el diálogo y sigue borrado al recargar (5.2s)

  14 passed (25.2s)
```

### El umbral y lo que queda sin probar

**Umbral:** `npm run coverage` mide solo las funciones puras con reglas (`js/logica/validadores.js` y `js/logica/paginacion.js`, en `coverage.include` de `vitest.config.js`) y exige al menos un **90 % de líneas** (`thresholds: { lines: 90 }`). Si baja, el comando falla y el trabajo `Tests` de la integración continua se pone en rojo. Hoy está al 100 % de líneas, ramas y funciones en los dos ficheros.

La cobertura cuenta todo lo que pasa por esas líneas, también desde los tests de integración: la ficha usa los validadores de verdad. Por eso quitar un caso suelto no la hace fallar, y quitar los tests unitarios de los validadores sí. Lo comprobé desactivando tests:

| Qué quité | Tests | Líneas | ¿Falla `npm run coverage`? |
|-----------|------:|-------:|:--------------------------:|
| Nada | 388 | 100 % | No |
| Un caso de `validarUsuario` (la fila `ñu_23`) | 387 | 100 % | No |
| Los `describe` de `validarDni` y `letraDni` (24 tests) | 364 | 98,11 % | No: solo queda sin cubrir la línea 179; los tests de integración de la ficha pasan por el resto |
| Todo `tests/unitarios/validadores.test.js` | 280 | 73,58 % | **Sí**: `ERROR: Coverage for lines (73.58%) does not meet global threshold (90%)` y el comando termina con error |

**Qué queda sin probar, o sin medir, y por qué:**

- **El resto de la lógica pura** (`busqueda.js`, `filtros.js`, `pagina-url.js`, `fechas.js`, `resumen.js`, `normalizar-animal.js`…) no entra en la medida. No tiene tests unitarios propios: la prueban los tests de integración del listado y de la ficha (buscar sin tildes, filtrar, `?pagina=`, el objeto guardado con `toEqual`). Medí solo los dos ficheros con más reglas y casos límite.
- **Los componentes y las páginas** no se miden: se prueban por su comportamiento en los tests de integración y en los E2E, no por sus líneas.
- **El acceso y el registro** no tienen test de integración: los cubre el recorrido E2E de la sesión.
- **Lo que happy-dom no sabe hacer:** el `step` de los decimales (lo cubre el E2E del CRUD), `startViewTransition` (en happy-dom el cambio se aplica sin transición) y el CSS.
- **La decoración** (`escena.js` y `pisadas.js`) no tiene tests: no guarda nada ni cambia lo que hace la aplicación, y se revisa a ojo.

## Integración continua

### ESLint y Prettier

Además de las reglas recomendadas y de `no-var`, `prefer-const` y `eqeqeq`, que ya traía el punto de partida, `eslint.config.js` añade estas cuatro:

| Regla | Qué comprueba | Por qué la quiero |
|-------|---------------|-------------------|
| `camelcase` (con `properties: 'never'`) | Que las variables y funciones se llamen en *camelCase*: `leerSesion`, no `leer_sesion` | Todo el proyecto nombra así y un nombre distinto despista al leer. Las propiedades quedan fuera porque algunas vienen de fuera, como las claves que guarda el navegador |
| `curly` (con `multi-line`) | Que un `if`, `else`, `for` o `while` que ocupe más de una línea lleve llaves | Sin llaves, añadir una segunda línea a un `if` la deja fuera de él sin que se note. En una sola línea se permite (`if (vacio) return;`), aunque en el proyecto se usan siempre llaves |
| `no-param-reassign` | Que no se asigne otro valor a un parámetro (`valor = valor.trim()`) | Los módulos reciben el almacenamiento, la sesión o la navegación como parámetros: si una función los cambiara, quien la llama dejaría de saber con qué trabaja. Se usa una variable nueva (`const usuario = valor.trim()`) |
| `no-else-return` | Que no haya un `else` después de un `if` que ya termina en `return` | El `else` sobra: el código queda más plano y se lee de arriba abajo, con los casos que salen antes, como en `iniciarAcceso` |

No se usa `no-console`: fallaría en `scripts/construir.js`, que escribe en la terminal y no se modifica.

Para comprobar que funcionan, un fichero con un fallo de cada una da cuatro errores:

```text
  2:17  error  Identifier 'con_guion_bajo' is not in camel case  camelcase
  3:3   error  Assignment to function parameter 'valor'          no-param-reassign
  5:5   error  Expected { after 'if' condition                   curly
  8:10  error  Unnecessary 'else' after 'return'                 no-else-return
✖ 4 problems (4 errors, 0 warnings)
```

Con el código del proyecto, las dos órdenes terminan sin errores:

```text
$ npm run lint
> eslint .

$ npm run format:check
> prettier --check .
Checking formatting...
All matched files use Prettier code style!
```

### Un problema real, visto con el depurador

**El problema.** La primera vez que `E2E desplegado` pasó las pruebas contra una vista previa de Vercel (*pull request* [#81](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/81)), falló la prueba de editar un animal, que con `serve` en local nunca fallaba. Más tarde, en la [#87](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/87), falló la de dar de alta. En las dos lo arreglé haciendo que la prueba esperase a la ficha, porque sospechaba que escribía antes de que el JavaScript terminara de prepararla. Pero era una sospecha: después lo reproduje con el depurador para ver exactamente qué pasaba y comprobar que el arreglo atacaba la causa.

**Cómo lo reproduje.** Usé el depurador de Chromium, el mismo de la pestaña *Sources* de las DevTools, pero manejado desde un script de Playwright con el protocolo de las DevTools (`page.context().newCDPSession(page)`), para poder repetirlo igual cada vez:

1. **Red lenta**, como la de una web desplegada lejos: `Network.emulateNetworkConditions` con 600 ms de espera por petición (lo que hace la opción *Throttling* de la pestaña *Network*).
2. **Un punto de ruptura** en `js/paginas/ficha.js`, en la línea 213 (218 cuando lo hice, antes de quitar la regla de las fechas anteriores al ingreso), `rellenarFicha(formulario, editado);`, con `Debugger.setBreakpointByUrl` (como hacer clic en el número de la línea en *Sources*).
3. Abrí `ficha.html?id=a1` de un animal guardado llamado «Thor» e hice lo mismo que la prueba antigua: escribir «Thor Grande» en cuanto el campo aparece.
4. En la pausa, miré las variables del momento con `Debugger.evaluateOnCallFrame` (como el panel *Scope* o la consola en pausa) y avancé una línea con *Step over* (`Debugger.stepOver`).

**Lo que vi:**

- La prueba escribió «Thor Grande» a los 644 ms. En ese momento todavía no se había cargado ninguna hoja de estilos (`document.styleSheets.length` era 0), así que la regla que oculta las páginas privadas hasta comprobar la sesión aún no se aplicaba: para Playwright, el campo estaba visible y se podía escribir en él.
- El depurador se paró en esa línea a los 4389 ms: casi cuatro segundos después, porque `ficha.js` importa sus módulos en cadena y cada uno es otra petición lenta. En la pausa, `formulario.elements.nombre.value` valía **`'Thor Grande'`** (lo de la prueba) y `editado.nombre` valía `'Thor'` (lo guardado).
- Tras *Step over*, en la línea siguiente, `formulario.elements.nombre.value` valía **`'Thor'`**: `rellenarFicha` había puesto lo guardado encima de lo escrito, y al terminar de cargar el campo seguía diciendo «Thor». Lo que la prueba escribió se había perdido.
- Con el punto de ruptura en la línea 169 (174 entonces; `formulario.elements.ingreso.max = hoy;`) y una ficha nueva, en la pausa el nombre ya estaba escrito, `formulario.elements.ingreso.max` estaba vacío y `getEventListeners(formulario)` no tenía ningún oyente; al terminar de cargar tenía `change`, `input`, `cambio-vacunas`, `blur` y `submit`. Es decir: en el alta, la prueba rellenaba la ficha antes de que existiera la validación que tenía que oír lo que escribía.
- Sin red lenta y sin depurador, la misma prueba no perdió lo escrito en ninguna de diez vueltas: por eso en local nunca salía.

**Cómo lo resolví.** El fallo no estaba en la web, sino en la prueba: escribía en una página que todavía no estaba lista, y en local no se notaba porque todo llega en milisegundos. Así que las pruebas esperan a que la ficha esté lista antes de escribir, y lo comprueban con algo que solo pasa cuando el JavaScript ha terminado:

- **Editar** (`e2e/crud.spec.js`): antes de escribir, espera a que el campo tenga el nombre guardado: `await expect(page.getByRole('textbox', { name: 'Nombre *', exact: true })).toHaveValue(nombre);`.
- **Dar de alta** (`darDeAlta` en `e2e/ayudas.js`): espera a que la fecha de ingreso tenga el `max` de hoy, que se pone en la misma pasada que los oyentes: `await expect(page.locator('#ingreso')).toHaveAttribute('max', /^\d{4}-\d{2}-\d{2}$/);`.

Lo volví a probar con la espera de la edición y la misma red lenta: el nombre nuevo se queda. Aprendí que una prueba E2E no debe esperar a que «cambie la dirección», sino a algo que diga que la página ya está preparada.

### El workflow

`.github/workflows/ci.yml` se ejecuta con cada `push` a `main` y con cada *pull request* hacia `main`. Solo tiene permiso para leer el código (`permissions: contents: read`). Cada trabajo empieza en una máquina limpia de `ubuntu-latest`: descarga el código, instala Node.js 24 con la caché de npm (así no descarga los paquetes cada vez) y las dependencias exactas de `package-lock.json` con `npm ci`.

| Trabajo | Espera a | Pasos | Artefacto |
|---------|----------|-------|-----------|
| `Calidad` | — | `npm run lint` y `npm run format:check` | — |
| `Tests` | `Calidad` (`needs`) | `npm run coverage`: pasa los tests y comprueba el umbral de cobertura | `cobertura`: la carpeta `coverage/` con el informe en HTML |
| `E2E` | `Tests` (`needs`) | `npx playwright install --with-deps chromium` y `npm run e2e` | `playwright-report`: el informe de Playwright, **solo si algo falla** (`if: failure()`) |

**Por qué en ese orden:** revisar el código es lo más rápido y barato. Si falla, no tiene sentido gastar minutos en los tests: `needs` hace que `Tests` ni empiece. Por la misma razón `E2E` espera a `Tests`: instalar Chromium y recorrer la web en un navegador es lo más lento, y no merece la pena si ya fallan los tests o el umbral de cobertura.

**Una sola ejecución por rama:** el bloque `concurrency` agrupa las ejecuciones por *workflow* y por rama (`github.ref`) y, con `cancel-in-progress: true`, cancela la anterior cuando subes otro commit a la misma rama. Así no se gastan minutos en comprobar un commit que ya está desfasado.

**Cómo descargar la cobertura:** en GitHub, pestaña **Actions** → la ejecución que quieras → al final de la página, el apartado **Artifacts** → `cobertura`. Se baja un `.zip`; al descomprimirlo, el informe se abre con `index.html` en el navegador. Si `E2E` falla, ahí aparece también `playwright-report`, que se abre igual. Los artefactos se conservan 90 días.

**Insignia:** la que está al principio de este README muestra el resultado de la última ejecución del *workflow* en `main` (verde si pasa, roja si falla) y enlaza con la lista de ejecuciones.

**Ejecución en verde con sus artefactos:** [ejecución 44555368232](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/actions/runs/44555368232) (*pull request* 66: los tres trabajos en verde y el artefacto `cobertura`)

## Despliegue continuo

### Vercel

El proyecto de Vercel está importado desde este repositorio con la aplicación de GitHub de Vercel, en el plan gratuito (*Hobby*), así que no hace falta ningún token ni secreto.

- ***Preset*: Other.** La web no usa ningún *framework*: son páginas HTML con módulos de JavaScript.
- ***Build*: `npm run build`.** `scripts/construir.js` copia las páginas, `css/`, `js/`, `img/` y el CSS de Bootstrap de `node_modules` a `dist/`. Sin este paso faltaría Bootstrap, porque `node_modules` no está en el repositorio.
- **Carpeta de salida: `dist`.** Es lo único que se publica: ni los tests ni la configuración llegan a la web.
- **Protección de los despliegues desactivada** (*Vercel Authentication*). Con ella, las vistas previas piden iniciar sesión en Vercel, y Playwright no podría abrirlas para ejecutar las pruebas contra cada despliegue. El repositorio ya es público, así que no se esconde nada.
- **Deployment Checks: `Calidad`, `Tests`, `E2E` y `E2E desplegado`.** Los tres primeros son los trabajos de `ci.yml` y el cuarto el de `despliegue.yml`, todos importados como comprobaciones de GitHub. Con cada `push` a `main`, Vercel construye la versión nueva a la vez que se ejecuta el *workflow*, pero la deja en «Waiting for checks to complete» y solo la publica en el dominio de producción cuando todos están en verde. Si uno falla, la versión queda retenida y la web sigue con la anterior. Exijo los cuatro porque cada uno protege una cosa distinta: el estilo y los errores del código, la lógica con su cobertura, los recorridos de verdad en un navegador y que la versión ya construida por Vercel funciona antes de publicarla. Vercel reconoce cada comprobación por el nombre del trabajo: si lo cambio, hay que volver a elegirla.
- **Asignación automática del dominio de producción activada** (viene así por defecto): cuando las comprobaciones pasan, la versión nueva pasa sola a <https://huellas-protectora-zeta.vercel.app>.
- **Vistas previas.** Cada *pull request* tiene su propio despliegue con su dirección, y Vercel la deja en un comentario de la *pull request* (por ejemplo, en la [#73](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/73), <https://huellas-protectora-git-vercel-produccion-javi-f73d.vercel.app>). Es la web tal como quedará al fusionar, sin tocar la de producción, y como la protección está desactivada se abre en una ventana privada sin iniciar sesión.

### Pruebas contra lo desplegado

Que las pruebas pasen con `serve` en el *workflow* no garantiza que la web desplegada funcione: puede faltar un fichero en `dist/` o una ruta puede comportarse distinto. Por eso `.github/workflows/despliegue.yml` vuelve a pasar los recorridos E2E contra cada despliegue de Vercel:

- **Cuándo, en una *pull request*:** con el evento `deployment_status`, que Vercel envía a GitHub cuando termina la vista previa. En Vercel hay que tener activado «`deployment_status` Events» (Settings → Git). Así `E2E desplegado` aparece entre las comprobaciones de la *pull request*.
- **Cuándo, en `main`:** con el evento `repository_dispatch` de tipo `vercel.deployment.ready`, que Vercel envía cuando la versión de producción está construida pero todavía sin publicar. Solo se prueba si `client_payload.environment` es `production`; la dirección llega en `client_payload.url` y el commit desplegado en `client_payload.git.sha`, que es el que se descarga.
- **Un trabajo, `E2E desplegado`**, que solo se ejecuta si el despliegue ha terminado bien: `if: github.event.deployment_status.state == 'success'`.
- **Pasos:** descarga el código, instala Node.js 24, `npm ci`, Chromium y `npm run e2e` con `BASE_URL` igual a la dirección de ese despliegue (`github.event.deployment_status.environment_url`). Con `BASE_URL`, `playwright.config.js` no arranca ningún servidor local. Si algo falla, sube el informe de Playwright.

La primera vez que se ejecutó, contra la vista previa de su propia rama, encontró un fallo que en local nunca salía: la prueba de editar un animal escribía el nombre nuevo antes de que la ficha terminara de rellenarse con lo guardado, porque en la web desplegada los módulos tardan algo más en llegar, y el relleno pisaba lo escrito. La prueba ahora espera a que el campo tenga el nombre guardado antes de escribir. Es justo el tipo de diferencia entre local y desplegado que este *workflow* sirve para encontrar.

Al principio solo usaba `deployment_status`, como pide el enunciado, y al añadir `E2E desplegado` a los Deployment Checks la versión de producción se quedó en «Waiting for checks to complete» sin salir de ahí. Mirando las horas de los avisos lo entendí: Vercel solo envía `deployment_status` con `success` de producción **después** de publicar, y no publicaba hasta que pasara `E2E desplegado`, así que cada uno esperaba al otro. La documentación de los Deployment Checks de Vercel lo explica: para probar antes de publicar hay que usar `vercel.deployment.ready`. Por eso el *workflow* escucha los dos avisos, cada uno para su caso, con el mismo trabajo `E2E desplegado`.

### Prueba de humo y Release

La **prueba de humo** (`e2e/humo.spec.js`) solo comprueba que la web publicada está viva: la página de inicio responde, tiene su título y muestra el formulario de inicio de sesión. No crea datos, así que se puede lanzar contra producción sin ensuciar nada.

`.github/workflows/release.yml` publica una versión al subir un *tag* que empieza por `v` (`v0.9`, `v1.0`). Tiene permiso `contents: write` porque crea la Release, y tres trabajos encadenados con `needs`, de modo que si uno falla los siguientes no se ejecutan:

1. **`Comprobar`:** `npm ci`, ESLint, Prettier y `npm test` sobre el código del *tag*.
2. **`Humo`:** instala Chromium y pasa solo la prueba de humo contra la web publicada, con `BASE_URL` igual a la dirección de producción, escrita en el *workflow* con `env` porque no es un secreto.
3. **`Release`:** `npm run build`, comprime `dist/` en un zip con el nombre de la versión (`github.ref_name`, por ejemplo `v1.0.zip`) y crea la Release con `gh release create --generate-notes`, que escribe las notas a partir de los commits. `gh` usa el *token* que GitHub crea en cada ejecución (`GH_TOKEN: ${{ github.token }}`), así que no hay ningún secreto guardado.

Lo probé con el *tag* intermedio `v0.9`: los tres trabajos pasaron y la [Release `v0.9`](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/releases/tag/v0.9) tiene `v0.9.zip` (unos 2,7 MB) con solo lo que se publica: las cinco páginas, `css/`, `js/`, `img/` y el CSS de Bootstrap, sin tests ni configuración. Sus notas enumeran las *pull requests* fusionadas desde la versión anterior.

### El camino de un cambio

Así llega un cambio desde mi ordenador hasta <https://huellas-protectora-zeta.vercel.app>:

1. **Trabajo en una rama propia** (una por tarjeta de Trello), con commits pequeños, y antes de subirla paso la Definición de Hecho en el contenedor: formato, ESLint, tests, cobertura, documentación, *build* y E2E.
2. **`git push` y *pull request* contra `main`.** A partir de aquí pasan dos cosas a la vez:
   - **Integración continua** (`ci.yml`): `Calidad` (ESLint y Prettier) → `Tests` (Vitest con cobertura y su umbral del 90 %) → `E2E` (Playwright contra la web servida con `serve` en la máquina de GitHub). Van encadenados: si falla uno, los siguientes no se ejecutan.
   - **Vercel construye la vista previa** de la rama con `npm run build` y deja su dirección en un comentario de la *pull request*. Cuando termina, avisa a GitHub con `deployment_status` y `despliegue.yml` pasa los mismos recorridos E2E contra esa vista previa (`E2E desplegado`). Así se prueba lo que de verdad se va a publicar, no solo lo que funciona en local.
3. **Primera decisión: ¿todo en verde en la *pull request*?**
   - **No:** no se fusiona. Miro qué ha fallado (el registro del trabajo, o el informe de Playwright que se sube como artefacto), lo corrijo en la misma rama, vuelvo a subirlo y se repite todo desde el paso 2. `main` no se entera.
   - **Sí:** reviso la vista previa en el navegador y fusiono con *merge*.
4. **El cambio llega a `main`.** Otra vez dos cosas a la vez: la integración continua se ejecuta sobre `main`, y Vercel construye la versión de producción, que todavía **no** se publica: se queda en «Waiting for checks to complete». Cuando está construida, `E2E desplegado` se ejecuta también contra esa versión.
5. **Segunda decisión: ¿todo en verde en `main`?** Los Deployment Checks de Vercel exigen `Calidad`, `Tests`, `E2E` y `E2E desplegado`.
   - **Sí:** Vercel asigna esa versión al dominio de producción y el cambio ya se ve en la web.
   - **No:** Vercel retiene la versión y la web sigue con la anterior, así que quien la usa no nota nada. El fallo se arregla con otra rama y otra *pull request*, y la versión buena se publica cuando todo vuelve a verde.
6. **Cuando quiero publicar una versión** (por ejemplo `v1.0`), subo un *tag*: `release.yml` comprueba el código, pasa la prueba de humo contra la web publicada y crea la Release con el zip de `dist/`.

En resumen: nada se fusiona sin pasar las comprobaciones de la *pull request*, y nada se publica sin pasar las de `main`.

**Web publicada:** <https://huellas-protectora-zeta.vercel.app>

| Evidencia | Enlace | Captura |
|-----------|--------|---------|
| *Pull request* con su vista previa y `E2E desplegado` | [#81](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/81), vista previa <https://huellas-protectora-git-e2e-desplegado-javi-f73d.vercel.app> | [`img/pr-comprobaciones.png`](img/pr-comprobaciones.png) |
| Versión retenida por Vercel | [Ejecución en rojo en `main`](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/actions/runs/46913992675) (PR [#86](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/86), deshecha en la [#87](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/87)) | [`img/vercel-retenido.png`](img/vercel-retenido.png) |
| Release `v1.0` | [Release `v1.0`](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/releases/tag/v1.0), con `v1.0.zip` (la web lista para servir) | — |

![Comprobaciones de la pull request 81: E2E desplegado, Calidad, Tests, E2E y los dos de Vercel en verde, con el comentario de Vercel que enlaza la vista previa](img/pr-comprobaciones.png)

**La versión retenida.** Para comprobar que Vercel no publica lo que no pasa las comprobaciones, rompí a propósito la prueba E2E que cierra la sesión y vuelve a entrar: en `e2e/sesion.spec.js` cambié el saludo que espera, «Hola de nuevo, …», por «Hola otra vez, …», que la web no dice. La web no cambió, solo la prueba. Lo subí en la *pull request* [#86](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/86), que ya salió con `E2E` y `E2E desplegado` en rojo, y la fusioné así a propósito.

- En `main` (`a4cad49`), la [integración continua](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/actions/runs/46913992675) pasó `Calidad` y `Tests` y falló en `E2E`; `E2E desplegado` también falló contra la versión que Vercel había construido.
- En Vercel, ese despliegue quedó como «Checks Failed» y «Production · Staged»: construido, pero sin publicar (captura de abajo).
- La web siguió con la versión anterior: el resumen del proyecto en Vercel seguía mostrando como despliegue de producción el de la PR 85 (`c2e504d`).
- Después lo deshice con la [#87](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/87) (un `git revert` del commit). En su primera pasada, `E2E desplegado` encontró otra carrera como la de la edición, ahora al dar de alta (la prueba rellenaba la ficha antes de que el JavaScript la preparase), y la arreglé en la misma PR. Con todo en verde, `main` (`607265f`) volvió a pasar las cuatro comprobaciones y Vercel publicó la versión nueva.

![Despliegue de producción retenido en Vercel: Checks Failed, Production Staged, con E2E y E2E desplegado en rojo y Calidad y Tests en verde](img/vercel-retenido.png)

## Organización del trabajo

### Definición de Hecho

Una tarea pasa a «Hecho» en Trello solo cuando cumple **todas** estas condiciones. Cada una se comprueba con una orden, con el tablero o con lo que se ve en GitHub, no con una opinión.

| Nº | Condición | Cómo se comprueba |
|----|-----------|-------------------|
| 1 | Cumple el «Hecho cuando» de su tarjeta | Se prueba a mano en el navegador o en la terminal, y se tacha la tarjeta solo después |
| 2 | El código vive en una rama propia y llega a `main` por una *pull request* fusionada con *merge* | La pestaña de la *pull request* en GitHub: rama, fusión y rama conservada |
| 3 | `npm run lint` y `npm run format:check` terminan sin errores | Se ejecutan en el contenedor y no sale ningún aviso |
| 4 | Si la tarea tiene lógica, sus tests están en esa tarea o en la tarjeta de tests que la cubre, y `npm test` pasa | Un test unitario para la lógica pura y los datos, y uno de integración para una página; la salida de `npm test` está en verde. Si los tests tienen tarjeta propia (S1-16, S1-17 y S2-22 a S2-25), la tarea se comprueba a mano y sus tests llegan con esa tarjeta |
| 5 | Desde el sprint 2: `npm run coverage` supera el umbral y, si la tarea toca un recorrido, `npm run e2e` pasa | La salida de ambas órdenes, sin fallos |
| 6 | Desde que existe el *workflow* (tarjeta S1-18): sus trabajos están en verde en la *pull request* antes de fusionar | La pestaña **Checks** de la *pull request* |
| 7 | No quedan `console.log`, código comentado, `TODO` sueltos, `var`, `==` ni variables globales | `npm run lint` y una búsqueda de `console.log` y `TODO` en el código |
| 8 | No hay `innerHTML` con datos, estilos escritos desde JavaScript ni atributos `on…` en el HTML | Una búsqueda de `innerHTML`, `.style` y `onclick=` (o `onsubmit=`…) en `js/` y en las páginas |
| 9 | Ningún dato es real: nombres, DNI, teléfonos y microchips son inventados | Se revisan los ficheros de la *pull request* antes de fusionar |
| 10 | Los commits son pequeños y su mensaje dice qué cambia | `git log --oneline` de la rama se lee sin abrir los ficheros |
| 11 | Si la tarea añade o cambia algo explicado en el README, el JSDoc o la tabla de oyentes, ya está actualizado | Se compara el código de la *pull request* con la sección correspondiente |
| 12 | Se puede explicar: qué hace cada línea y qué pasaría si se cambiara | Se cuenta en voz alta antes de fusionar, como en la exposición |

**Cambios en la definición:** si se modifica en un sprint, se anota aquí qué cambió y por qué.

- **Sprint 1, 6 de noviembre:** la condición 4 admite que los tests lleguen en su tarjeta propia. El tablero separa los módulos de sus tests (S1-16, S1-17 y S2-22 a S2-25) y la condición pedía lo contrario, así que una tarjeta de módulo no podía cerrarse.

### Sprints

| Sprint | *Tag* | Qué incluye | Reflexión |
|--------|-------|-------------|-----------|
| 1 | `v0.1` | Las cinco páginas con su diseño; registro con requisitos de la contraseña en vivo; inicio de sesión; roles (el primero es administrador); cabecera común; protección de las páginas por sesión y por rol; cierre de sesión; avisos con evento propio; cuatro reglas de ESLint; 91 tests unitarios; *workflow* con `Calidad` y `Tests` | Salió bien trabajar por tarjetas pequeñas, cada una en su rama y su *pull request*, y que los módulos reciban el almacenamiento y la navegación como parámetros: así los tests con `AlmacenFalso` fueron directos. Salió mal adelantarme: rehíce el diseño con una versión que ya funcionaba entera y tuve que quitar el código que no tocaba todavía (PR 7 a 9). Al revisar la Definición de Hecho vi que la condición 4 chocaba con las tarjetas de tests y la cambié. Para el sprint 2: una tarjeta cada vez, comprobar en el navegador antes de cada *pull request* y no fusionar sin el *workflow* en verde |
| 2 | `v0.2` | CRUD de animales: listado en muro con paginación en la dirección, buscador con *debounce* y atajo `/`, filtros por estado con sus cifras, perfil lateral y borrado con diálogo; ficha con galería de fotos, campos condicionales, vacunas, cartilla, alta y edición sin doble envío. Validación en tiempo real en los tres formularios. Página de usuarios con búsqueda, paginación y cambio de rol (siempre queda un administrador). Sección «Eventos». 388 tests unitarios y de integración, 11 pruebas E2E y umbral de cobertura del 90 %. *Workflow* con `Calidad`, `Tests` (cobertura como artefacto) y `E2E` | Salió bien repartir el trabajo en carriles que no tocaban los mismos ficheros y reutilizar los módulos: la página de usuarios no tiene código propio de búsqueda ni de paginación. Los tests de integración también dieron frutos: el de la ficha encontró un fallo real en los grupos de opciones. Salió mal no meter los E2E en el *workflow* desde el principio: una prueba estuvo rota varias tarjetas sin que nadie lo viera. Y el cierre llegó tarde: decidí no crear `v0.2` hasta que estuvieran todas las tarjetas. La Definición de Hecho no cambió. Para el sprint 3: la cuenta de Vercel lo primero, porque todo depende de ella, y ningún cambio sin los tres trabajos en verde |
| 3 | `v1.0` | Web publicada en Vercel (<https://huellas-protectora-zeta.vercel.app>) que solo se actualiza si pasan los Deployment Checks `Calidad`, `Tests`, `E2E` y `E2E desplegado`; vistas previas en cada *pull request*; `despliegue.yml` con los E2E contra cada vista previa (`deployment_status`) y contra la versión de producción antes de publicarla (`vercel.deployment.ready`); prueba de humo y `release.yml` con la Release y el zip de `dist/`; transiciones de vista al filtrar, buscar, paginar y cambiar un rol; revisión visual frente a la demo y auditoría de accesibilidad sin fallos; JSDoc y README completos con sus evidencias (PR con vista previa, versión retenida y el camino de un cambio) | Salió bien probar contra lo desplegado: encontró dos fallos que en local nunca salían (las pruebas escribían en la ficha antes de que estuviera lista) y me obligó a entender cuándo avisa Vercel y cuándo publica. Romper `main` a propósito confirmó que una versión mala no llega a la web. Salió mal el calendario: cerré el sprint después de la fecha, y perdí tiempo con ajustes de Vercel que venían apagados (dos tipos de aviso) y con un bloqueo entre `E2E desplegado` y la publicación que no había previsto. También se fusionó una *pull request* antes de que arrancara la CI porque mi guion de cierre no esperaba lo suficiente. La Definición de Hecho no cambió; lo que cambié fue el guion, que ahora espera a las cuatro comprobaciones por su nombre. Para otro proyecto: montar el despliegue continuo desde el primer sprint y leer la documentación de la herramienta antes de configurarla |

**Tablero de Trello:** <https://trello.com/b/P3FzyJnK/huellas-proyecto-dom-protectora-de-animales>

**Blog del proyecto:** [blog/README.md](blog/README.md), con las dificultades y los problemas conceptuales de cada sprint.

### Ramas y versiones

| Rama | Funcionalidad | *Pull request* |
|------|---------------|----------------|
| `estructura-inicial` | `.gitignore` y esqueleto vacío de páginas y módulos | [#2](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/2) |
| `package-lock` | `package-lock.json` y saltos de línea LF con `.gitattributes` | [#3](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/3) |
| `mi-proyecto` | Sección «Mi proyecto» del README | [#4](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/4) |
| `definicion-de-hecho` | Definición de Hecho del README | [#5](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/5) |
| `paginas-base` | Las cinco páginas HTML, `css/estilos.css`, las fotos y los SVG de la marca | [#6](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/6) |
| `limpieza-repositorio` | Deja el repositorio a la par de lo hecho: quita los módulos vacíos que aún no tocan, sus scripts y los estilos del botón de pausa | [#9](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/9) |
| `definicion-de-hecho-tests` | Ajusta la condición 4 de la Definición de Hecho a las tarjetas de tests | [#10](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/10) |
| `modulo-sesion` | `js/datos/sesion.js`: guardar, leer y borrar la sesión (usuario y rol) | [#11](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/11) |
| `cabecera` | Cabecera común de las páginas privadas y sus módulos de página | [#12](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/12) |
| `modulo-usuarios` | `js/datos/usuarios.js`: alta con rol, nombres repetidos y comprobación de la contraseña | [#13](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/13) |
| `validadores-registro` | `js/logica/validadores.js`: usuario, correo y requisitos de la contraseña | [#14](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/14) |
| `avisos` | `js/componentes/avisos.js`: evento propio `aviso`, un único oyente y avisos para la página siguiente | [#15](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/15) |
| `registro-requisitos` | Registro: requisitos de la contraseña en vivo y error con un nombre ocupado | [#16](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/16) |
| `ver-clave` | Botón del ojo para ver u ocultar la contraseña | [#17](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/17) |
| `huella-campo-valido` | La huella de los campos válidos aparece y se va, y deja sitio al ojo | [#18](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/18) |
| `registro-alta` | Registro: alta, sesión iniciada, aviso y paso al listado, sin doble envío | [#19](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/19) |
| `inicio-sesion` | Inicio de sesión: entrar, contraseña incorrecta y redirección si ya hay sesión | [#20](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/20) |
| `proteger-paginas` | Protección de las páginas privadas por sesión y por rol, y «Cerrar sesión» | [#21](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/21) |
| `reglas-eslint` | Cuatro reglas de ESLint propias, explicadas en el README | [#22](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/22) |
| `tests-usuarios-sesion` | Tests unitarios de los módulos de sesión y de usuarios | [#23](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/23) |
| `tests-validadores` | Tests unitarios de los validadores del registro con `it.each` | [#24](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/24) |
| `workflow-ci` | Workflow de integración continua, paso 1: trabajos `Calidad` y `Tests` | [#25](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/25) |
| `blog-sprint-1` | Entrada del sprint 1 en el blog | [#26](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/26) |
| `cierre-sprint-1` | Reflexión del sprint 1 y enlace al tablero | [#27](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/27) |
| `paginas-privadas-sin-parpadeo` | Las páginas privadas no se ven antes de redirigir sin sesión | [#28](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/28) |
| `contexto-agente` | Fichero de contexto para continuar o recrear el proyecto | [#29](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/29) |
| `agentes-de-trabajo` | Agentes de trabajo: desarrollador, probador e integrador, y contexto actualizado | [#30](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/30) |
| `entidad-animal` | Entidad Animal: tabla de la entidad, letra de control del DNI y `@typedef` | [#31](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/31) |
| `agentes-paralelo` | Agentes en paralelo, bajo demanda, agentes extra y control de calidad | [#32](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/32) |
| `puerto-fijo` | La web siempre en el puerto 3901, para no perder las cuentas guardadas | [#33](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/33) |
| `validadores-ficha` | Validadores de nombre, microchip y teléfono de la ficha | [#34](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/34) |
| `validador-dni` | Validador del DNI con su letra de control | [#35](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/35) |
| `modulo-animales` | Módulo de animales: alta, lectura, edición y borrado por usuario | [#36](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/36) |
| `catalogo-fotos` | Catálogo de fotos por especie | [#37](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/37) |
| `paginar` | Función pura paginar | [#38](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/38) |
| `busqueda` | Búsqueda sin tildes ni mayúsculas, y debounce | [#39](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/39) |
| `modelos-agentes` | Modelos y esfuerzo de los agentes según la tarea | [#40](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/40) |
| `lectura-por-capas` | Lectura por capas y autoajuste de los agentes | [#41](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/41) |
| `bloques-y-herramientas` | Bloques, tarjetas en paralelo y herramientas fijas | [#42](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/42) |
| `tests-unitarios-ficha` | Tests unitarios de los validadores de la ficha, paginar y animales | [#43](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/43) |
| `controles-paginacion` | Controles de paginación con delegación de eventos | [#44](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/44) |
| `listado-tarjetas` | Listado paginado con una tarjeta por animal desde un `<template>` | [#45](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/45) |
| `repaso-formulario-ficha` | Formulario de la ficha ajustado a la tabla de la entidad | [#46](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/46) |
| `umbral-cobertura` | Umbral de cobertura del 90 % de líneas en las funciones puras | [#47](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/47) |
| `validacion-tiempo-real` | Componente de validación de formularios en tiempo real | [#48](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/48) |
| `galeria-fotos` | Galería de fotos de la ficha según la especie | [#49](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/49) |
| `listado-resumen` | Saludo, resumen y aviso de animales sin vacunas en el listado | [#50](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/50) |
| `listado-borrar` | Borrar un animal del listado con confirmación en un diálogo | [#51](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/51) |
| `e2e-sesion` | Recorrido E2E de la sesión: registro, salida y entrada | [#52](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/52) |
| `listado-perfil` | Perfil lateral de un animal en un diálogo | [#53](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/53) |
| `listado-buscador` | Buscador con debounce, contador y mensaje vacío del listado | [#54](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/54) |
| `listado-filtros` | Filtros por estado con contadores en el listado | [#55](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/55) |
| `listado-pagina-url` | Página del listado en la dirección | [#56](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/56) |
| `ficha-condicionales` | Campos condicionales de la ficha | [#57](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/57) |
| `ficha-vacunas` | Grupo dinámico de vacunas de la ficha | [#58](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/58) |
| `ficha-cartilla` | Cartilla de la ficha que se rellena sola | [#59](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/59) |
| `ficha-guardado` | Fechas, FormData y guardado de la ficha | [#60](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/60) |
| `ficha-edicion` | Edición de un animal e id inexistente en la ficha | [#61](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/61) |
| `tests-integracion-listado` | Test de integración del listado: búsqueda con debounce y paginación | [#62](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/62) |
| `e2e-crud` | Recorrido E2E del CRUD de animales | [#63](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/63) |
| `usuarios-listado` | Listado de usuarios con buscador y paginación reutilizados | [#64](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/64) |
| `usuarios-rol` | Dar y quitar el rol de administrador | [#65](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/65) |
| `ci-paso-2` | Workflow de CI con E2E, artefacto de cobertura e insignia | [#66](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/66) |
| `tests-proteccion-rol` | Test de integración de la protección por rol | [#67](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/67) |
| `validacion-formularios` | Validación en tiempo real en los tres formularios | [#68](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/68) |
| `readme-eventos` | Sección «Eventos» del README con todos los oyentes | [#69](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/69) |
| `tests-integracion-ficha` | Test de integración de la ficha: validación, envío y edición | [#70](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/70) |
| `validacion-grupos` | El error de un grupo de opciones se quita al elegir | [#71](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/71) |
| `cierre-sprint-2` | Cierre del sprint 2: blog, reflexión y *tag* `v0.2` | [#72](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/72) |
| `vercel-produccion` | Web publicada en Vercel y su configuración en el README | [#73](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/73) |
| `prueba-humo` | Prueba de humo E2E de la página de inicio | [#74](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/74) |
| `deployment-checks` | Deployment Checks de Vercel explicados en el README | [#75](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/75) |
| `vistas-previas` | Vistas previas de cada pull request explicadas en el README | [#76](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/76) |
| `animaciones-finales` | Transiciones de vista al filtrar, buscar, paginar y cambiar un rol | [#77](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/77) |
| `jsdoc-modulos` | JSDoc completo en todos los módulos | [#78](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/78) |
| `workflow-release` | Workflow release.yml: comprobar, humo y Release con el zip | [#79](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/79) |
| `release-v09` | Prueba de la Release con el tag v0.9 | [#80](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/80) |
| `e2e-desplegado` | Workflow despliegue.yml: E2E contra cada despliegue de Vercel | [#81](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/81) |
| `evidencia-pr` | Evidencia: pull request con vista previa y E2E desplegado | [#82](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/82) |
| `camino-de-un-cambio` | El camino de un cambio, desde la rama hasta la web publicada | [#83](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/83) |
| `e2e-desplegado-produccion` | E2E desplegado antes de publicar en producción (vercel.deployment.ready) | [#84](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/84) |
| `revision-visual` | Revisión visual final frente a la demo y auditoría de accesibilidad | [#85](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/85) |
| `version-retenida` | Rompe a propósito una prueba E2E para ver la versión retenida (fusionada en rojo) | [#86](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/86) |
| `deshace-version-retenida` | Deshace la rotura y todo vuelve a verde | [#87](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/87) |
| `evidencia-retenida` | Evidencia: versión retenida por Vercel | [#88](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/88) |
| `readme-completo` | Todas las secciones del README completas, con la sesión del depurador | [#89](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/89) |
| `cierre-sprint-3` | Cierre del sprint 3: blog, reflexión, Release y *tag* `v1.0` | [#90](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/90) |
| `repaso-rubrica` | Repaso final con la rúbrica: E2E solo por rol y etiqueta, `replace` en el registro y documento del contenedor | [#91](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/91) |
| `readme-ayudas-tests` | Corrige en el README dónde están las ayudas de los tests de integración | [#92](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/92) |
| `fechas-sin-ingreso` | Las fechas de esterilización y de vacunas pueden ser anteriores al ingreso | [#93](https://github.com/fpftoro-docencia/dwec-2dawt-2627-proyectodomeval-javi7142/pull/93) |

**Integración con *merge*.** Cada rama llega a `main` con una *pull request* fusionada con *merge*, no con *rebase*:

- El *merge* no reescribe nada: los commits conservan su identificador y la historia refleja lo que pasó de verdad, con la rama y el momento en que se fusionó.
- Con *rebase* los commits se vuelven a crear con otros identificadores. Es más limpio de leer, pero obliga a forzar el `push` si la rama ya estaba subida, y eso es arriesgado cuando el repositorio es el que se corrige.
- El enunciado pide no borrar las ramas: con *merge* se ven en el grafo como líneas que salen de `main` y vuelven a él.
- Los *tags* `v0.1`, `v0.2` y `v1.0` apuntan a commits de `main` que no cambian de identificador.

**`.gitignore`.** Deja fuera `node_modules/` (se reinstala con `npm ci`), lo que generan las herramientas (`dist/`, `docs/`, `coverage/`, `playwright-report/`, `test-results/`), los ficheros del sistema y del editor, los `.env` (por si algún día hubiera un secreto, en un repositorio público) y los registros. **No** deja fuera `package-lock.json`: sin él, `npm ci` falla en el *workflow*.

**Versión de entrega:** `v1.0`
