import { LOJA } from '../config'

export const brl = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const precoFinal = (p) => p.preco_promocional ?? p.preco
export const desconto = (p) => Math.round((1 - p.preco_promocional / p.preco) * 100)
export const parcela = (v) => (LOJA.parcelas > 1 ? `ou ${LOJA.parcelas}x de ${brl(v / LOJA.parcelas)} sem juros` : '')
export const faixaNumeracao = (t) => (t.length ? `Do ${t[0]} ao ${t[t.length - 1]}` : '')

export const linkProduto = (p) => `${window.location.origin}/p/${p.id}`
const precoTexto = (p) => `${brl(precoFinal(p))}${p.preco_promocional != null ? ' (promoção)' : ''}`

export function linkWhatsApp(p, numero) {
  const preco = precoTexto(p)
  const texto = numero
    ? `Olá, ${LOJA.nome}! Tenho interesse neste modelo: ${p.nome} (${p.marca}), número ${numero}, ${preco}. Ainda tem disponível?`
    : `Olá, ${LOJA.nome}! Tenho interesse neste modelo: ${p.nome} (${p.marca}), ${preco}. Quais numerações vocês têm?`
  return `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(texto)}`
}

// Pedido com vários modelos: itens = [{ p, num }]
export function linkWhatsAppLista(itens) {
  if (itens.length === 1) return linkWhatsApp(itens[0].p, itens[0].num)
  const linhas = itens.map(({ p, num }, i) => `${i + 1}. ${p.nome} (${p.marca}), número ${num}, ${precoTexto(p)}\n${linkProduto(p)}`)
  const total = itens.reduce((s, { p }) => s + precoFinal(p), 0)
  const texto = `Olá, ${LOJA.nome}! Tenho interesse nestes modelos:\n\n${linhas.join('\n\n')}\n\nTotal: ${brl(total)}\nAinda tem disponível?`
  return `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(texto)}`
}

export const linkWhatsAppLoja = () => `https://wa.me/${LOJA.whatsapp}`
