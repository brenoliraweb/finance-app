import { useState } from "react";
import { CARTOES } from "../data/cartoes.js";
import { capitalizar, diferencaEmMeses, nomeDoMes } from "../utils/datas.js";
import { formatarMoeda } from "../utils/formatar.js";
import Opcoes from "./Opcoes.jsx";
import SeletorMes from "./SeletorMes.jsx";
import { IconeAbrir, IconeCalendario, IconeMais, IconeMenos } from "./Icones.jsx";

const OPCOES_FORMA = [
    { valor: "avista", rotulo: "À vista" },
    { valor: "parcelado", rotulo: "Parcelado" },
];

const OPCOES_RESPONSAVEL = [
    { valor: "eu", rotulo: "Eu" },
    { valor: "terceiro", rotulo: "Outra pessoa" },
];

const OPCOES_CARTAO = CARTOES.map((c) => ({ valor: c.id, rotulo: c.nome }));

// gastoInicial é opcional: quando vem preenchido, o formulário serve para editar.
// mesPadrao é a fatura que está aberta na tela, usada como sugestão para gastos novos.
// avulso: dívida fora do cartão. Não escolhe cartão e pede com quem é a dívida.
function FormularioGasto({
    cartaoInicial,
    avulso = false,
    credorPadrao = "",
    credoresSugeridos = [],
    gastoInicial,
    mesPadrao,
    nomesSugeridos = [],
    onSalvar,
    onCancelar,
}) {
    const editando = Boolean(gastoInicial);

    // O valor passado ao useState só é usado na primeira renderização.
    // Por isso a Fatura usa uma "key" no formulário: trocar a key recria o
    // componente e os campos começam de novo com os dados do gasto escolhido.
    const [titulo, setTitulo] = useState(gastoInicial?.titulo ?? "");
    const [valor, setValor] = useState(gastoInicial ? String(gastoInicial.valor) : "");
    const [parcelado, setParcelado] = useState(gastoInicial?.parcelado ?? false);
    const [parcelas, setParcelas] = useState(
        gastoInicial?.parcelado ? gastoInicial.parcelas : 2
    );
    const [responsavel, setResponsavel] = useState(gastoInicial?.responsavel ?? "eu");
    const [pessoa, setPessoa] = useState(gastoInicial?.pessoa ?? "");
    const [cartao, setCartao] = useState(gastoInicial?.cartao ?? cartaoInicial);
    const [credor, setCredor] = useState(gastoInicial?.credor ?? credorPadrao);
    const [mesInicial, setMesInicial] = useState(gastoInicial?.mesInicial ?? mesPadrao);
    const [erro, setErro] = useState("");

    // prévia do valor de cada parcela, calculada enquanto a pessoa digita
    const valorNumero = Number(valor);
    const quantidade = Number(parcelas);
    const previaParcela =
        parcelado && valorNumero > 0 && quantidade >= 2 ? valorNumero / quantidade : null;

    let rotuloMes;
    if (avulso) rotuloMes = parcelado ? "Mês da primeira parcela" : "Mês do pagamento";
    else rotuloMes = parcelado ? "Fatura da primeira parcela" : "Fatura";

    function mudarParcelas(diferenca) {
        setParcelas(Math.max(2, (Number(parcelas) || 2) + diferenca));
    }

    function handleSubmit(evento) {
        evento.preventDefault(); // impede o navegador de recarregar a página

        // validações
        if (titulo.trim() === "") {
            setErro(avulso ? "Informe o que foi comprado." : "Informe o título do gasto.");
            return;
        }
        if (avulso && credor.trim() === "") {
            setErro("Informe com quem é a dívida (pessoa ou loja).");
            return;
        }
        if (valorNumero <= 0) {
            setErro("Informe um valor maior que zero.");
            return;
        }
        if (parcelado && quantidade < 2) {
            setErro("Compra parcelada precisa ter pelo menos 2 parcelas.");
            return;
        }
        if (responsavel === "terceiro" && pessoa.trim() === "") {
            setErro("Informe o nome da pessoa que comprou.");
            return;
        }

        const totalParcelas = parcelado ? quantidade : 1;

        // Na edição, mantém só os pagamentos que ainda caem em alguma parcela
        // (se o número de parcelas ou o mês inicial mudou, alguns deixam de existir).
        const mesesPagos = editando
            ? gastoInicial.mesesPagos.filter((m) => {
                  const posicao = diferencaEmMeses(mesInicial, m);
                  return posicao >= 0 && posicao < totalParcelas;
              })
            : [];

        const gasto = {
            // na edição mantemos o mesmo id, para o App saber qual gasto trocar
            id: editando ? gastoInicial.id : crypto.randomUUID(),
            titulo: titulo.trim(),
            valor: valorNumero,
            parcelado: parcelado,
            parcelas: totalParcelas,
            responsavel: responsavel,
            // o nome só faz sentido quando quem comprou foi outra pessoa
            pessoa: responsavel === "terceiro" ? pessoa.trim() : "",
            cartao: avulso ? cartaoInicial : cartao,
            // com quem é a dívida: só faz sentido fora do cartão
            credor: avulso ? credor.trim() : "",
            mesInicial: mesInicial,
            mesesPagos: mesesPagos,
        };

        onSalvar(gasto);
    }

    return (
        <form className="formulario" onSubmit={handleSubmit}>
            <h2>
                {avulso
                    ? editando ? "Editar dívida" : "Nova dívida fora do cartão"
                    : editando ? "Editar gasto" : "Novo gasto"}
            </h2>

            {erro && <p className="erro">{erro}</p>}

            <label className="campo">
                <span className="campo-rotulo">{avulso ? "O que foi comprado" : "Título"}</span>
                <input
                    type="text"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    placeholder={avulso ? "Ex: Roupas da loja" : "Ex: Tênis"}
                />
            </label>

            {avulso && (
                <div className="campo">
                    <label className="campo">
                        <span className="campo-rotulo">Com quem é a dívida</span>
                        <input
                            type="text"
                            value={credor}
                            onChange={(e) => setCredor(e.target.value)}
                            placeholder="Ex: Loja da tia"
                        />
                    </label>
                    {credoresSugeridos.length > 0 && (
                        <Opcoes
                            rotulo="Já usados"
                            variante="chips"
                            opcoes={credoresSugeridos.map((nome) => ({ valor: nome, rotulo: nome }))}
                            valor={credor.trim()}
                            onChange={setCredor}
                        />
                    )}
                </div>
            )}

            <label className="campo">
                <span className="campo-rotulo">Valor total</span>
                <span className="campo-moeda">
                    <span aria-hidden="true">R$</span>
                    <input
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min="0"
                        value={valor}
                        onChange={(e) => setValor(e.target.value)}
                        placeholder="0,00"
                    />
                </span>
            </label>

            <div className="campo">
                <span className="campo-rotulo">Forma de pagamento</span>
                <Opcoes
                    rotulo="Forma de pagamento"
                    opcoes={OPCOES_FORMA}
                    valor={parcelado ? "parcelado" : "avista"}
                    onChange={(v) => setParcelado(v === "parcelado")}
                />
            </div>

            {parcelado && (
                <div className="campo">
                    <span className="campo-rotulo" id="rotulo-parcelas">Parcelas</span>
                    <div className="contador-parcelas">
                        <button
                            type="button"
                            className="botao-icone"
                            onClick={() => mudarParcelas(-1)}
                            aria-label="Menos uma parcela"
                        >
                            <IconeMenos />
                        </button>
                        <input
                            type="number"
                            inputMode="numeric"
                            min="2"
                            value={parcelas}
                            onChange={(e) => setParcelas(e.target.value)}
                            aria-labelledby="rotulo-parcelas"
                        />
                        <button
                            type="button"
                            className="botao-icone"
                            onClick={() => mudarParcelas(1)}
                            aria-label="Mais uma parcela"
                        >
                            <IconeMais />
                        </button>
                        {previaParcela !== null && (
                            <span className="previa-parcela">
                                {quantidade}x de {formatarMoeda(previaParcela)}
                            </span>
                        )}
                    </div>
                </div>
            )}

            <div className="campo">
                <span className="campo-rotulo">Quem comprou?</span>
                <Opcoes
                    rotulo="Quem comprou"
                    opcoes={OPCOES_RESPONSAVEL}
                    valor={responsavel}
                    onChange={setResponsavel}
                />
            </div>

            {responsavel === "terceiro" && (
                <div className="campo">
                    <label className="campo">
                        <span className="campo-rotulo">Nome da pessoa</span>
                        <input
                            type="text"
                            value={pessoa}
                            onChange={(e) => setPessoa(e.target.value)}
                            placeholder="Ex: Maria"
                        />
                    </label>
                    {nomesSugeridos.length > 0 && (
                        <Opcoes
                            rotulo="Nomes já usados"
                            variante="chips"
                            opcoes={nomesSugeridos.map((nome) => ({ valor: nome, rotulo: nome }))}
                            valor={pessoa.trim()}
                            onChange={setPessoa}
                        />
                    )}
                </div>
            )}

            {!avulso && (
                <div className="campo">
                    <span className="campo-rotulo">Cartão</span>
                    <Opcoes rotulo="Cartão" opcoes={OPCOES_CARTAO} valor={cartao} onChange={setCartao} />
                </div>
            )}

            <div className="campo">
                <span className="campo-rotulo">{rotuloMes}</span>
                <SeletorMes
                    valor={mesInicial}
                    onChange={setMesInicial}
                    titulo={rotuloMes}
                    mesDestaque={mesPadrao}
                    textoAtalho={avulso ? "Usar o mês que estou vendo" : "Usar a fatura que estou vendo"}
                    className="campo-seletor"
                >
                    <IconeCalendario />
                    <span>{capitalizar(nomeDoMes(mesInicial))}</span>
                    <IconeAbrir />
                </SeletorMes>
            </div>

            <div className="acoes">
                <button type="button" className="botao secundario" onClick={onCancelar}>
                    Cancelar
                </button>
                <button type="submit" className="botao">
                    Salvar
                </button>
            </div>
        </form>
    );
}

export default FormularioGasto;
