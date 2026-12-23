import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase, normalizar, SELECT_PRODUTO } from '../lib/supabase'
import { brl, precoFinal, linkWhatsAppLoja } from '../lib/format'
import { useGuardado } from '../lib/guardado'
import { LOJA } from '../config'
import Logo from '../components/Logo'
import Promocoes from '../components/Promocoes'
import Filtros, { FiltrosAplicados } from '../components/Filtros'
import ProdutoCard from '../components/ProdutoCard'
import ProdutoDetalhe from '../components/ProdutoDetalhe'
import MeuNumero from '../components/MeuNumero'
import ListaPedido, { totalLista } from '../components/ListaPedido'
import '../styles/vitrine.css'

const semAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const listaValida = (v) => Array.isArray(v) && v.every((i) => typeof i?.id === 'string' && Number.isInteger(i.num))

export default function Vitrine() {
  const [produtos, setProdutos] = useState([])
  const [estado, setEstado] = useState('carregando')
  const [filtro, setFiltro] = useState({ cat: 'Todas', busca: '', marca: '', preco: '' })
  const [meuNumero, setMeuNumero] = useGuardado('nildo:numero', null, Number.isInteger)
  const [pedido, setPedido] = useGuardado('nildo:lista', [], listaValida) // [{ id, num }]
  const [listaAberta, setListaAberta] = useState(false)
  const { id } = useParams()
  const navigate = useNavigate()
  // o produto aberto vem da URL (/p/:id), assim cada anúncio tem um link próprio
  const aberto = useMemo(() => (id ? produtos.find((p) => p.id === id) ?? null : null), [id, produtos])
  const setAberto = useCallback((p) => navigate(p ? `/p/${p.id}` : '/', { replace: !!id }), [navigate, id])

  useEffect(() => {
    supabase.from('produtos').select(SELECT_PRODUTO).eq('ativo', true).order('criado_em', { ascending: false })
      .then(({ data, error }) => {
        if (error) { console.error(error); setEstado('erro'); return }
        setProdutos(data.map(normalizar))
        setEstado('ok')
      })
  }, [])

  useEffect(() => {
    if (estado === 'ok' && id && !aberto) navigate('/', { replace: true }) // link de anúncio pausado ou excluído
    document.title = aberto ? `${aberto.nome} | ${LOJA.nome}` : LOJA.nome
  }, [estado, id, aberto, navigate])

  const numeros = useMemo(() => [...new Set(produtos.flatMap((p) => p.tamanhos))].sort((a, b) => a - b), [produtos])
  const queServem = useMemo(() => (meuNumero ? produtos.filter((p) => p.tamanhos.includes(meuNumero)) : produtos), [produtos, meuNumero])
  const promos = useMemo(() => queServem.filter((p) => p.preco_promocional != null), [queServem])

  const lista = useMemo(() => {
    const [min, max] = filtro.preco ? filtro.preco.split('-').map(Number) : [0, Infinity]
    const busca = semAcento(filtro.busca.trim())
    return queServem.filter((p) =>
      (filtro.cat === 'Todas' || p.categoria === filtro.cat) &&
      (!filtro.marca || p.marca === filtro.marca) &&
      (!busca || semAcento(`${p.nome} ${p.marca} ${p.categoria}`).includes(busca)) &&
      precoFinal(p) >= min && precoFinal(p) < max)
  }, [queServem, filtro])

  // junta a lista guardada com os dados atuais: anúncio que saiu do ar some, número esgotado fica marcado
  const itens = useMemo(() => pedido.flatMap(({ id: pid, num }) => {
    const p = produtos.find((x) => x.id === pid)
    return p ? [{ p, num, tem: p.tamanhos.includes(num) }] : []
  }), [pedido, produtos])
  const estaNaLista = (pid, num) => pedido.some((i) => i.id === pid && (num == null || i.num === num))
  const adicionar = (p, num) => setPedido((l) => (l.some((i) => i.id === p.id && i.num === num) ? l : [...l, { id: p.id, num }]))
  const tirar = (pid, num) => setPedido((l) => l.filter((i) => !(i.id === pid && i.num === num)))
  const trocar = (pid, de, para) => setPedido((l) => l
    .filter((i) => !(i.id === pid && i.num === para))
    .map((i) => (i.id === pid && i.num === de ? { ...i, num: para } : i)))
  const verLista = () => { if (id) navigate('/'); setListaAberta(true) }
  const fecharLista = useCallback(() => setListaAberta(false), [])

  const fechar = useCallback(() => navigate('/'), [navigate])

  return (
    <>
      <header className="site-header">
        <div className="wrap top">
          <Logo />
          <div className="contact">
            <span>Pedidos pelo WhatsApp</span>
            <a href={linkWhatsAppLoja()} target="_blank" rel="noopener noreferrer"><strong>{LOJA.whatsappExibicao}</strong></a>
          </div>
        </div>
      </header>

      {numeros.length > 0 && <MeuNumero numeros={numeros} valor={meuNumero} onEscolher={setMeuNumero} />}
      <Promocoes produtos={promos} onAbrir={setAberto} pausado={!!aberto || listaAberta} />

      {produtos.length > 0 && <Filtros produtos={produtos} filtro={filtro} setFiltro={setFiltro} total={lista.length} />}

      <main className="wrap">
        <div className="count">
          <h2>{filtro.cat === 'Todas' ? 'Todos os calçados' : filtro.cat}{meuNumero ? ` no ${meuNumero}` : ''}</h2>
          {estado === 'ok' && <span>{lista.length} {lista.length === 1 ? 'modelo' : 'modelos'}</span>}
        </div>
        <FiltrosAplicados filtro={filtro} setFiltro={setFiltro} />

        {estado === 'carregando' && <div className="grid">{[0, 1, 2, 3].map((k) => <div key={k} className="esq" />)}</div>}
        {estado === 'erro' && <div className="estado">Não foi possível carregar os calçados agora. Atualize a página ou chame no WhatsApp.</div>}
        {estado === 'ok' && produtos.length === 0 && <div className="estado">Novidades chegando. Enquanto isso, chame no WhatsApp pra saber o que tem.</div>}
        {estado === 'ok' && produtos.length > 0 && lista.length === 0 && (
          <div className="estado">
            {queServem.length === 0 ? `Nada no ${meuNumero} agora.` : 'Nenhum calçado com essa busca. Tente tirar algum filtro.'}
            {meuNumero && <div><button type="button" className="lnk" onClick={() => setMeuNumero(null)}>Ver todos os números</button></div>}
          </div>
        )}

        <div className="grid">
          {lista.map((p) => (
            <ProdutoCard key={p.id} p={p} meuNumero={meuNumero} naLista={estaNaLista(p.id, p.tamanhos.includes(meuNumero) ? meuNumero : null)}
              onAbrir={setAberto} onAdicionar={adicionar} onVerLista={verLista} />
          ))}
        </div>
      </main>

      <footer className={itens.length ? 'com-barra' : ''}>
        <div className="wrap">
          <Logo />
          <div>Pedidos e dúvidas pelo WhatsApp {LOJA.whatsappExibicao}.</div>
        </div>
      </footer>

      {itens.length > 0 && !aberto && !listaAberta && (
        <button type="button" className="barra-lista" onClick={verLista}>
          <span>{itens.length} {itens.length === 1 ? 'modelo' : 'modelos'} na lista</span>
          <span>{brl(totalLista(itens.filter((i) => i.tem)))}</span>
          <strong>Ver lista</strong>
        </button>
      )}
      {aberto && (
        <ProdutoDetalhe key={aberto.id} p={aberto} meuNumero={meuNumero} estaNaLista={estaNaLista}
          onAdicionar={adicionar} onVerLista={verLista} onFechar={fechar} />
      )}
      {listaAberta && (
        <ListaPedido itens={itens} onTrocar={trocar} onTirar={tirar} onLimpar={() => setPedido([])} onFechar={fecharLista} />
      )}
    </>
  )
}
