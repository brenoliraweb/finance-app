// Entradas de dinheiro (salário, freela, pix recebido...).
// Uma entrada pode ser única (cai só no mesInicial) ou recorrente (todo mês,
// a partir do mesInicial, até o mesFinal se ele existir).
import { CONTAS } from "../data/cartoes.js";
import { filtrarPorCartao, itensDoMes, somarValores } from "./calculos.js";
import { mesValido, somarMeses } from "./datas.js";

// Completa os campos para toda entrada ter o mesmo formato.
export function normalizarEntrada(entrada) {
    return {
        ...entrada,
        recorrente: Boolean(entrada.recorrente),
        mesFinal: mesValido(entrada.mesFinal) ? entrada.mesFinal : null,
        mesesRecebidos: Array.isArray(entrada.mesesRecebidos) ? entrada.mesesRecebidos : [],
    };
}

// A entrada cai neste mês?
export function entradaNoMes(entrada, mes) {
    if (mes < entrada.mesInicial) return false;
    if (!entrada.recorrente) return mes === entrada.mesInicial;
    return entrada.mesFinal === null || mes <= entrada.mesFinal;
}

// Entradas do mês, cada uma com o campo "recebido" daquele mês.
export function entradasDoMes(entradas, mes) {
    return entradas
        .filter((e) => entradaNoMes(e, mes))
        .map((e) => ({ ...e, recebido: e.mesesRecebidos.includes(mes) }));
}

// Quanto da MINHA parte cai em cada conta (cartões e fora do cartão) no mês.
// O mês de um cartão é o mês em que a fatura vence, que é quando o dinheiro sai.
export function minhasSaidasDoMes(gastos, mes) {
    const porConta = CONTAS.map((conta) => {
        const itens = itensDoMes(filtrarPorCartao(gastos, conta.id), mes)
            .filter((item) => item.responsavel === "eu");
        const pendentes = itens.filter((item) => !item.pago);
        return {
            conta,
            valor: somarValores(itens, "valorParcela"),
            // parte que ainda não foi paga (o resto já saiu da conta)
            aPagar: somarValores(pendentes, "valorParcela"),
        };
    });
    return {
        porConta,
        total: somarValores(porConta),
        aPagar: somarValores(porConta, "aPagar"),
    };
}

// Mês anterior, usado para encerrar uma entrada recorrente "a partir deste mês".
export function mesAnterior(mes) {
    return somarMeses(mes, -1);
}
