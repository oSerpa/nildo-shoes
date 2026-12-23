import ZapIcone from './ZapIcone'
import { useModal } from '../lib/useModal'
import { brl, linkWhatsAppLista, precoFinal } from '../lib/format'

export const totalLista = (itens) => itens.reduce((s, { p }) => s + precoFinal(p), 0)

// Lista de pedido: vários modelos numa mensagem só. itens = [{ p, num, tem }]
export default function ListaPedido({ itens, onTrocar, onTirar, onLimpar, onFechar }) {
  const fechar = useModal(onFechar)
  const prontos = itens.filter((i) => i.tem)

  return (
    <div className="backdrop lado" onClick={(e) => e.target === e.currentTarget && onFechar()}>
      <div className="lista-ped" role="dialog" aria-modal="true" aria-label="Minha lista">
        <div className="lp-topo">
          <h2>Minha lista</h2>
          <button ref={fechar} className="close" type="button" aria-label="Fechar" onClick={onFechar}>&#10005;</button>
        </div>
        {itens.length === 0 ? <p className="estado">Sua lista está vazia.</p> : (
          <ul>
            {itens.map(({ p, num, tem }) => (
              <li key={`${p.id}-${num}`} className={tem ? '' : 'sem'}>
                <img src={p.fotosUrl[0]} alt="" />
                <div>
                  <strong>{p.nome}</strong>
                  <span>{brl(precoFinal(p))}</span>
                  <div className="lp-num">
                    <label>Número{' '}
                      <select value={num} onChange={(e) => onTrocar(p.id, num, Number(e.target.value))}>
                        {!tem && <option value={num}>{num} (esgotou)</option>}
                        {p.tamanhos.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </label>
                    <button type="button" className="lnk" aria-label={`Tirar ${p.nome}, número ${num}, da lista`} onClick={() => onTirar(p.id, num)}>Tirar</button>
                  </div>
                  {!tem && <small>Esse número esgotou e não vai no pedido.</small>}
                </div>
              </li>
            ))}
          </ul>
        )}
        {itens.length > 0 && (
          <div className="lp-pe">
            <div className="lp-total"><span>Total</span><strong>{brl(totalLista(prontos))}</strong></div>
            <a className="zap" target="_blank" rel="noopener noreferrer"
               href={prontos.length ? linkWhatsAppLista(prontos) : undefined} aria-disabled={!prontos.length}>
              <ZapIcone />Enviar pedido pelo WhatsApp
            </a>
            <button type="button" className="lnk" onClick={onLimpar}>Esvaziar lista</button>
          </div>
        )}
      </div>
    </div>
  )
}
