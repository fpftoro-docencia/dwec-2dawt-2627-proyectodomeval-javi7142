# Blog del proyecto

## 10/11/2026 · Sprint 1 · La web sin estilos, una huella testaruda y los clics de más

### Dificultades y cómo las resolví

**Bootstrap no cargaba y la web parecía de 1998.** Al abrir la web en Chrome todo tenía un marco blanco alrededor, la letra era Times y los formularios eran cajas grises sin estilo. Primero pensé que había roto `css/estilos.css`, pero mi hoja sí cargaba. En la pestaña Red de las DevTools vi el problema: `node_modules/bootstrap/dist/css/bootstrap.min.css` daba un 404. La carpeta `node_modules` existía, pero estaba vacía y su dueño era `root`. La había creado Docker al montar un volumen sobre ella en unas pruebas, y el `npm install` del Dev Container, que corre con el usuario `node`, no podía escribir dentro y fallaba sin que me diera cuenta. Lo arreglé borrando la carpeta vacía y ejecutando `npm ci`. Aprendí dos cosas: cuando algo «se ve raro», lo primero es mirar la pestaña Red y buscar errores en rojo, y no conviene que mi CSS dependa de Bootstrap para lo básico. Por eso `estilos.css` pone ahora sus propios márgenes, letra y `box-sizing`, y la página se sigue viendo bien aunque Bootstrap falle.

**La huella de los campos válidos tapaba el ojo de la contraseña.** Cuando un campo está bien rellenado aparece una pequeña huella a la derecha. En el campo de la contraseña quedaba justo encima del botón del ojo, aunque yo tenía una regla para moverla a la izquierda:

```css
.campo__caja:has(.campo__ojo)::after {
  right: 3.4rem;
}
```

La regla estaba bien escrita, pero no ganaba. La que dibuja la huella era `.campo__caja:has(.form-control:user-valid:not(:placeholder-shown))::after`, y `:has(...)` cuenta con la especificidad del selector más específico que tiene dentro: tres clases y pseudoclases, frente a una sola de la mía. Por mucho que mi regla fuera después en el fichero, la otra pesaba más. En vez de inflar la especificidad, cambié la idea: cada caja guarda en una variable dónde debe ir su huella, y la regla que la dibuja solo lee la variable.

```css
.campo__caja {
  --huella-derecha: 0.9rem;
}

.campo__caja:has(.campo__ojo) {
  --huella-derecha: 3.4rem;
}
```

Así no compiten dos reglas por la misma propiedad: la posición la decide la caja según lo que lleva dentro (ojo, desplegable o calendario). Además, la huella ahora aparece, se queda un momento y se va, en lugar de quedarse fija para siempre.

**Que varios clics rápidos no creen dos usuarios.** El enunciado pide que, si pulsas «Crear mi cuenta» muchas veces seguidas, solo se cree un usuario. Al principio no veía cómo podía colarse un segundo, si el código va en orden. El motivo es que `resumirClave` devuelve una promesa: mientras el navegador calcula el resumen de la contraseña, la página sigue respondiendo y cada clic lanza otro `submit`, que empieza su propio registro antes de que el primero termine. Desactivar el botón ayuda, pero no lo tapa todo (también se puede enviar con Intro), así que en `js/paginas/registro.js` uso una variable que corta cualquier envío mientras hay uno en marcha:

```js
if (enviando) {
  return;
}
// …
enviando = true;
marcarEnvio(formulario, true);
const nuevo = await registrarUsuario(almacenUsuarios, datos, resumir);
```

`marcarEnvio` pone `aria-busy` en el formulario y desactiva el botón, y la variable descarta el resto. El inicio de sesión hace lo mismo.

### Problemas conceptuales

**Que un evento «suba» por el DOM.** Al principio no veía por qué un aviso lanzado desde un formulario podía mostrarse con un único oyente en `document`. La clave es `bubbles: true`: el evento empieza en el elemento que lo lanza y va subiendo por sus padres hasta `document`, y cualquiera por el camino puede escucharlo. En `js/componentes/avisos.js`:

```js
origen.dispatchEvent(new CustomEvent('aviso', { bubbles: true, detail: { mensaje, tipo } }));
```

Da igual que el aviso salga del formulario de registro o del botón de cerrar sesión: sube hasta `document`, y allí `iniciarAvisos` lo muestra en `#avisos`. Si no subiera, tendría que poner un oyente en cada sitio que avisa.

**`location.replace` no es lo mismo que cambiar `location.href`.** Pensaba que las dos llevaban a otra página y ya está. La diferencia está en el historial: `location.assign` (o `href`) añade una entrada nueva, y `location.replace` sustituye la actual. Si una página privada sin sesión redirigiera con `assign`, al pulsar «Atrás» volverías a ella, que te volvería a echar, y así en bucle. Con `replace`, la página protegida desaparece del historial y «Atrás» te lleva a donde estabas antes. Por eso las páginas privadas navegan así (`js/paginas/listado.js`):

```js
const navegar = (pagina) => location.replace(pagina);
```

## 01/12/2026 · Sprint 2 · Una cuenta que desaparece, un Esc peligroso y un test que encontró un fallo

