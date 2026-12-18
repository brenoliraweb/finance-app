// Funções puras: recebem dados e devolvem um resultado, sem alterar nada fora delas.
// Assim podem ser usadas em qualquer componente e são fáceis de testar.
import { CONTAS } from "../data/cartoes.js";
import { diferencaEmMeses, mesFaturaAtual, mesValido, somarMeses } from "./datas.js";

// Soma um campo numérico de uma lista (por padrão, o campo "valor").
// A conta é feita em centavos (números inteiros) para evitar erros de
// arredondamento do JavaScript, como 0.1 + 0.2 = 0.30000000000000004.
export function somarValores(lista, campo = "valor") {
    const centavos = lista.reduce((soma, item) => soma + Math.round(item[campo] * 100), 0);
    return centavos / 100;
}

export function filtrarPorCartao(gastos, cartaoId) {
    return gastos.filter((g) => g.cartao === cartaoId);
}

export function filtrarPorResponsavel(gastos, responsavel) {
    return gastos.filter((g) => g.responsavel === responsavel);
}

// Gastos salvos antes da fatura por mês não têm "mesInicial" nem "mesesPagos".
// Esta função completa esses campos para todo gasto ter o mesmo formato.
export function normalizarGasto(gasto) {
    const cartao = CONTAS.find((c) => c.id === gasto.cartao) ?? CONTAS[0];
    return {
        ...gasto,
        pessoa: gasto.pessoa ?? "",
        // com quem é a dívida (só usado fora do cartão)
        credor: gasto.credor ?? "",
        mesInicial: mesValido(gasto.mesInicial) ? gasto.mesInicial : mesFaturaAtual(cartao),
        mesesPagos: Array.isArray(gasto.mesesPagos) ? gasto.mesesPagos : [],
    };
}

// Valor de uma parcela. Se a divisão não for exata, a última parcela
// fica com os centavos que sobram, para a soma bater com o valor total.
export function valorDaParcela(gasto, numero) {
    const centavos = Math.round(gasto.valor * 100);
    const base = Math.floor(centavos / gasto.parcelas);
    const ultima = centavos - base * (gasto.parcelas - 1);
    return (numero === gasto.parcelas ? ultima : base) / 100;
}

// Mês em que cai cada parcela: a 1ª no mesInicial, a 2ª no mês seguinte...
export function mesesDasParcelas(gasto) {
    return Array.from({ length: gasto.parcelas }, (_, i) => somarMeses(gasto.mesInicial, i));
}

// Item da fatura de um mês: o gasto + qual parcela cai naquele mês.
// Devolve null quando o gasto não tem parcela nesse mês.
export function parcelaDoMes(gasto, mes) {
    const numero = diferencaEmMeses(gasto.mesInicial, mes) + 1;
    if (numero < 1 || numero > gasto.parcelas) return null;
    return {
        ...gasto,
        parcelaAtual: numero,
        valorParcela: valorDaParcela(gasto, numero),
        pago: gasto.mesesPagos.includes(mes),
    };
}

// Todos os itens (parcelas) que entram na fatura de um mês.
export function itensDoMes(gastos, mes) {
    return gastos.map((g) => parcelaDoMes(g, mes)).filter((item) => item !== null);
}

// Meses anteriores a "mes" que ainda têm parcela sem pagar, do mais antigo
// para o mais recente.
export function mesesPendentesAntes(gastos, mes) {
    const meses = gastos.flatMap((g) =>
        mesesDasParcelas(g).filter((m) => m < mes && !g.mesesPagos.includes(m))
    );
    return [...new Set(meses)].sort();
}

// Os três totais da fatura do mês, somando o valor da parcela de cada item.
export function calcularResumo(itens) {
    return {
        total: somarValores(itens, "valorParcela"),
        meu: somarValores(filtrarPorResponsavel(itens, "eu"), "valorParcela"),
        terceiros: somarValores(filtrarPorResponsavel(itens, "terceiro"), "valorParcela"),
    };
}

// Nome que aparece na tela para quem fez o gasto.
// Gastos antigos de terceiro podem não ter nome: nesse caso mostra "Terceiro".
export function nomeDoResponsavel(gasto) {
    if (gasto.responsavel === "eu") return "Eu";
    return gasto.pessoa ? gasto.pessoa : "Terceiro";
}

// Lista os nomes das pessoas (terceiros), sem repetir e em ordem alfabética.
// new Set(...) remove os nomes repetidos.
export function listarPessoas(gastos) {
    const nomes = gastos
        .filter((g) => g.responsavel === "terceiro")
        .map(nomeDoResponsavel);
    return [...new Set(nomes)].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export function filtrarPorPessoa(gastos, nome) {
    return gastos.filter((g) => nomeDoResponsavel(g) === nome);
}

// Quanto ainda falta juntar para pagar a minha parte (nunca negativo).
// Também em centavos, pelo mesmo motivo do somarValores.
export function calcularFalta(minhaParte, guardado) {
    const centavos = Math.round(minhaParte * 100) - Math.round(guardado * 100);
    return Math.max(centavos, 0) / 100;
}

// Lista com quem tenho dívidas fora do cartão, sem repetir e em ordem alfabética.
export function listarCredores(gastos) {
    const nomes = gastos.map((g) => g.credor).filter((nome) => nome);
    return [...new Set(nomes)].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export function filtrarPorCredor(gastos, credor) {
    return gastos.filter((g) => g.credor === credor);
}

// Situação de uma fatura (ou mês, fora do cartão):
// "vazia" (sem parcelas), "paga" (tudo pago), "vencida" (passou do vencimento
// com parcela sem pagar) ou "aberta" (ainda dentro do prazo).
// Um mês anterior à fatura em aberto hoje já passou do vencimento.
export function situacaoDaFatura(itens, mes, mesAtual) {
    if (itens.length === 0) return "vazia";
    if (itens.every((item) => item.pago)) return "paga";
    return mes < mesAtual ? "vencida" : "aberta";
}

// Resumo de uma conta para a tela inicial. Se existe fatura vencida sem pagar,
// ela tem prioridade (é o que precisa de atenção); senão, mostra a fatura atual.
export function resumoDaConta(gastos, conta, hoje = new Date()) {
    const gastosDaConta = filtrarPorCartao(gastos, conta.id);
    const mesAtual = mesFaturaAtual(conta, hoje);
    const vencidas = mesesPendentesAntes(gastosDaConta, mesAtual);
    const mes = vencidas.length > 0 ? vencidas[0] : mesAtual;

    const itens = itensDoMes(gastosDaConta, mes);
    const pendentes = itens.filter((item) => !item.pago);

    return {
        mes,
        situacao: situacaoDaFatura(itens, mes, mesAtual),
        total: somarValores(itens, "valorParcela"),
        aPagar: calcularResumo(pendentes),
        quantidadeAPagar: pendentes.length,
        outrasVencidas: Math.max(vencidas.length - 1, 0),
        // fatura do mês anterior foi paga por completo (mostrada como aviso no card)
        anteriorPaga: mes === mesAtual && situacaoDaFatura(
            itensDoMes(gastosDaConta, somarMeses(mesAtual, -1)), somarMeses(mesAtual, -1), mesAtual
        ) === "paga",
        mesAnterior: somarMeses(mesAtual, -1),
    };
}
