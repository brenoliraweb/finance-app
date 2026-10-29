import { Link } from 'react-router';
import { CARTOES } from '../data/cartoes.js';
import { formatarMoeda } from '../utils/formatar.js';
import { calcularResumo, filtrarPorCartao, itensDoMes } from '../utils/calculos.js';
import { dataDeVencimento, mesFaturaAtual, nomeDoMes } from '../utils/datas.js';

const Inicio = ({ gastos }) => {
  return (
    <main className='container'>
        <header className='inicio-topo'>
            <h1>Finance</h1>
            <p>Suas faturas em aberto</p>
        </header>

        <div className='grade-cartoes'>
            {CARTOES.map((cartao) => {
                // cada cartão mostra a fatura em aberto agora
                const mes = mesFaturaAtual(cartao);
                const itens = itensDoMes(filtrarPorCartao(gastos, cartao.id), mes);
                const resumo = calcularResumo(itens);
                const aPagar = itens.filter((item) => !item.pago).length;

                let situacao = '';
                if (itens.length > 0) {
                    situacao = aPagar === 0 ? ', paga' : `, ${aPagar} a pagar`;
                }

                return (
                    <Link
                        key={cartao.id}
                        to={`/cartao/${cartao.id}`}
                        className='cartao'
                        data-cartao={cartao.id}
                    >
                        <span className='cartao-nome'>{cartao.nome}</span>
                        <small>Fatura de {nomeDoMes(mes)}</small>
                        <strong className='cartao-total'>{formatarMoeda(resumo.total)}</strong>
                        <div className='cartao-divisao'>
                            <span>Meu: {formatarMoeda(resumo.meu)}</span>
                            <span>Terceiros: {formatarMoeda(resumo.terceiros)}</span>
                        </div>
                        <small>Vence em {dataDeVencimento(cartao, mes)}{situacao}</small>
                    </Link>
                );
            })}
        </div>
    </main>
  )
};

export default Inicio;
