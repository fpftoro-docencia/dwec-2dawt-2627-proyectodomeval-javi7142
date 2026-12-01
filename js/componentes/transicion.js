/**
 * Transición entre un antes y un después de la página: el listado y la administración la usan al
 * buscar, filtrar, cambiar de página o cambiar un rol, para que las tarjetas se fundan en vez de
 * saltar.
 *
 * Usa `document.startViewTransition`, que hace una «foto» de la página, aplica el cambio y anima de
 * una foto a la otra. Todo el movimiento lo pone el CSS (`::view-transition-*`, y se acorta con
 * `prefers-reduced-motion`); el código solo decide **cuándo** se pinta. Atención: con la
 * transición, el cambio se ejecuta **de forma asíncrona** (en el siguiente fotograma), no al
 * llamar. Por eso lo que depende de la página ya pintada (mover el foco, avisar…) tiene que ir
 * dentro del propio cambio y no justo después de llamar a `conTransicion`.
 *
 * @module componentes/transicion
 */

/**
 * Aplica un cambio de la página con una transición, si el navegador sabe hacerla.
 *
 * El cambio se aplica siempre, ocurra lo que ocurra:
 * - si el navegador no tiene `startViewTransition` (uno antiguo, o los tests con happy-dom), se ejecuta
 *   al momento y de forma síncrona, sin transición;
 * - si empieza otra transición antes de acabar, o la página está oculta, la transición se salta,
 *   pero su cambio se ejecuta igual; solo se rechaza `ready`, y ese error se descarta para que
 *   los clics rápidos no llenen la consola.
 * @param {Document} documento Donde se hace la transición (`document`).
 * @param {function(): void} cambio Lo que cambia la página (pintar, mover el foco, avisar).
 * @example
 * conTransicion(document, () => {
 *   pintar();
 *   document.querySelector('#buscador').focus();
 * });
 */
export function conTransicion(documento, cambio) {
  if (typeof documento.startViewTransition !== 'function') {
    cambio();
    return;
  }
  documento.startViewTransition(cambio).ready.catch(() => {});
}
