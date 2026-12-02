/**
 * Rastro de pisadas: el puntero deja huellas que se desvanecen al pasar por la portada. La posición
 * no se calcula: el contenedor es una rejilla de casillas invisibles y la casilla por la que pasa el
 * puntero recibe una clase. Así el JavaScript no escribe ningún estilo.
 *
 * Necesita del HTML: un contenedor vacío `#pisadas` con la clase `pisadas` (y `aria-hidden="true"`,
 * porque es decoración). Las casillas son `span.pisada` y las marcadas llevan `pisada--marcada`, que
 * el CSS anima.
 *
 * @module componentes/pisadas
 */

/** Casillas de la rejilla: de sobra para cubrir una pantalla grande. El CSS recorta las que sobran. */
const CASILLAS = 700;

/**
 * Crea las casillas y deja las pisadas con un solo oyente (delegación).
 * @param {HTMLElement} contenedor Elemento vacío con la clase `pisadas`.
 * @listens pointerover
 * @listens animationend
 * @example
 * iniciarPisadas(document.querySelector('#pisadas'));
 */
export function iniciarPisadas(contenedor) {
  const documento = contenedor.ownerDocument;
  const casillas = documento.createDocumentFragment();
  for (let i = 0; i < CASILLAS; i += 1) {
    const casilla = documento.createElement('span');
    casilla.className = 'pisada';
    casillas.append(casilla);
  }
  contenedor.replaceChildren(casillas);

  contenedor.addEventListener('pointerover', (evento) => {
    const casilla = evento.target.closest('.pisada');
    if (casilla) {
      casilla.classList.add('pisada--marcada');
    }
  });

  // Al terminar la animación la casilla queda libre para otra pisada
  contenedor.addEventListener('animationend', (evento) => {
    evento.target.classList.remove('pisada--marcada');
  });
}
