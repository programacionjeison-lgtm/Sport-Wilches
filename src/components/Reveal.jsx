import { useEffect, useRef, useState } from 'react'

// Reveal: hace aparecer su contenido con un fade-in tenue cuando entra
// en el viewport (efecto de aparición al hacer scroll).
// - Usa IntersectionObserver (sin listeners de scroll, va fluido)
// - Se activa UNA sola vez y luego se desconecta (no parpadea al subir)
// - `delay` (ms) permite escalonar tarjetas de una misma fila
// - Respeta "prefers-reduced-motion": si el usuario pidió menos
//   movimiento en su sistema, el contenido aparece sin animación.
export default function Reveal({
  children,
  delay = 0,
  className = '',
  style,
  as: Tag = 'div',
  ...rest
}) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return undefined
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      // Empieza a aparecer cuando un 12% del elemento es visible y un
      // poquito antes de entrar del todo (margen negativo inferior)
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      ref={ref}
      className={`reveal ${visible ? 'reveal-visible' : ''} ${className}`.trim()}
      style={delay ? { ...style, transitionDelay: `${delay}ms` } : style}
      {...rest}
    >
      {children}
    </Tag>
  )
}
