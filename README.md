# Finance

Controle das faturas de dois cartões de crédito (Nubank e Inter), feito para estudar React.

- Fatura por mês: cada parcela entra na fatura do mês em que vence
- Marcar parcelas (ou a fatura inteira) como pagas
- Gastos meus e de outras pessoas, com filtro por nome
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
