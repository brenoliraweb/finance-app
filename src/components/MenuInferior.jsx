import { NavLink, useLocation } from 'react-router';
import { IconeCartao, IconeEntrada, IconeLoja } from './Icones.jsx';

// Menu fixo na parte de baixo da tela, como em apps de celular.
// NavLink coloca a classe "active" sozinho no link da página aberta.
const ITENS = [
    { para: '/', rotulo: 'Cartões', Icone: IconeCartao, exato: true },
    { para: '/outros', rotulo: 'Fora do cartão', Icone: IconeLoja },
    { para: '/entradas', rotulo: 'Entradas', Icone: IconeEntrada },
];

function MenuInferior() {
    const { pathname } = useLocation();

    return (
        <nav className="menu-inferior" aria-label="Menu principal">
            {ITENS.map(({ para, rotulo, Icone, exato }) => (
                <NavLink
                    key={para}
                    to={para}
                    end={exato}
                    // a aba "Cartões" também fica ativa dentro de /cartao/...
                    className={({ isActive }) =>
                        isActive || (para === '/' && pathname.startsWith('/cartao'))
                            ? 'menu-item ativo'
                            : 'menu-item'
                    }
                >
                    <Icone />
                    <span>{rotulo}</span>
                </NavLink>
            ))}
        </nav>
    );
}

export default MenuInferior;
