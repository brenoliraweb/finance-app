import { useEffect, useId, useRef } from 'react';

// Modal genérico feito com o elemento <dialog> do HTML. O navegador já cuida
// de escurecer o fundo, prender o foco dentro do modal e da tecla Esc.
function Modal({ aberto, titulo, onFechar, children }) {
    // useRef guarda uma referência para o elemento <dialog> de verdade na página,
    // para podermos chamar showModal() e close(), que não existem como props.
    const dialogRef = useRef(null);
    // useId cria um id único, mesmo com vários modais na mesma tela.
    const idTitulo = useId();

    // Sincroniza o React com o <dialog>: quando "aberto" muda, abre ou fecha.
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (aberto && !dialog.open) dialog.showModal();
        if (!aberto && dialog.open) dialog.close();
    }, [aberto]);

    function teclaEsc(evento) {
        // impede o navegador de fechar sozinho: quem fecha é o estado do React
        evento.preventDefault();
        onFechar();
    }

    // Fecha ao clicar no fundo escuro (fora da caixa do modal).
    function clicarNoFundo(evento) {
        if (evento.target === dialogRef.current) onFechar();
    }

    return (
        <dialog
            ref={dialogRef}
            className="modal"
            onCancel={teclaEsc}
            onClick={clicarNoFundo}
            aria-labelledby={idTitulo}
        >
            <div className="modal-conteudo">
                <h2 id={idTitulo}>{titulo}</h2>
                {children}
            </div>
        </dialog>
    );
}

export default Modal;
