import { useState } from 'react'
import Carrossel from './Carrossel'
import Etiqueta from './Etiqueta'
import ZapIcone from './ZapIcone'
import { useModal } from '../lib/useModal'
import { desconto, linkWhatsApp, parcela, precoFinal } from '../lib/format'

export default function ProdutoDetalhe({ p, meuNumero, estaNaLista, onAdicionar, onVerLista, onFechar }) {
  const [num, setNum] = useState(p.tamanhos.includes(meuNumero) ? meuNumero : null)
  const fechar = useModal(onFechar)
  const esgotado = !p.tamanhos.length
  const naLista = num != null && estaNaLista(p.id, num)

  return (
    <div className="backdrop" onClick={(e) => e.target === e.currentTarget && onFechar()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={p.nome}>
        <Carrossel fotos={p.fotosUrl} alt={p.nome}>
          {p.preco_promocional != null && <span className="off">-{desconto(p)}%</span>}
        </Carrossel>
        <div className="detail">
          <div className="head">
            <div>
              <div className="marca">{p.marca} · {p.categoria}</div>
              <h2>{p.nome}</h2>
            </div>
            <button ref={fechar} className="close" type="button" aria-label="Fechar" onClick={onFechar}>&#10005;</button>
          </div>
          <div className="pr">
            <div className="preco" style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Etiqueta p={p} /></div>
            {parcela(precoFinal(p)) && <small>{parcela(precoFinal(p))}</small>}
          </div>
          {p.descricao && <p className="desc">{p.descricao}</p>}
          {!esgotado && (
            <div>
              <div className="lbl">Escolha a numeração</div>
              <div className="sizes">
                {p.tamanhos.map((t) => (
                  <button key={t} className="size" type="button" aria-pressed={num === t} onClick={() => setNum(t)}>{t}</button>
                ))}
              </div>
            </div>
          )}
          <div className="det-acoes">
            <a className="zap" target="_blank" rel="noopener noreferrer"
               href={num || esgotado ? linkWhatsApp(p, num ?? undefined) : undefined} aria-disabled={!num && !esgotado}>
              <ZapIcone />{esgotado ? 'Perguntar no WhatsApp' : 'Pedir pelo WhatsApp'}
            </a>
            {!esgotado && (
              <button type="button" className="por-lista" disabled={!num} onClick={() => (naLista ? onVerLista() : onAdicionar(p, num))}>
                {naLista ? 'Ver minha lista' : 'Pôr na lista e continuar olhando'}
              </button>
            )}
          </div>
          <div className="note">
            {esgotado ? 'Sem numeração disponível agora. Pergunte se vai chegar mais.'
              : num ? `Abre o WhatsApp com o pedido do número ${num} já escrito.` : 'Escolha a numeração pra liberar o pedido.'}
          </div>
        </div>
      </div>
    </div>
  )
}
