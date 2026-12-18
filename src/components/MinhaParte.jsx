import { useState } from 'react';
import { formatarMoeda } from '../utils/formatar.js';
import { calcularFalta } from '../utils/calculos.js';

// Mostra quanto da minha parte falta pagar e quanto ainda preciso juntar.
// minhaParte: quanto da minha parte ainda está sem pagar neste mês.
// avulso: dívidas fora do cartão, onde o período é o mês e não a fatura.
function MinhaParte({ minhaParte, temGastosMeus, guardado, onAlterarGuardado, avulso = false }) {
    const periodo = avulso ? 'deste mês' : 'desta fatura';
    // O campo guarda o texto digitado (ex: "10," ou ""), que nem sempre é um
    // número válido. Para o App só mandamos o número.
    const [texto, setTexto] = useState(guardado > 0 ? String(guardado) : '');

    function alterar(evento) {
        const novoTexto = evento.target.value;
        setTexto(novoTexto);
        const numero = Number(novoTexto);
        onAlterarGuardado(novoTexto === '' || numero < 0 ? 0 : numero);
    }

    const falta = calcularFalta(minhaParte, guardado);
    // porcentagem para a barra de progresso, limitada entre 0 e 100
    let porcentagem = 0;
    if (minhaParte > 0) porcentagem = Math.min((guardado / minhaParte) * 100, 100);
    else if (temGastosMeus) porcentagem = 100; // tudo pago

    let status;
    if (!temGastosMeus) {
        status = <p className="minha-parte-status">Você não tem gastos {avulso ? 'neste mês' : 'nesta fatura'}.</p>;
    } else if (minhaParte === 0) {
        status = <p className="minha-parte-status ok">Sua parte {periodo} já está paga.</p>;
    } else if (falta > 0) {
        status = (
            <p className="minha-parte-status">
                Falta juntar <strong>{formatarMoeda(falta)}</strong>
            </p>
        );
    } else {
        status = <p className="minha-parte-status ok">Você já tem tudo para pagar sua parte.</p>;
    }

    return (
        <section className="minha-parte">
            <div className="minha-parte-topo">
                <h2>Minha parte</h2>
                <span className="minha-parte-valor">
                    {formatarMoeda(minhaParte)} <small>em aberto</small>
                </span>
            </div>

            <label className="campo">
                <span className="campo-rotulo">Quanto já tenho guardado</span>
                <span className="campo-moeda">
                    <span aria-hidden="true">R$</span>
                    <input
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min="0"
                        value={texto}
                        onChange={alterar}
                        placeholder="0,00"
                    />
                </span>
            </label>

            <div className="barra" aria-hidden="true">
                <div className="barra-preenchida" style={{ width: `${porcentagem}%` }} />
            </div>

            {status}
        </section>
    );
}

export default MinhaParte;
