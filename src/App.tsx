import { useEffect, useState } from 'react';
import {
  ordensServicoApi,
  type OrdemServico,
  type StatusOrdemServico,
} from './api/ordensServico';
import './App.css';

const ACOES_POR_STATUS: Record<
  StatusOrdemServico,
  Array<{ label: string; etapa: 'aprovar' | 'executar' | 'concluir' | 'cancelar' }>
> = {
  Orcamento: [
    { label: 'Aprovar', etapa: 'aprovar' },
    { label: 'Cancelar', etapa: 'cancelar' },
  ],
  Aprovada: [
    { label: 'Executar', etapa: 'executar' },
    { label: 'Cancelar', etapa: 'cancelar' },
  ],
  EmExecucao: [
    { label: 'Concluir', etapa: 'concluir' },
    { label: 'Cancelar', etapa: 'cancelar' },
  ],
  Concluida: [],
  Cancelada: [],
};

export function App() {
  const [ordens, setOrdens] = useState<OrdemServico[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  const [clienteId, setClienteId] = useState(1);
  const [itemId, setItemId] = useState(1);
  const [quantidade, setQuantidade] = useState(1);
  const [descontoTotal, setDescontoTotal] = useState(0);
  const [observacoes, setObservacoes] = useState('');

  async function carregar() {
    setCarregando(true);
    setErro(null);
    try {
      const dados = await ordensServicoApi.listar();
      setOrdens(dados);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Falha ao carregar ordens.');
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    void carregar();
  }, []);

  async function handleCriar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    try {
      await ordensServicoApi.criar({
        clienteId,
        observacoes: observacoes || undefined,
        descontoTotal,
        itens: [{ itemCatalogoId: itemId, quantidade, desconto: 0 }],
      });
      setObservacoes('');
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao criar OS.');
    }
  }

  async function handleAcao(
    id: number,
    etapa: 'aprovar' | 'executar' | 'concluir' | 'cancelar'
  ) {
    setErro(null);
    try {
      await ordensServicoApi.acao(id, etapa);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Operação recusada pela API.');
    }
  }

  return (
    <main
      style={{
        maxWidth: 920,
        margin: '2rem auto',
        padding: '0 1rem',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <h1>MiniErp — Ordens de Serviço</h1>

      {erro && (
        <div
          role="alert"
          style={{
            padding: 12,
            marginBottom: 16,
            background: '#fee2e2',
            color: '#991b1b',
            borderRadius: 6,
          }}
        >
          {erro}
        </div>
      )}

      <form
        onSubmit={handleCriar}
        style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}
      >
        <input
          type="number"
          min={1}
          value={clienteId}
          onChange={(e) => setClienteId(Number(e.target.value))}
          placeholder="Cliente ID"
        />
        <input
          type="number"
          min={1}
          value={itemId}
          onChange={(e) => setItemId(Number(e.target.value))}
          placeholder="Item ID"
        />
        <input
          type="number"
          min={0.01}
          step="0.01"
          value={quantidade}
          onChange={(e) => setQuantidade(Number(e.target.value))}
          placeholder="Qtd"
        />
        <input
          type="number"
          min={0}
          step="0.01"
          value={descontoTotal}
          onChange={(e) => setDescontoTotal(Number(e.target.value))}
          placeholder="Desconto"
        />
        <input
          type="text"
          value={observacoes}
          onChange={(e) => setObservacoes(e.target.value)}
          placeholder="Observações"
        />
        <button type="submit">Criar OS</button>
      </form>

      {carregando ? (
        <p>Carregando...</p>
      ) : (
        <table width="100%" cellPadding={8} style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th align="left">Número</th>
              <th align="left">Status</th>
              <th align="right">Total</th>
              <th align="left">Ações</th>
            </tr>
          </thead>
          <tbody>
            {ordens.map((os) => (
              <tr key={os.id} style={{ borderTop: '1px solid #e5e7eb' }}>
                <td>{os.numero}</td>
                <td>{os.status}</td>
                <td align="right">{os.valorTotal.toFixed(2)}</td>
                <td style={{ display: 'flex', gap: 6 }}>
                  {ACOES_POR_STATUS[os.status].map((acao) => (
                    <button
                      key={acao.etapa}
                      onClick={() => void handleAcao(os.id, acao.etapa)}
                    >
                      {acao.label}
                    </button>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

export default App;