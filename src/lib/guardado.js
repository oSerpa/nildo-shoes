import { useEffect, useState } from 'react'

// useState que lembra o valor no navegador do cliente.
// Se o navegador bloquear o armazenamento, funciona igual, só não lembra.
export function useGuardado(chave, inicial, valido) {
  const [valor, setValor] = useState(() => {
    try {
      const v = JSON.parse(localStorage.getItem(chave))
      return v != null && valido(v) ? v : inicial
    } catch { return inicial }
  })
  useEffect(() => {
    try { localStorage.setItem(chave, JSON.stringify(valor)) } catch { /* sem armazenamento */ }
  }, [chave, valor])
  return [valor, setValor]
}
