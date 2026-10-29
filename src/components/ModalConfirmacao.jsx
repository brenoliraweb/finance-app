import Modal from './Modal.jsx';

// Modal de "tem certeza?". Reaproveita o Modal genérico e só define o conteúdo.
function ModalConfirmacao({ aberto, titulo, mensagem, textoConfirmar = 'Confirmar', onConfirmar, onCancelar }) {
    return (
        <Modal aberto={aberto} titulo={titulo} onFechar={onCancelar}>
            <p className="modal-mensagem">{mensagem}</p>
            <div className="modal-acoes">
                {/* Cancelar vem primeiro: o foco começa nele, a opção mais segura */}
                <button type="button" className="botao secundario" onClick={onCancelar}>
                    Cancelar
                </button>
                <button type="button" className="botao perigo" onClick={onConfirmar}>
                    {textoConfirmar}
                </button>
            </div>
        </Modal>
    );
}

export default ModalConfirmacao;
