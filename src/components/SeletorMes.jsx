import { useState } from 'react';
import Modal from './Modal.jsx';
import { IconeDireita, IconeEsquerda } from './Icones.jsx';

// "jan", "fev", "mar"... gerados pelo próprio navegador em português
const NOMES_CURTOS = Array.from({ length: 12 }, (_, i) =>
    new Date(2000, i, 1).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')
);

// Botão que abre um modal com a grade dos 12 meses de um ano.
// "children" é o conteúdo do botão, então cada tela decide como ele aparece.
function SeletorMes({ valor, onChange, titulo = 'Escolher mês', mesDestaque, textoAtalho, className, children }) {
    const [aberto, setAberto] = useState(false);
    const [ano, setAno] = useState(Number(valor.slice(0, 4)));

    function abrir() {
        // sempre abre mostrando o ano do mês escolhido
        setAno(Number(valor.slice(0, 4)));
        setAberto(true);
    }

    function escolher(mes) {
        onChange(mes);
        setAberto(false);
    }

    return (
        <>
            <button type="button" className={className} onClick={abrir} aria-haspopup="dialog">
                {children}
            </button>

            <Modal aberto={aberto} titulo={titulo} onFechar={() => setAberto(false)}>
                <div className="seletor-ano">
                    <button
                        type="button"
                        className="botao-icone"
                        onClick={() => setAno(ano - 1)}
                        aria-label="Ano anterior"
                    >
                        <IconeEsquerda />
                    </button>
                    <strong>{ano}</strong>
                    <button
                        type="button"
                        className="botao-icone"
                        onClick={() => setAno(ano + 1)}
                        aria-label="Próximo ano"
                    >
                        <IconeDireita />
                    </button>
                </div>

                <div className="grade-meses">
                    {NOMES_CURTOS.map((nome, i) => {
                        const mes = `${ano}-${String(i + 1).padStart(2, '0')}`;
                        const classes = ['mes-botao'];
                        if (mes === mesDestaque) classes.push('destaque');
                        return (
                            <button
                                key={mes}
                                type="button"
                                className={classes.join(' ')}
                                aria-pressed={mes === valor}
                                onClick={() => escolher(mes)}
                            >
                                {nome}
                            </button>
                        );
                    })}
                </div>

                {mesDestaque && (
                    <button
                        type="button"
                        className="botao secundario largo"
                        onClick={() => escolher(mesDestaque)}
                    >
                        {textoAtalho ?? 'Ir para o mês atual'}
                    </button>
                )}
            </Modal>
        </>
    );
}

export default SeletorMes;
