export type StatusOrdemServico =
  | 'Orcamento'
  | 'Aprovada'
  | 'EmExecucao'
  | 'Concluida'
  | 'Cancelada';

export interface ItemOrdemInput {
  itemCatalogoId: number;
  quantidade: number;
  desconto: number;
}

export interface CriarOrdemInput {
  clienteId: number;
  observacoes?: string;
  descontoTotal: number;
  itens: ItemOrdemInput[];
}

export interface OrdemServico {
  id: number;
  numero: string;
  clienteId: number;
  status: StatusOrdemServico;
  observacoes?: string | null;
  descontoTotal: number;
  valorSubtotal: number;
  valorTotal: number;
  criadoEm: string;
  aprovadaEm?: string | null;
  concluidaEm?: string | null;
}

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5166';

async function parseResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg || `Erro HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const ordensServicoApi = {
  listar: async () => {
    const res = await fetch(`${API_URL}/api/OrdensServico`);
    return parseResponse<OrdemServico[]>(res);
  },

  criar: async (payload: CriarOrdemInput) => {
    const res = await fetch(`${API_URL}/api/OrdensServico`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return parseResponse<OrdemServico>(res);
  },

  acao: async (
    id: number,
    etapa: 'aprovar' | 'executar' | 'concluir' | 'cancelar'
  ) => {
    const res = await fetch(`${API_URL}/api/OrdensServico/${id}/${etapa}`, {
      method: 'POST',
    });
    return parseResponse<OrdemServico>(res);
  },
};