/**
 * Escena de las portadas (`index.html` y `registro.html`): cada cierto tiempo cambia de animal y,
 * con él, el color de todo el fondo. Es solo decoración: el JavaScript mueve la clase `activo` y el
 * atributo `data-mundo`; el fundido lo hace el CSS.
 *
 * Necesita del HTML: la escena `#escena[data-mundo]`, con un `[data-animal]` por animal (cada uno
 * con `data-mundo` y `data-pie`, y el primero con la clase `activo`) y un `[data-pie-texto]` para el
 * pie de foto. Con `prefers-reduced-motion: reduce` no cambia de animal.
 *
 * @module componentes/escena
 */

/** Los segundos que se ve cada animal antes de pasar al siguiente. */
const SEGUNDOS_POR_ANIMAL = 6;

/**
 * Pone en marcha el pase de animales.
 * @param {HTMLElement} escena Contenedor con `[data-animal]` (con `data-mundo` y `data-pie`) y un
 *   `[data-pie-texto]` para el texto.
 * @example
 * iniciarEscena(document.querySelector('#escena'));
 */
export function iniciarEscena(escena) {
  // Quien prefiere menos movimiento ve siempre el primer animal
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const animales = [...escena.querySelectorAll('[data-animal]')];
  const pie = escena.querySelector('[data-pie-texto]');
  let actual = 0;

  setInterval(() => {
    animales[actual].classList.remove('activo');
    actual = (actual + 1) % animales.length;
    const animal = animales[actual];
    animal.classList.add('activo');
    escena.dataset.mundo = animal.dataset.mundo;
    pie.textContent = animal.dataset.pie;
  }, SEGUNDOS_POR_ANIMAL * 1000);
}
