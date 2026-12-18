import { Route, Routes } from 'react-router';
import { useLocalStorage } from './hooks/useLocalStorage.js';
import { normalizarGasto } from './utils/calculos.js';

import Inicio from './pages/Inicio.jsx';
import Fatura from './pages/Fatura.jsx';
import Entradas from './pages/Entradas.jsx';
import MenuInferior from './components/MenuInferior.jsx';
import { normalizarEntrada } from './utils/entradas.js';

const App = () => {

  // Mesmo jeito de usar do useState, mas os gastos ficam salvos no navegador.
  const [gastosSalvos, setGastos] = useLocalStorage('finance:gastos', []);
  // Garante que todo gasto tenha mesInicial e mesesPagos (gastos antigos não tinham).
  const gastos = gastosSalvos.map(normalizarGasto);

  // Quanto já tenho guardado para pagar a minha parte, por cartão e mês.
  // Ex: { "cartao1:2026-11": 200, "cartao2:2026-11": 50 }
  const [valoresGuardados, setValoresGuardados] = useLocalStorage('finance:guardado', {});

  // Cria um objeto novo copiando os valores antigos e trocando só o da chave.
  const alterarGuardado = (chave, valor) => {
    setValoresGuardados({ ...valoresGuardados, [chave]: valor });
  };

  // Entradas de dinheiro (salário, freela...), separadas dos gastos.
  const [entradasSalvas, setEntradas] = useLocalStorage('finance:entradas', []);
  const entradas = entradasSalvas.map(normalizarEntrada);

  // Adiciona uma entrada nova ou troca a que tem o mesmo id.
  const salvarEntrada = (entrada) => {
    const existe = entradas.some((e) => e.id === entrada.id);
    setEntradas(existe ? entradas.map((e) => (e.id === entrada.id ? entrada : e)) : [...entradas, entrada]);
  };

  const excluirEntrada = (id) => {
    setEntradas(entradas.filter((e) => e.id !== id));
  };

  const marcarRecebido = (id, mes, recebido) => {
    setEntradas(
      entradas.map((e) => {
        if (e.id !== id) return e;
        const semEsteMes = e.mesesRecebidos.filter((m) => m !== mes);
        return { ...e, mesesRecebidos: recebido ? [...semEsteMes, mes] : semEsteMes };
      })
    );
  };

  const adicionarGasto = (novoGasto) => {
    setGastos([...gastos, novoGasto]);
  };

  // map cria um array novo: troca só o gasto com o mesmo id e mantém os outros.
  const editarGasto = (gastoAtualizado) => {
    setGastos(gastos.map((g) => (g.id === gastoAtualizado.id ? gastoAtualizado : g)));
  };

  // filter cria um array novo só com os gastos que têm id diferente do excluído.
  const excluirGasto = (id) => {
    setGastos(gastos.filter((g) => g.id !== id));
  };

  // Marca (ou desmarca) como paga a parcela do "mes" de cada gasto da lista de ids.
  const marcarPagamento = (ids, mes, pago) => {
    setGastos(
      gastos.map((g) => {
        if (!ids.includes(g.id)) return g;
        const semEsteMes = g.mesesPagos.filter((m) => m !== mes);
        return { ...g, mesesPagos: pago ? [...semEsteMes, mes] : semEsteMes };
      })
    );
  };

  const propsFatura = {
    gastos,
    valoresGuardados,
    onAlterarGuardado: alterarGuardado,
    onAdicionar: adicionarGasto,
    onEditar: editarGasto,
    onExcluir: excluirGasto,
    onMarcarPagamento: marcarPagamento,
  };

  return (
    <>
    <Routes>
      <Route path='/' element={<Inicio gastos={gastos} />} />
      <Route path='/cartao/:cartaoId' element={<Fatura {...propsFatura} />} />
      {/* Mesma tela da fatura, mas para as dívidas feitas fora do cartão */}
      <Route path='/outros' element={<Fatura {...propsFatura} contaId='outros' />} />
      <Route
        path='/entradas'
        element={
          <Entradas
            entradas={entradas}
            gastos={gastos}
            onSalvar={salvarEntrada}
            onExcluir={excluirEntrada}
            onMarcarRecebido={marcarRecebido}
          />
        }
      />
    </Routes>
    <MenuInferior />
    </>
  )
};

export default App;