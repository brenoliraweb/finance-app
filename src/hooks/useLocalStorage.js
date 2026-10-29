import { useEffect, useState } from "react";

// Hook personalizado: uma função que começa com "use" e usa outros hooks.
// Funciona como o useState, mas também guarda o valor no localStorage,
// então os dados continuam lá depois de recarregar a página.
export function useLocalStorage(chave, valorInicial) {
    // Passar uma função para o useState faz a leitura acontecer só uma vez,
    // na primeira renderização, e não a cada atualização da tela.
    const [valor, setValor] = useState(() => {
        try {
            const salvo = localStorage.getItem(chave);
            return salvo !== null ? JSON.parse(salvo) : valorInicial;
        } catch {
            // JSON inválido ou localStorage bloqueado: começa com o valor inicial
            return valorInicial;
        }
    });

    // useEffect roda depois da renderização. Com [chave, valor] na lista de
    // dependências, ele roda de novo sempre que o valor mudar.
    useEffect(() => {
        try {
            localStorage.setItem(chave, JSON.stringify(valor));
        } catch {
            // sem espaço ou bloqueado: o app continua funcionando, só não salva
        }
    }, [chave, valor]);

    return [valor, setValor];
}
