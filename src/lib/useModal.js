import { useEffect, useRef } from 'react'

// Comportamento comum das janelas: Esc fecha, a página atrás não rola e o foco volta pra onde estava.
// Devolve a ref do botão de fechar.
export function useModal(onFechar) {
  const fechar = useRef(null)
  useEffect(() => {
    const anterior = document.activeElement
    fechar.current?.focus()
    const esc = (e) => e.key === 'Escape' && onFechar()
    document.addEventListener('keydown', esc)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', esc)
      document.body.style.overflow = ''
      anterior?.focus?.()
    }
  }, [onFechar])
  return fechar
}
