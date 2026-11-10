import { useEffect, useState } from 'react'

// Carrusel del hero con FOTOS REALES de personas entrenando,
// una por cada disciplina del catálogo. Fotos de Pexels (licencia
// libre, uso comercial permitido) descargadas a /public/images/atletas
// para que siempre carguen y no dependan de un servidor externo.
const ATLETAS = [
  {
    nombre: 'Fútbol',
    articulo: 'Balón profesional',
    emoji: '⚽',
    foto: '/images/atletas/futbol.jpg',
  },
  {
    nombre: 'Boxeo',
    articulo: 'Guantes 12oz',
    emoji: '🥊',
    foto: '/images/atletas/boxeo.jpg',
  },
  {
    nombre: 'Tenis',
    articulo: 'Raqueta grafito',
    emoji: '🎾',
    foto: '/images/atletas/tenis.jpg',
  },
  {
    nombre: 'Ciclismo',
    articulo: 'Bicicleta MTB rin 29',
    emoji: '🚴',
    foto: '/images/atletas/ciclismo.jpg',
  },
  {
    nombre: 'Baloncesto',
    articulo: 'Balón talla 7',
    emoji: '🏀',
    foto: '/images/atletas/baloncesto.jpg',
  },
  {
    nombre: 'Gimnasio',
    articulo: 'Pesas 20kg',
    emoji: '🏋️',
    foto: '/images/atletas/gimnasio.jpg',
  },
  {
    nombre: 'Running',
    articulo: 'Tenis para running',
    emoji: '🏃',
    foto: '/images/atletas/running.jpg',
  },
  {
    nombre: 'Yoga',
    articulo: 'Colchoneta antideslizante',
    emoji: '🧘',
    foto: '/images/atletas/yoga.jpg',
  },
]

const INTERVALO = 4500 // milisegundos por atleta (ritmo pausado y elegante)

export default function SportAthletes() {
  const [indice, setIndice] = useState(0)
  const [fallas, setFallas] = useState({})

  // Carrusel infinito: cada INTERVALO ms pasa al siguiente atleta.
  // Al desmontarse el componente el intervalo se limpia (sin fugas).
  useEffect(() => {
    const id = setInterval(
      () => setIndice((i) => (i + 1) % ATLETAS.length),
      INTERVALO
    )
    return () => clearInterval(id)
  }, [])

  const atleta = ATLETAS[indice]

  // Resiliencia: si una imagen no carga, se muestra un placeholder
  // con el deporte (emoji) en lugar de una foto rota.
  function marcarFalla(foto) {
    setFallas((prev) => ({ ...prev, [foto]: true }))
  }

  return (
    <div className="flex flex-col items-end select-none">
      {/* Marco de la escena: las 8 fotos quedan apiladas y la activa
          sube a opacidad 1 → crossfade natural entre deportes */}
      <div className="sport-stage relative h-80 w-72 overflow-hidden rounded-3xl shadow-2xl">
        {ATLETAS.map((a) =>
          fallas[a.foto] ? (
            <div
              key={a.foto}
              className="athlete-fallback absolute inset-0 flex items-center justify-center text-6xl"
            >
              {a.emoji}
            </div>
          ) : (
            <img
              key={a.foto}
              src={a.foto}
              alt=""
              onError={() => marcarFalla(a.foto)}
              className="athlete-photo absolute inset-0 h-full w-full object-cover"
              style={{ opacity: a === atleta ? 1 : 0 }}
            />
          )
        )}

        {/* Velo degradado: tinte ámbar arriba + sombra abajo para que
            la foto se integre al tema y la etiqueta quede legible */}
        <div className="athlete-veil absolute inset-0" aria-hidden="true" />
      </div>

      {/* Etiqueta del deporte en curso, sincronizada con la foto */}
      <div
        key={`label-${indice}`}
        className="sport-athlete athlete-label mt-3 mr-2 px-3.5 py-2 rounded-xl pointer-events-none"
      >
        <p className="text-xs font-black leading-tight">{atleta.nombre}</p>
        <p className="text-[0.68rem] font-semibold" style={{ color: 'var(--accent)' }}>
          {atleta.articulo}
        </p>
      </div>
    </div>
  )
}
