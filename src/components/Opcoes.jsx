// Grupo de botões em que só um fica escolhido por vez.
// Substitui <select> e radio: fica mais bonito e mais fácil de tocar no celular.
//   variante "segmentado": botões lado a lado ocupando a largura toda
//   variante "chips": pílulas que quebram linha (bom para listas de nomes)
function Opcoes({ opcoes, valor, onChange, rotulo, variante = 'segmentado' }) {
    return (
        <div className={`opcoes ${variante}`} role="group" aria-label={rotulo}>
            {opcoes.map((opcao) => (
                <button
                    key={opcao.valor}
                    type="button"
                    className="opcao-botao"
                    // aria-pressed avisa leitores de tela qual botão está escolhido;
                    // o CSS também usa esse atributo para pintar o botão ativo
                    aria-pressed={opcao.valor === valor}
                    onClick={() => onChange(opcao.valor)}
                >
                    {opcao.rotulo}
                </button>
            ))}
        </div>
    );
}

export default Opcoes;
