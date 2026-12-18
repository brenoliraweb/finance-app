# Finance

Controle das faturas de dois cartões de crédito (Nubank e Inter) e de dívidas feitas fora do cartão, feito para estudar React.

- Fatura por mês: cada parcela entra na fatura do mês em que vence
- Marcar parcelas (ou a fatura inteira) como pagas
- Aba "Fora do cartão" (`/outros`) para compras parceladas direto com uma pessoa ou loja, com o nome de quem recebe e filtro por credor
- Gastos meus e de outras pessoas, com filtro por nome
- Aba Entradas (`/entradas`): salário e outras entradas (únicas ou todo mês), marcar como recebido e balanço do mês (entradas menos a minha parte das contas)
- Menu inferior com Cartões, Fora do cartão e Entradas
- Quanto já tenho guardado para pagar a minha parte
- Dados salvos no navegador (localStorage)
- Pode ser adicionado à tela inicial do celular como app

## Rodar no computador

```bash
npm install
npm run dev
```

## Publicar na Vercel

1. Em https://vercel.com/new, importe este repositório do GitHub
2. A Vercel detecta o Vite sozinha (build `npm run build`, pasta `dist`)
3. Clique em Deploy

O arquivo `vercel.json` faz as rotas como `/cartao/cartao1` funcionarem ao recarregar a página.
