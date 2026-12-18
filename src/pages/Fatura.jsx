import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { CONTAS } from "../data/cartoes.js";
import ItemGasto from "../components/ItemGasto.jsx";
import FormularioGasto from "../components/FormularioGasto.jsx";
import MinhaParte from "../components/MinhaParte.jsx";
import ModalConfirmacao from "../components/ModalConfirmacao.jsx";
import Opcoes from "../components/Opcoes.jsx";
import SeletorMes from "../components/SeletorMes.jsx";
import { IconeAbrir, IconeDireita, IconeEsquerda, IconeMais } from "../components/Icones.jsx";
import { formatarMoeda } from "../utils/formatar.js";
import {
  capitalizar,
  dataDeVencimento,
  mesFaturaAtual,
  mesValido,
  nomeDoMes,
  somarMeses,
} from "../utils/datas.js";
import {
  calcularResumo,
  filtrarPorCartao,
  filtrarPorCredor,
  filtrarPorPessoa,
  filtrarPorResponsavel,
  itensDoMes,
  listarCredores,
  listarPessoas,
  mesesPendentesAntes,
  situacaoDaFatura,
  somarValores,
} from "../utils/calculos.js";

// contaId vem por props na rota /outros; nas rotas de cartão vem da URL.
function Fatura({
  contaId,
  gastos,
  valoresGuardados,
  onAlterarGuardado,
  onAdicionar,
  onEditar,
  onExcluir,
  onMarcarPagamento,
}) {
  const { cartaoId: idDaUrl } = useParams();
  const cartaoId = contaId ?? idDaUrl;
  // useSearchParams lê e altera a parte "?mes=2026-11" da URL.
  // Guardar o mês na URL faz ele continuar o mesmo depois do F5.
  const [searchParams, setSearchParams] = useSearchParams();
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  // Guarda o gasto que está sendo editado (null quando é um gasto novo).
  // Um único formulário na tela: ou é "novo", ou é a edição de um gasto.
  const [gastoEditando, setGastoEditando] = useState(null);
  // Nome escolhido no filtro: "todos", "Eu" ou o nome de um terceiro.
  const [filtroPessoa, setFiltroPessoa] = useState("todos");
  // Fora do cartão: com quem é a dívida ("todos" ou o nome, ex: "Tia").
  const [filtroCredor, setFiltroCredor] = useState("todos");
  // Gasto que está esperando confirmação no modal de exclusão (null = modal fechado).
  const [gastoParaExcluir, setGastoParaExcluir] = useState(null);

  const cartao = CONTAS.find((c) => c.id === cartaoId);

  if (!cartao) {
    return (
      <main className="container">
        <p className="vazio">Cartão não encontrado.</p>
        <Link to="/" className="voltar">‹ Voltar para o início</Link>
      </main>
    );
  }

  // avulso = dívidas fora do cartão: não tem fatura nem vencimento fixo
  const avulso = Boolean(cartao.avulso);
  const mesAtual = mesFaturaAtual(cartao);
  const mesDaUrl = searchParams.get("mes");
  const mes = mesValido(mesDaUrl) ? mesDaUrl : mesAtual;

  function irParaMes(novoMes) {
    setSearchParams({ mes: novoMes });
  }

  // Estado derivado: tudo abaixo é calculado a partir de "gastos" a cada
  // renderização. Não precisa de useState, porque nunca fica desatualizado.
  const gastosDoCartao = filtrarPorCartao(gastos, cartaoId);
  const itensDoMesTodos = itensDoMes(gastosDoCartao, mes);

  // Fora do cartão dá para ver só as dívidas com uma pessoa/loja.
  const credoresDoMes = avulso ? listarCredores(itensDoMesTodos) : [];
  const opcoesCredor = ["todos", ...credoresDoMes];
  const credorAtivo = opcoesCredor.includes(filtroCredor) ? filtroCredor : "todos";
  const itens =
    credorAtivo === "todos" ? itensDoMesTodos : filtrarPorCredor(itensDoMesTodos, credorAtivo);

  const resumo = calcularResumo(itens);
  const pendentes = itens.filter((item) => !item.pago);
  // "vazia", "paga", "vencida" ou "aberta"
  const situacao = situacaoDaFatura(itens, mes, mesAtual);
  const mesesAtrasados = mesesPendentesAntes(gastosDoCartao, mes);
  // minha parte que ainda falta pagar neste mês (parcelas pagas não entram)
  const meusItens = filtrarPorResponsavel(itens, "eu");
  const minhaParteAPagar = somarValores(
    meusItens.filter((item) => !item.pago),
    "valorParcela"
  );

  // Opções do filtro: só aparecem pessoas que têm parcela nesta fatura.
  const pessoasDoMes = listarPessoas(itens);
  const opcoesFiltro = ["todos", "Eu", ...pessoasDoMes];
  // Se a pessoa escolhida não aparece neste mês, voltamos a mostrar todos.
  const filtroAtivo = opcoesFiltro.includes(filtroPessoa) ? filtroPessoa : "todos";
  const itensVisiveis =
    filtroAtivo === "todos" ? itens : filtrarPorPessoa(itens, filtroAtivo);
  const visiveisAPagar = itensVisiveis.filter((item) => !item.pago);
  const visiveisPagos = itensVisiveis.filter((item) => item.pago);

  // nomes de todos os cartões, para o formulário sugerir
  const nomesSugeridos = listarPessoas(gastos);
  const credoresSugeridos = listarCredores(gastos);
  const chaveGuardado = `${cartaoId}:${mes}`;
  const guardado = valoresGuardados[chaveGuardado] ?? 0;

  function abrirNovo() {
    setGastoEditando(null);
    setMostrarFormulario(true);
  }

  function abrirEdicao(item) {
    // o item tem campos extras da fatura do mês; editamos o gasto original
    setGastoEditando(gastos.find((g) => g.id === item.id));
    setMostrarFormulario(true);
  }

  function fecharFormulario() {
    setGastoEditando(null);
    setMostrarFormulario(false);
  }

  function confirmarExclusao() {
    // se o gasto excluído estava aberto no formulário, fecha o formulário
    if (gastoEditando && gastoEditando.id === gastoParaExcluir.id) {
      fecharFormulario();
    }
    onExcluir(gastoParaExcluir.id);
    setGastoParaExcluir(null);
  }

  function salvarGasto(gasto) {
    if (gastoEditando) {
      onEditar(gasto);
    } else {
      onAdicionar(gasto);
    }
    fecharFormulario();
  }

  function alternarPago(item) {
    onMarcarPagamento([item.id], mes, !item.pago);
  }

  function pagarFaturaInteira() {
    onMarcarPagamento(pendentes.map((item) => item.id), mes, true);
  }

  // Lista reaproveitada para "A pagar" e "Pagos"
  function renderizarLista(lista) {
    return (
      <ul className="lista-gastos">
        {lista.map((item) => (
          <ItemGasto
            key={item.id}
            item={item}
            onEditar={abrirEdicao}
            onExcluir={setGastoParaExcluir}
            onAlternarPago={alternarPago}
          />
        ))}
      </ul>
    );
  }

  return (
    <main className="container">
      <header className="fatura-topo" data-cartao={cartaoId}>
        <div className="fatura-topo-linha">
          {/* fora do cartão é uma aba do menu: não precisa de "voltar" */}
          {avulso ? <span /> : <Link to="/" className="voltar">‹ Cartões</Link>}
          {situacao !== "vazia" && (
            <span className={`etiqueta ${situacao}`}>
              {situacao === "paga" && "Paga"}
              {situacao === "vencida" && (avulso ? "Atrasada" : "Vencida")}
              {situacao === "aberta" && "Em aberto"}
            </span>
          )}
        </div>

        <h1>{cartao.nome}</h1>

        <nav
          className="navegacao-mes"
          aria-label={avulso ? "Escolher mês" : "Escolher mês da fatura"}
        >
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
            titulo={avulso ? "Escolher mês" : "Escolher fatura"}
            mesDestaque={mesAtual}
            textoAtalho={avulso ? "Ir para o mês atual" : "Ir para a fatura atual"}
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

        <p className="fatura-topo-vencimento">
          {avulso
            ? "Compras parceladas por fora do cartão"
            : `${situacao === "vencida" ? "Venceu" : "Vence"} em ${dataDeVencimento(cartao, mes)}`}
        </p>
        <p className="fatura-topo-total">{formatarMoeda(resumo.total)}</p>

        <dl className="fatura-topo-divisao">
          <div>
            <dt>Meu</dt>
            <dd>{formatarMoeda(resumo.meu)}</dd>
          </div>
          <div>
            <dt>Terceiros</dt>
            <dd>{formatarMoeda(resumo.terceiros)}</dd>
          </div>
        </dl>
      </header>

      {credoresDoMes.length > 1 && (
        <div className="filtro">
          <span className="campo-rotulo">Dívidas com</span>
          <Opcoes
            rotulo="Dívidas com"
            variante="chips"
            opcoes={opcoesCredor.map((nome) => ({
              valor: nome,
              rotulo: nome === "todos" ? "Todos" : nome,
            }))}
            valor={credorAtivo}
            onChange={setFiltroCredor}
          />
        </div>
      )}

      {mesesAtrasados.length > 0 && (
        <p className="aviso">
          Há parcelas sem pagar em {nomeDoMes(mesesAtrasados[0])}
          {mesesAtrasados.length > 1 && ` e em mais ${mesesAtrasados.length - 1} mês(es)`}.{" "}
          <button type="button" className="link" onClick={() => irParaMes(mesesAtrasados[0])}>
            Ver
          </button>
        </p>
      )}

      <MinhaParte
        key={chaveGuardado}
        minhaParte={minhaParteAPagar}
        temGastosMeus={meusItens.length > 0}
        avulso={avulso}
        guardado={guardado}
        onAlterarGuardado={(valor) => onAlterarGuardado(chaveGuardado, valor)}
      />

      {mostrarFormulario ? (
        <FormularioGasto
          key={gastoEditando ? gastoEditando.id : "novo"}
          cartaoInicial={cartaoId}
          avulso={avulso}
          credorPadrao={credorAtivo === "todos" ? "" : credorAtivo}
          credoresSugeridos={credoresSugeridos}
          gastoInicial={gastoEditando}
          mesPadrao={mes}
          nomesSugeridos={nomesSugeridos}
          onSalvar={salvarGasto}
          onCancelar={fecharFormulario}
        />
      ) : (
        <button className="botao largo botao-novo" onClick={abrirNovo}>
          <IconeMais /> {avulso ? "Nova dívida" : "Novo gasto"}
        </button>
      )}

      {pessoasDoMes.length > 0 && (
        <div className="filtro">
          <span className="campo-rotulo">Ver gastos de</span>
          <Opcoes
            rotulo="Ver gastos de"
            variante="chips"
            opcoes={opcoesFiltro.map((nome) => ({
              valor: nome,
              rotulo: nome === "todos" ? "Todos" : nome,
            }))}
            valor={filtroAtivo}
            onChange={setFiltroPessoa}
          />
          {filtroAtivo !== "todos" && (
            <p className="filtro-total">
              {filtroAtivo === "Eu" ? "Meu total" : `Total de ${filtroAtivo}`}:{" "}
              <strong>{formatarMoeda(somarValores(itensVisiveis, "valorParcela"))}</strong>
            </p>
          )}
        </div>
      )}

      {itens.length === 0 ? (
        <p className="vazio">
          {avulso ? "Nenhuma parcela neste mês." : "Nenhum gasto nesta fatura."}
        </p>
      ) : itensVisiveis.length === 0 ? (
        <p className="vazio">
          {filtroAtivo === "Eu"
            ? `Você não tem gastos ${avulso ? "neste mês" : "nesta fatura"}.`
            : `${filtroAtivo} não tem gastos ${avulso ? "neste mês" : "nesta fatura"}.`}
        </p>
      ) : (
        <>
          <div className="lista-cabecalho">
            <h2>
              A pagar <span className="contador">{visiveisAPagar.length}</span>
            </h2>
            {filtroAtivo === "todos" && pendentes.length > 0 && (
              <button type="button" className="botao-pequeno sucesso" onClick={pagarFaturaInteira}>
                {avulso ? "Pagar tudo do mês" : "Pagar fatura inteira"}
              </button>
            )}
          </div>

          {visiveisAPagar.length === 0 ? (
            <p className="vazio ok">Tudo pago por aqui.</p>
          ) : (
            renderizarLista(visiveisAPagar)
          )}

          {visiveisPagos.length > 0 && (
            // <details> é um elemento do HTML que abre e fecha sozinho, sem estado no React
            <details className="secao-pagos">
              <summary>
                Pagos <span className="contador">{visiveisPagos.length}</span>
              </summary>
              {renderizarLista(visiveisPagos)}
            </details>
          )}
        </>
      )}

      <ModalConfirmacao
        aberto={gastoParaExcluir !== null}
        titulo="Excluir gasto"
        mensagem={
          gastoParaExcluir
            ? `Tem certeza que quer excluir "${gastoParaExcluir.titulo}"? ${
                gastoParaExcluir.parcelado ? "Todas as parcelas serão apagadas. " : ""
              }Isso não pode ser desfeito.`
            : ""
        }
        textoConfirmar="Excluir"
        onConfirmar={confirmarExclusao}
        onCancelar={() => setGastoParaExcluir(null)}
      />
    </main>
  );
}

export default Fatura;
