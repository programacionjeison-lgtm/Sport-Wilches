// Logo de marca SPORT-WILCHES: un arquero estilizado (arco + flecha),
// basado en el ícono del prototipado. Vector puro: nítido en cualquier
// tamaño y colorea con el tema actual.
export default function ArcherLogo({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--accent)"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Arco: curva que se lanza a la derecha */}
      <path d="M8 2 C 15 8, 15 16, 8 22" />
      {/* Cuerda: unión recta de las dos puntas */}
      <path d="M8 2 L 8 22" strokeWidth="1.2" />
      {/* Flecha: atraviesa la ventana del arco */}
      <path d="M4 12 L 21 12" />
      {/* Punta de la flecha */}
      <path d="M17.5 8.5 L 21 12 L 17.5 15.5" />
      {/* Plumaje (píldora) de la flecha */}
      <path d="M4 12 L 7 9.5 M4 12 L 7 14.5" strokeWidth="1.4" />
    </svg>
  )
}
