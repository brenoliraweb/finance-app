import { formatarMoeda } from '../utils/formatar.js';
import { nomeDoResponsavel } from '../utils/calculos.js';
import { IconeCheck, IconeEditar, IconeLixeira } from './Icones.jsx';

// "item" é um gasto dentro da fatura de um mês: tem os campos do gasto
// e também parcelaAtual, valorParcela e pago.
const ItemGasto = ({ item, onEditar, onExcluir, onAlternarPago }) => {
  const quem = item.responsavel === 'eu' ? 'Meu' : nomeDoResponsavel(item);
  const detalhe = item.parcelado
    ? `${item.parcelaAtual}/${item.parcelas} de ${formatarMoeda(item.valor)}`
    : 'À vista';

  return (
    <li className={item.pago ? 'item-gasto pago' : 'item-gasto'}>
        {/* A ação sobe para o componente pai através da função recebida por props */}
        <button
            type="button"
            className="item-check"
            aria-pressed={item.pago}
            aria-label={item.pago ? `Desfazer pagamento de ${item.titulo}` : `Marcar ${item.titulo} como pago`}
            title={item.pago ? 'Desfazer pagamento' : 'Marcar como pago'}
            onClick={() => onAlternarPago(item)}
        >
            <IconeCheck />
        </button>

        <strong className="item-titulo">{item.titulo}</strong>
        <span className="item-valor">{formatarMoeda(item.valorParcela)}</span>

        <small className="item-meta">
            <span className={item.responsavel === 'eu' ? 'item-quem eu' : 'item-quem'}>{quem}</span>
            {item.credor && <span className="item-credor">{item.credor}</span>}
            {detalhe}
        </small>

        <div className="item-acoes">
            <button
                type="button"
                className="botao-icone"
                aria-label={`Editar ${item.titulo}`}
                title="Editar"
                onClick={() => onEditar(item)}
            >
                <IconeEditar />
            </button>
            <button
                type="button"
                className="botao-icone perigo"
                aria-label={`Excluir ${item.titulo}`}
                title="Excluir"
                onClick={() => onExcluir(item)}
            >
                <IconeLixeira />
            </button>
        </div>
    </li>
  );
};

export default ItemGasto;
