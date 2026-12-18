import { useState } from "react";
import { capitalizar, nomeDoMes } from "../utils/datas.js";
import Opcoes from "./Opcoes.jsx";
import SeletorMes from "./SeletorMes.jsx";
import { IconeAbrir, IconeCalendario } from "./Icones.jsx";

const OPCOES_TIPO = [
    { valor: "unica", rotulo: "Só este mês" },
    { valor: "recorrente", rotulo: "Todo mês" },
];

// entradaInicial é opcional: quando vem preenchida, o formulário edita.
function FormularioEntrada({ entradaInicial, mesPadrao, onSalvar, onCancelar }) {
    const editando = Boolean(entradaInicial);

    const [descricao, setDescricao] = useState(entradaInicial?.descricao ?? "");
    const [valor, setValor] = useState(entradaInicial ? String(entradaInicial.valor) : "");
    const [recorrente, setRecorrente] = useState(entradaInicial?.recorrente ?? false);
    const [mesInicial, setMesInicial] = useState(entradaInicial?.mesInicial ?? mesPadrao);
    const [erro, setErro] = useState("");

    function handleSubmit(evento) {
        evento.preventDefault();
        const valorNumero = Number(valor);

        if (descricao.trim() === "") {
            setErro("Informe de onde vem a entrada.");
            return;
        }
        if (!(valorNumero > 0)) {
            setErro("Informe um valor maior que zero.");
            return;
        }

        // Fim da recorrência só vale se continuar depois do início.
        const mesFinal =
            recorrente && entradaInicial?.mesFinal && entradaInicial.mesFinal >= mesInicial
                ? entradaInicial.mesFinal
                : null;

        onSalvar({
            id: editando ? entradaInicial.id : crypto.randomUUID(),
            descricao: descricao.trim(),
            valor: valorNumero,
            recorrente,
            mesInicial,
            mesFinal,
            // recebimentos fora do período deixam de valer
            mesesRecebidos: (entradaInicial?.mesesRecebidos ?? []).filter(
                (m) => m >= mesInicial && (recorrente ? !mesFinal || m <= mesFinal : m === mesInicial)
            ),
        });
    }

    return (
        <form className="formulario" onSubmit={handleSubmit}>
            <h2>{editando ? "Editar entrada" : "Nova entrada"}</h2>

            {erro && <p className="erro">{erro}</p>}

            <label className="campo">
                <span className="campo-rotulo">De onde vem</span>
                <input
                    type="text"
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                    placeholder="Ex: Salário, freela, site de cliente"
                />
            </label>

            <label className="campo">
                <span className="campo-rotulo">Valor</span>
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
                <span className="campo-rotulo">Repete?</span>
                <Opcoes
                    rotulo="Repete"
                    opcoes={OPCOES_TIPO}
                    valor={recorrente ? "recorrente" : "unica"}
                    onChange={(v) => setRecorrente(v === "recorrente")}
                />
            </div>

            <div className="campo">
                <span className="campo-rotulo">{recorrente ? "A partir de" : "Mês"}</span>
                <SeletorMes
                    valor={mesInicial}
                    onChange={setMesInicial}
                    titulo={recorrente ? "Começa em" : "Mês da entrada"}
                    mesDestaque={mesPadrao}
                    textoAtalho="Usar o mês que estou vendo"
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

export default FormularioEntrada;
