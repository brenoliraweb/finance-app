import { Link } from 'react-router';
import { CONTAS, rotaDaConta } from '../data/cartoes.js';
import { formatarMoeda } from '../utils/formatar.js';
import { resumoDaConta } from '../utils/calculos.js';
import { capitalizar, dataDeVencimento, nomeDoMes } from '../utils/datas.js';

const ROTULOS_SITUACAO = {
    paga: 'Paga',
    vencida: 'Vencida',
    aberta: 'Em aberto',
};

const Inicio = ({ gastos }) => {
  return (
    <main className='container'>
        <header className='inicio-topo'>
            <h1>Finance</h1>
            <p>Suas faturas e dívidas em aberto</p>
        </header>

        <div className='grade-cartoes'>
            {CONTAS.map((conta) => {
                // Mostra a fatura vencida (se houver) ou a fatura em aberto agora.
                const r = resumoDaConta(gastos, conta);
                const avulso = Boolean(conta.avulso);
                const rotuloSituacao =
                    avulso && r.situacao === 'vencida' ? 'Atrasada' : ROTULOS_SITUACAO[r.situacao];

                let rodape;
                if (avulso) {
                    rodape = r.situacao === 'vencida'
                        ? `Parcelas atrasadas, ${r.quantidadeAPagar} a pagar`
                        : 'Compras parceladas por fora';
                } else if (r.situacao === 'vencida') {
                    rodape = `Venceu em ${dataDeVencimento(conta, r.mes)}`;
                } else {
                    rodape = `Vence em ${dataDeVencimento(conta, r.mes)}`;
                }
                // Ex: depois do dia 10 o Nubank já mostra a fatura seguinte;
                // o aviso deixa claro que a anterior foi paga.
                const avisoAnterior = r.anteriorPaga
                    ? `${capitalizar(nomeDoMes(r.mesAnterior).split(' de ')[0])} paga ✓`
                    : null;
                if (r.outrasVencidas > 0) {
                    rodape += ` (+${r.outrasVencidas} ${r.outrasVencidas === 1 ? 'mês' : 'meses'} sem pagar)`;
                }

                return (
                    <Link
                        key={conta.id}
                        to={`${rotaDaConta(conta)}?mes=${r.mes}`}
                        className={avulso ? 'cartao avulso' : 'cartao'}
                        data-cartao={conta.id}
                        data-situacao={r.situacao}
                    >
                        <span className='cartao-cabecalho'>
                            <span className='cartao-nome'>{conta.nome}</span>
                            {rotuloSituacao && (
                                <span className={`cartao-situacao ${r.situacao}`}>{rotuloSituacao}</span>
                            )}
                        </span>
                        <small>{avulso ? 'Parcelas de' : 'Fatura de'} {nomeDoMes(r.mes)}</small>

                        {r.situacao === 'paga' ? (
                            <>
                                <strong className='cartao-total'>{avulso ? 'Tudo pago' : 'Fatura paga'}</strong>
                                <div className='cartao-divisao'>
                                    <span>Total pago: {formatarMoeda(r.total)}</span>
                                </div>
                            </>
                        ) : (
                            <>
                                <strong className='cartao-total'>
                                    {formatarMoeda(r.aPagar.total)}
                                    {r.aPagar.total < r.total && (
                                        <small className='cartao-total-de'> de {formatarMoeda(r.total)}</small>
                                    )}
                                </strong>
                                <div className='cartao-divisao'>
                                    <span>Meu: {formatarMoeda(r.aPagar.meu)}</span>
                                    <span>Terceiros: {formatarMoeda(r.aPagar.terceiros)}</span>
                                </div>
                            </>
                        )}

                        <small>
                            {rodape}
                            {avisoAnterior && <span className='cartao-anterior-paga'> · {avisoAnterior}</span>}
                        </small>
                    </Link>
                );
            })}
        </div>
    </main>
  )
};

export default Inicio;
