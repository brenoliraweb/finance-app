import { useState } from "react";
import { useSearchParams } from "react-router";
import FormularioEntrada from "../components/FormularioEntrada.jsx";
import Modal from "../components/Modal.jsx";
import SeletorMes from "../components/SeletorMes.jsx";
import {
    IconeAbrir,
    IconeCheck,
    IconeDireita,
    IconeEditar,
    IconeEsquerda,
    IconeLixeira,
    IconeMais,
} from "../components/Icones.jsx";
import { FORA_DO_CARTAO } from "../data/cartoes.js";
import { somarValores } from "../utils/calculos.js";
import { capitalizar, mesFaturaAtual, mesValido, nomeDoMes, somarMeses } from "../utils/datas.js";
import { entradasDoMes, mesAnterior, minhasSaidasDoMes } from "../utils/entradas.js";
import { formatarMoeda } from "../utils/formatar.js";

// Tela de entradas: quanto vai entrar no mês e quanto sobra depois da minha
// parte das contas (cartões + fora do cartão).
function Entradas({ entradas, gastos, onSalvar, onExcluir, onMarcarRecebido }) {
    const [searchParams, setSearchParams] = useSearchParams();
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [entradaEditando, setEntradaEditando] = useState(null);
    // entrada esperando confirmação de exclusão (null = modal fechado)
    const [entradaParaExcluir, setEntradaParaExcluir] = useState(null);

    // Entradas seguem o mês do calendário (igual às dívidas fora do cartão).
    const mesAtual = mesFaturaAtual(FORA_DO_CARTAO);
    const mesDaUrl = searchParams.get("mes");
    const mes = mesValido(mesDaUrl) ? mesDaUrl : mesAtual;

    function irParaMes(novoMes) {
        setSearchParams({ mes: novoMes });
    }

    const itens = entradasDoMes(entradas, mes);
    const totalEntradas = somarValores(itens);
    const totalRecebido = somarValores(itens.filter((e) => e.recebido));
    const saidas = minhasSaidasDoMes(gastos, mes);
    const sobra = somarValores([{ valor: totalEntradas }, { valor: -saidas.total }]);

    function abrirNova() {
        setEntradaEditando(null);
        setMostrarFormulario(true);
    }

    function abrirEdicao(item) {
        setEntradaEditando(entradas.find((e) => e.id === item.id));
        setMostrarFormulario(true);
    }

    function fecharFormulario() {
        setEntradaEditando(null);
        setMostrarFormulario(false);
    }

    function salvar(entrada) {
        onSalvar(entrada);
        fecharFormulario();
    }

    function excluirTudo() {
        if (entradaEditando?.id === entradaParaExcluir.id) fecharFormulario();
        onExcluir(entradaParaExcluir.id);
        setEntradaParaExcluir(null);
    }

    // Recorrente: encerra no mês anterior, mantendo o histórico dos meses passados.
    function pararAPartirDesteMes() {
        const original = entradas.find((e) => e.id === entradaParaExcluir.id);
        if (mes <= original.mesInicial) {
            excluirTudo();
            return;
        }
        const mesFinal = mesAnterior(mes);
        onSalvar({
            ...original,
            mesFinal,
            mesesRecebidos: original.mesesRecebidos.filter((m) => m <= mesFinal),
        });
        setEntradaParaExcluir(null);
    }

    return (
        <main className="container">
            <header className="fatura-topo" data-cartao="entradas">
                <div className="fatura-topo-linha">
                    <span className="fatura-topo-titulo-pequeno">Entradas</span>
                </div>

                <nav className="navegacao-mes" aria-label="Escolher mês">
                    <button
                        type="button"
                        className="botao-mes"
                        onClick={() => irParaMes(somarMeses(mes, -1))}
                        aria-label="Mês anterior"
                    >
                        <IconeEsquerda />
                    </button>
                    <SeletorMes
                        valor={mes}
                        onChange={irParaMes}
                        titulo="Escolher mês"
                        mesDestaque={mesAtual}
                        textoAtalho="Ir para o mês atual"
                        className="navegacao-mes-botao"
                    >
                        <span>{capitalizar(nomeDoMes(mes))}</span>
                        <IconeAbrir />
                    </SeletorMes>
                    <button
                        type="button"
                        className="botao-mes"
                        onClick={() => irParaMes(somarMeses(mes, 1))}
                        aria-label="Próximo mês"
                    >
                        <IconeDireita />
                    </button>
                </nav>

                <p className="fatura-topo-vencimento">Vai entrar no mês</p>
                <p className="fatura-topo-total">{formatarMoeda(totalEntradas)}</p>

                <dl className="fatura-topo-divisao">
                    <div>
                        <dt>Recebido</dt>
                        <dd>{formatarMoeda(totalRecebido)}</dd>
                    </div>
                    <div>
                        <dt>Falta receber</dt>
                        <dd>{formatarMoeda(somarValores([{ valor: totalEntradas }, { valor: -totalRecebido }]))}</dd>
                    </div>
                </dl>
            </header>

            <section className="balanco">
                <h2>Balanço do mês</h2>
                <dl className="balanco-linhas">
                    <div>
                        <dt>Entradas</dt>
                        <dd className="positivo">{formatarMoeda(totalEntradas)}</dd>
                    </div>
                    {saidas.porConta.map(({ conta, valor, aPagar }) => {
                        // Pago continua descontando da sobra: o dinheiro já saiu.
                        let situacao = null;
                        if (valor > 0 && aPagar === 0) situacao = <span className="balanco-status pago">Pago ✓</span>;
                        else if (aPagar > 0 && aPagar < valor) {
                            situacao = <span className="balanco-status">falta {formatarMoeda(aPagar)}</span>;
                        } else if (aPagar > 0) situacao = <span className="balanco-status">a pagar</span>;

                        return (
                            <div key={conta.id} className="balanco-detalhe">
                                <dt>
                                    {conta.nome}
                                    {situacao}
                                </dt>
                                <dd>− {formatarMoeda(valor)}</dd>
                            </div>
                        );
                    })}
                    <div className="balanco-falta">
                        <dt>Ainda falta pagar</dt>
                        <dd>{saidas.aPagar > 0 ? formatarMoeda(saidas.aPagar) : "Nada ✓"}</dd>
                    </div>
                    <div className={sobra < 0 ? "balanco-sobra negativo" : "balanco-sobra"}>
                        <dt>{sobra < 0 ? "Vai faltar" : "Sobra"}</dt>
                        <dd>{formatarMoeda(Math.abs(sobra))}</dd>
                    </div>
                </dl>
                <p className="balanco-nota">
                    Nas contas entra só a sua parte. O que já foi pago continua descontando da sobra, porque o dinheiro já saiu.
                    Cartões contam no mês em que a fatura vence. Parcelas de outras pessoas não entram.
                </p>
            </section>

            {mostrarFormulario ? (
                <FormularioEntrada
                    key={entradaEditando ? entradaEditando.id : "nova"}
                    entradaInicial={entradaEditando}
                    mesPadrao={mes}
                    onSalvar={salvar}
                    onCancelar={fecharFormulario}
                />
            ) : (
                <button className="botao largo botao-novo" onClick={abrirNova}>
                    <IconeMais /> Nova entrada
                </button>
            )}

            {itens.length === 0 ? (
                <p className="vazio">Nenhuma entrada neste mês.</p>
            ) : (
                <>
                    <div className="lista-cabecalho">
                        <h2>
                            Entradas do mês <span className="contador">{itens.length}</span>
                        </h2>
                    </div>
                    <ul className="lista-gastos">
                        {itens.map((item) => (
                            <li key={item.id} className={item.recebido ? "item-gasto pago" : "item-gasto"}>
                                <button
                                    type="button"
                                    className="item-check"
                                    aria-pressed={item.recebido}
                                    aria-label={
                                        item.recebido
                                            ? `Desfazer recebimento de ${item.descricao}`
                                            : `Marcar ${item.descricao} como recebido`
                                    }
                                    title={item.recebido ? "Desfazer recebimento" : "Marcar como recebido"}
                                    onClick={() => onMarcarRecebido(item.id, mes, !item.recebido)}
                                >
                                    <IconeCheck />
                                </button>
                                <strong className="item-titulo">{item.descricao}</strong>
                                <span className="item-valor">{formatarMoeda(item.valor)}</span>
                                <small className="item-meta">
                                    <span className="item-quem eu">{item.recorrente ? "Todo mês" : "Só este mês"}</span>
                                    {item.recebido ? "Recebido" : "A receber"}
                                </small>
                                <div className="item-acoes">
                                    <button
                                        type="button"
                                        className="botao-icone"
                                        aria-label={`Editar ${item.descricao}`}
                                        title="Editar"
                                        onClick={() => abrirEdicao(item)}
                                    >
                                        <IconeEditar />
                                    </button>
                                    <button
                                        type="button"
                                        className="botao-icone perigo"
                                        aria-label={`Excluir ${item.descricao}`}
                                        title="Excluir"
                                        onClick={() => setEntradaParaExcluir(item)}
                                    >
                                        <IconeLixeira />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </>
            )}

            <Modal
                aberto={entradaParaExcluir !== null}
                titulo="Excluir entrada"
                onFechar={() => setEntradaParaExcluir(null)}
            >
                {entradaParaExcluir?.recorrente ? (
                    <>
                        <p className="modal-mensagem">
                            "{entradaParaExcluir.descricao}" se repete todo mês. Você pode parar a partir de{" "}
                            {nomeDoMes(mes)} (os meses anteriores continuam salvos) ou excluir de todos os meses.
                        </p>
                        <div className="modal-acoes modal-acoes-coluna">
                            <button type="button" className="botao" onClick={pararAPartirDesteMes}>
                                Parar a partir deste mês
                            </button>
                            <button type="button" className="botao perigo" onClick={excluirTudo}>
                                Excluir de todos os meses
                            </button>
                            <button type="button" className="botao secundario" onClick={() => setEntradaParaExcluir(null)}>
                                Cancelar
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <p className="modal-mensagem">
                            Tem certeza que quer excluir "{entradaParaExcluir?.descricao}"? Isso não pode ser desfeito.
                        </p>
                        <div className="modal-acoes">
                            <button type="button" className="botao secundario" onClick={() => setEntradaParaExcluir(null)}>
                                Cancelar
                            </button>
                            <button type="button" className="botao perigo" onClick={excluirTudo}>
                                Excluir
                            </button>
                        </div>
                    </>
                )}
            </Modal>
        </main>
    );
}

export default Entradas;
