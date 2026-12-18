// Os meses são guardados como texto "AAAA-MM" (ex: "2026-11").
// Assim ficam fáceis de comparar, salvar no localStorage e usar na URL.

function paraTextoMes(data) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    return `${ano}-${mes}`;
}

function separar(mes) {
    const [ano, numero] = mes.split('-').map(Number);
    return { ano, numero };
}

export function mesValido(texto) {
    return typeof texto === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(texto);
}

// Fatura que está em aberto hoje: se o vencimento deste mês ainda não
// passou, é a deste mês; se já passou, é a do mês que vem.
// Sem vencimento (dívidas fora do cartão): é sempre o mês de hoje.
export function mesFaturaAtual(cartao, hoje = new Date()) {
    const mes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    if (cartao.vencimento != null && hoje.getDate() > cartao.vencimento) {
        mes.setMonth(mes.getMonth() + 1);
    }
    return paraTextoMes(mes);
}

// somarMeses("2026-11", 2) => "2027-01"
export function somarMeses(mes, quantidade) {
    const { ano, numero } = separar(mes);
    return paraTextoMes(new Date(ano, numero - 1 + quantidade, 1));
}

// diferencaEmMeses("2026-11", "2027-01") => 2
export function diferencaEmMeses(de, ate) {
    const a = separar(de);
    const b = separar(ate);
    return (b.ano - a.ano) * 12 + (b.numero - a.numero);
}

// nomeDoMes("2026-11") => "novembro de 2026"
export function nomeDoMes(mes) {
    const { ano, numero } = separar(mes);
    return new Date(ano, numero - 1, 1).toLocaleDateString('pt-BR', {
        month: 'long',
        year: 'numeric',
    });
}

// dataDeVencimento(Nubank, "2026-11") => "10/11/2026"
export function dataDeVencimento(cartao, mes) {
    const { ano, numero } = separar(mes);
    return new Date(ano, numero - 1, cartao.vencimento).toLocaleDateString('pt-BR');
}

// capitalizar("novembro de 2026") => "Novembro de 2026"
export function capitalizar(texto) {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}
