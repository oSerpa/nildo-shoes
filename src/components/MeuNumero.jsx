// O cliente diz que número calça uma vez e a loja passa a mostrar só o que serve
export default function MeuNumero({ numeros, valor, onEscolher }) {
  // o número lembrado continua na régua mesmo se não tiver nada dele agora
  const opcoes = [...new Set(valor ? [...numeros, valor] : numeros)].sort((a, b) => a - b)
  return (
    <section className="regua" aria-labelledby="regua-t">
      <div className="wrap">
        <div className="regua-txt">
          <h2 id="regua-t">{valor ? `Você calça ${valor}` : 'Que número você calça?'}</h2>
          {valor
            ? <button className="lnk" type="button" onClick={() => onEscolher(null)}>Ver todos os números</button>
            : <p>A loja mostra só o que serve em você.</p>}
        </div>
        <div className="regua-nums" role="group" aria-labelledby="regua-t">
          {opcoes.map((n) => (
            <button key={n} type="button" aria-pressed={valor === n} onClick={() => onEscolher(valor === n ? null : n)}>{n}</button>
          ))}
        </div>
      </div>
    </section>
  )
}
