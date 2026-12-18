import { Route, Routes } from 'react-router';
import { useLocalStorage } from './hooks/useLocalStorage.js';
import { normalizarGasto } from './utils/calculos.js';

import Inicio from './pages/Inicio.jsx';
import Fatura from './pages/Fatura.jsx';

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
    <Routes>
      <Route path='/' element={<Inicio gastos={gastos} />} />
      <Route path='/cartao/:cartaoId' element={<Fatura {...propsFatura} />} />
      {/* Mesma tela da fatura, mas para as dívidas feitas fora do cartão */}
      <Route path='/outros' element={<Fatura {...propsFatura} contaId='outros' />} />
    </Routes>
  )
};

export default App;