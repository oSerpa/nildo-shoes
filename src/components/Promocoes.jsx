import { useState } from 'react'
import Etiqueta from './Etiqueta'
import { desconto, faixaNumeracao } from '../lib/format'

// Destaque das promoções: um calçado grande por vez, com as outras em miniatura.
// A linha embaixo da miniatura enche em 6 s e passa pra próxima.
export default function Promocoes({ produtos, onAbrir, pausado }) {
  const [atual, setAtual] = useState(0)
  const [hover, setHover] = useState(false)
  if (!produtos.length) return null

  const i = atual % produtos.length
  const p = produtos[i]
  const varios = produtos.length > 1

  return (
    <section className={`destaque${hover || pausado ? ' pausado' : ''}`} aria-label="Em promoção"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)} onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
      <div className="wrap">
        <button key={p.id} type="button" className="dq" onClick={() => onAbrir(p)}>
          <span className="dq-foto"><img src={p.fotosUrl[0]} alt="" /></span>
          <span className="dq-info">
            <span className="dq-off">{desconto(p)}% mais barato</span>
            <span className="dq-nome">{p.nome}</span>
            <span className="dq-sub">{[p.marca, faixaNumeracao(p.tamanhos)].filter(Boolean).join(' · ')}</span>
            <span className="dq-preco"><Etiqueta p={p} /></span>
          </span>
        </button>
        {varios && (
          <div className="dq-minis" role="group" aria-label="Outras promoções">
            {produtos.map((x, k) => (
              <button key={x.id} type="button" aria-label={x.nome} aria-pressed={k === i} onClick={() => setAtual(k)}>
                <img src={x.fotosUrl[0]} alt="" />
                {k === i && <i aria-hidden="true" onAnimationEnd={() => setAtual((i + 1) % produtos.length)} />}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
