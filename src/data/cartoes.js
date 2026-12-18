// vencimento: dia do mês em que a fatura do cartão vence
export const CARTOES = [
    { id: 'cartao1', nome: 'Nubank', vencimento: 10 },
    { id: 'cartao2', nome: 'Inter', vencimento: 22 },
];

// Dívidas feitas fora do cartão (ex: compra parcelada direto na loja de alguém).
// Não tem fatura nem dia fixo de vencimento: cada parcela cai em um mês.
export const FORA_DO_CARTAO = { id: 'outros', nome: 'Fora do cartão', vencimento: null, avulso: true };

// Todas as "contas" que podem receber gastos: os cartões + fora do cartão.
export const CONTAS = [...CARTOES, FORA_DO_CARTAO];

// Endereço da tela de cada conta.
export function rotaDaConta(conta) {
    return conta.avulso ? '/outros' : `/cartao/${conta.id}`;
}
