// Ícones em SVG feitos à mão. "currentColor" faz o ícone usar a cor do texto
// do botão, então ele muda de cor junto no hover e no foco.
// aria-hidden: o ícone é só decoração; o botão tem o próprio texto ou aria-label.

function Svg({ children }) {
    return (
        <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {children}
        </svg>
    );
}

export function IconeCheck() {
    return (
        <Svg>
            <path d="M5 12.5l4.5 4.5L19 7.5" />
        </Svg>
    );
}

export function IconeEditar() {
    return (
        <Svg>
            <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" />
            <path d="M13.5 6.5l4 4" />
        </Svg>
    );
}

export function IconeLixeira() {
    return (
        <Svg>
            <path d="M4 7h16" />
            <path d="M10 11v6M14 11v6" />
            <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" />
            <path d="M9 7V4h6v3" />
        </Svg>
    );
}

export function IconeEsquerda() {
    return (
        <Svg>
            <path d="M15 5l-7 7 7 7" />
        </Svg>
    );
}

export function IconeDireita() {
    return (
        <Svg>
            <path d="M9 5l7 7-7 7" />
        </Svg>
    );
}

export function IconeAbrir() {
    return (
        <Svg>
            <path d="M6 9l6 6 6-6" />
        </Svg>
    );
}

export function IconeCalendario() {
    return (
        <Svg>
            <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
            <path d="M3.5 10h17M8 3v4M16 3v4" />
        </Svg>
    );
}

export function IconeMais() {
    return (
        <Svg>
            <path d="M12 5v14M5 12h14" />
        </Svg>
    );
}

export function IconeMenos() {
    return (
        <Svg>
            <path d="M5 12h14" />
        </Svg>
    );
}

export function IconeCartao() {
    return (
        <Svg>
            <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
            <path d="M3 10h18M7 15h3" />
        </Svg>
    );
}

export function IconeLoja() {
    return (
        <Svg>
            <path d="M4 9.5l1.5-4.5h13L20 9.5M4 9.5h16M4 9.5v9.5h16V9.5" />
            <path d="M9.5 19v-5h5v5" />
        </Svg>
    );
}

export function IconeEntrada() {
    return (
        <Svg>
            <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5" />
            <path d="M5 19.5h14" />
        </Svg>
    );
}