### Dificultades y cómo las resolví

**Mi cuenta «desapareció» de un día para otro.** Un día abrí la web y el usuario que había creado el anterior ya no existía. No había borrado nada y el código de `usuarios.js` no había cambiado. Me fijé en la barra de direcciones: la web estaba en `localhost:3902`, no en el `3901` de siempre. VS Code tenía el `3901` ocupado por una redirección anterior y, sin avisar, había llevado la web a otro puerto. El navegador guarda `localStorage` por origen (protocolo, dominio **y puerto**), así que para él eran dos webs distintas: mi cuenta seguía en la del `3901`. Lo arreglé obligando a VS Code a usar siempre ese puerto (`requireLocalPort`), para que avise si está ocupado en vez de cambiarlo. Me sirvió para entender de verdad qué es un origen y por qué los datos de una web no se mezclan con los de otra.

**Pulsar Esc en el diálogo de borrar borraba el siguiente animal.** Al borrar un animal sale un `<dialog>` con «Cancelar» y «Borrar». El oyente de `close` solo borra si `returnValue` vale `'confirmar'`. Probando, borré un animal y, al abrir el diálogo de otro y cerrarlo con Esc, también se borró. El motivo es que Esc cierra el diálogo sin tocar `returnValue`, que seguía valiendo `'confirmar'` desde el borrado anterior. Ahora lo vacío cada vez que abro el diálogo (`js/paginas/listado.js`):

```js
// Si no, tras una confirmación anterior `returnValue` seguiría valiendo «confirmar» al pulsar Esc
dialogo.returnValue = '';
```

**Una prueba E2E se rompió sin tocarla.** Cuando el listado empezó a guardar la página en la dirección (`listado.html?pagina=2`), la prueba de la sesión seguía esperando que la URL terminara en `listado.html`:

```js
await expect(page).toHaveURL(/listado\.html$/);
```

Con `?pagina=1` detrás, el `$` ya no encajaba y la prueba fallaba. Nadie se dio cuenta durante varias tarjetas porque el *workflow* todavía no ejecutaba los E2E: solo tenía `Calidad` y `Tests`. Lo vi al escribir las pruebas del CRUD, y lo arreglé con una sola expresión para todas las pruebas, en `e2e/ayudas.js`:

```js
export const URL_LISTADO = /listado\.html(\?.*)?$/;
```

La lección es que una prueba que no se ejecuta sola no protege nada. Por eso el trabajo `E2E` de la integración continua corre ahora en cada *pull request*.

**El test de la ficha encontró un fallo de verdad.** En la ficha, si sales del grupo «Sexo» sin elegir, aparece el error en rojo. Al elegir después «Hembra», el error debería quitarse en ese momento, pero seguía ahí. La validación revisa en cada `input` solo los campos ya «tocados», y yo marcaba como tocado únicamente el botón de opción del que se había salido, no su compañero. Al elegir el otro, ese otro no contaba como tocado y no se revisaba. Lo encontró el test de integración de la ficha, no yo probando a mano. El arreglo fue dar por tocadas todas las opciones del grupo a la vez (`js/componentes/validacion-formulario.js`), y le añadí un test que falla sin el arreglo y pasa con él.

### Problemas conceptuales

**`blur` no sube por el DOM.** Quería un solo oyente de `blur` en el formulario para validar cada campo al salir de él. El problema es que, a diferencia de `input` o `click`, el evento `blur` no burbujea, así que no llega al formulario en la fase de subida. Sí pasa por él en la fase de **captura**, que va de `document` hacia el campo. Por eso el oyente se registra con `true` como tercer argumento:

```js
// `blur` no sube por el DOM, así que se oye en la fase de captura
formulario.addEventListener('blur', (evento) => { /* … */ }, true);
```

**Delegación de eventos con `closest`.** Las tarjetas del listado se vuelven a crear cada vez que busco, filtro o cambio de página. Si pusiera un oyente en cada botón «Borrar», tendría que volver a ponerlos todos tras cada pintado. En su lugar hay un único oyente de `click` en la lista, que siempre existe, y `closest` dice si el clic cayó dentro de un botón, aunque fuera sobre su icono:

```js
const boton = evento.target.closest('[data-accion="borrar"]');
```

Lo mismo hice en la página de usuarios con el botón de cambiar el rol.

**Buscar sin tildes.** Quería que «leon» encontrara a «León». `normalize('NFD')` separa cada letra de su tilde (la «ó» pasa a ser una «o» más una marca aparte) y `/\p{M}/gu` borra esas marcas. Lo que no esperaba es que la ñ también se separa en «n» más una virgulilla, así que «nino» encuentra «niño». Lo dejé así a propósito, porque en un buscador es más útil encontrar de más que no encontrar.

**Probar el tiempo sin esperar.** El buscador espera 250 ms desde la última tecla antes de filtrar (*debounce*). Un test que esperara de verdad sería lento y poco fiable. Con `vi.useFakeTimers()` el tiempo lo muevo yo: el test avanza 249 ms y comprueba que todavía no ha filtrado, y luego 1 ms más y comprueba que sí. Si alguien cambia ese tiempo en el código, el test falla.
