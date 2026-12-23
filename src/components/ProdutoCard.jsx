import Carrossel from './Carrossel'
import Etiqueta from './Etiqueta'
import ZapIcone from './ZapIcone'
import { brl, desconto, faixaNumeracao, linkWhatsApp, precoFinal } from '../lib/format'

export default function ProdutoCard({ p, meuNumero, naLista, onAbrir, onAdicionar, onVerLista }) {
  const parar = (e) => e.stopPropagation()
  const serve = p.tamanhos.includes(meuNumero)
  // sem número escolhido, abre o anúncio pra pessoa escolher
  const lista = (e) => {
    e.stopPropagation()
    if (naLista) onVerLista()
    else if (serve) onAdicionar(p, meuNumero)
    else onAbrir(p)
  }
  return (
    <article
      className="card"
      tabIndex={0}
      aria-label={`${p.nome}, ${brl(precoFinal(p))}. Abrir detalhes`}
      onClick={() => onAbrir(p)}
      onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onAbrir(p) } }}
    >
      <Carrossel fotos={p.fotosUrl} alt={p.nome}>
        {p.preco_promocional != null && <span className="off">-{desconto(p)}%</span>}
      </Carrossel>
      <div className="card-body">
        <h3 className="nome">{p.nome}</h3>
        <div className="sub">{p.marca}<span>{faixaNumeracao(p.tamanhos)}</span></div>
        <div className="preco"><Etiqueta p={p} /></div>
        <div className="card-acoes" onKeyDown={parar}>
          {p.tamanhos.length > 0 && (
            <button type="button" className={`card-lista${naLista ? ' on' : ''}`} onClick={lista}
              aria-label={naLista ? `${p.nome} está na lista. Ver lista` : `Pôr ${p.nome} na lista${serve ? `, número ${meuNumero}` : ''}`}>
              {naLista ? 'Na lista' : serve ? `Quero o ${meuNumero}` : 'Pôr na lista'}
            </button>
          )}
          <a className="card-zap" href={linkWhatsApp(p, serve ? meuNumero : undefined)} target="_blank" rel="noopener noreferrer"
             onClick={parar} aria-label={`Enviar mensagem sobre ${p.nome} no WhatsApp`} title="Enviar mensagem">
            <ZapIcone />
          </a>
        </div>
      </div>
    </article>
  )
}
