import {
  CompraRepository,
  CreateCompraRecord,
} from '../database/repositories/CompraRepository';
import { Cliente, Compra, CompraLixeira, ItemCompra } from '../models/types';
import { ClienteService } from '../services/ClienteService';
import { CompraService } from '../services/CompraService';
import { LixeiraService } from '../services/LixeiraService';

interface StoredCompra extends Compra {
  expiredSimulated?: boolean;
}

const mockClientes: Cliente[] = [];
const mockCompras: StoredCompra[] = [];

jest.mock('../database/repositories/ClienteRepository', () => ({
  ClienteRepository: {
    create: jest.fn(async (nome: string, contato: string | null) => {
      const novo: Cliente = {
        id: mockClientes.length + 1,
        nome,
        contato,
        created_at: '2026-12-03 10:00:00',
      };
      mockClientes.push(novo);
      return novo;
    }),
    findById: jest.fn(async (id: number) => {
      return mockClientes.find((c) => c.id === id) ?? null;
    }),
  },
}));

jest.mock('../database/repositories/CompraRepository', () => ({
  CompraRepository: {
    createWithItems: jest.fn(async (data: CreateCompraRecord) => {
      const cliente = mockClientes.find((c) => c.id === data.cliente_id);
      const novaCompra: StoredCompra = {
        id: mockCompras.length + 1,
        cliente_id: data.cliente_id,
        cliente_nome: cliente?.nome,
        data_compra: data.data_compra,
        valor_total: data.valor_total,
        created_at: '2026-12-03 10:05:00',
        deleted_at: null,
        expires_at: null,
        quantidade_itens: data.itens.length,
        itens: data.itens.map(
          (item: Omit<ItemCompra, 'id' | 'compra_id'>, index: number) => ({
            ...item,
            id: index + 1,
            compra_id: mockCompras.length + 1,
          })
        ),
      };
      mockCompras.push(novaCompra);
      return novaCompra;
    }),
    findActiveByClienteId: jest.fn(async (clienteId: number) => {
      return mockCompras
        .filter((c) => c.cliente_id === clienteId && c.deleted_at === null)
        .sort((a, b) => b.data_compra.localeCompare(a.data_compra));
    }),
    getResumoAtivoByClienteId: jest.fn(async (clienteId: number) => {
      const ativas = mockCompras.filter(
        (c) => c.cliente_id === clienteId && c.deleted_at === null
      );
      const total = ativas.reduce((acc, c) => acc + c.valor_total, 0);
      return {
        totalAcumulado: Math.round((total + Number.EPSILON) * 100) / 100,
        quantidadeCompras: ativas.length,
      };
    }),
    findByIdWithItems: jest.fn(async (compraId: number) => {
      return mockCompras.find((c) => c.id === compraId) ?? null;
    }),
    softDelete: jest.fn(async (compraId: number) => {
      const target = mockCompras.find(
        (c) => c.id === compraId && c.deleted_at === null
      );
      if (!target) return false;
      target.deleted_at = '2026-12-03 11:00:00';
      target.expires_at = '2026-12-13 11:00:00';
      return true;
    }),
    findInTrash: jest.fn(async (): Promise<CompraLixeira[]> => {
      return mockCompras
        .filter((c) => c.deleted_at !== null && !c.expiredSimulated)
        .map((c) => ({
          ...c,
          dias_restantes: 10,
        }));
    }),
    restoreFromTrash: jest.fn(async (compraId: number) => {
      const target = mockCompras.find(
        (c) =>
          c.id === compraId &&
          c.deleted_at !== null &&
          !c.expiredSimulated
      );
      if (!target) return false;
      target.deleted_at = null;
      target.expires_at = null;
      return true;
    }),
    purgeExpiredTrash: jest.fn(async () => {
      let removed = 0;
      for (let i = mockCompras.length - 1; i >= 0; i--) {
        if (
          mockCompras[i].deleted_at !== null &&
          mockCompras[i].expiredSimulated
        ) {
          mockCompras.splice(i, 1);
          removed++;
        }
      }
      return removed;
    }),
  },
}));

describe('Fluxo Completo Ponta a Ponta (Cliente -> Compra -> Histórico -> Lixeira -> Restauração -> Expurgo)', () => {
  beforeEach(() => {
    mockClientes.length = 0;
    mockCompras.length = 0;
    jest.clearAllMocks();
  });

  it('deve executar todo o ciclo de vida comercial mantendo consistência financeira', async () => {
    // 1. Cadastrar cliente
    const cliente = await ClienteService.cadastrarCliente(
      '  Helena   Vasconcelos  ',
      '(85) 98888-7777'
    );
    expect(cliente.nome).toBe('Helena Vasconcelos');

    // 2. Registrar primeira compra com 2 itens (incluindo tipo Outro)
    const compra1 = await CompraService.registrarCompra({
      clienteId: cliente.id,
      dataCompraBR: '01/12/2026',
      itens: [
        {
          localId: '1',
          tipo_joia: 'Brinco',
          tipo_personalizado: '',
          detalhamento: 'Argola ouro 18k',
          quantidade: '1',
          valor_unitario: '450,00',
        },
        {
          localId: '2',
          tipo_joia: 'Outro',
          tipo_personalizado: 'Tornozeleira',
          detalhamento: 'Ponto de luz',
          quantidade: '2',
          valor_unitario: '125,50',
        },
      ],
    });
    expect(compra1.valor_total).toBe(701);

    // 3. Registrar segunda compra
    const compra2 = await CompraService.registrarCompra({
      clienteId: cliente.id,
      dataCompraBR: '03/12/2026',
      itens: [
        {
          localId: '1',
          tipo_joia: 'Anel',
          tipo_personalizado: '',
          detalhamento: 'Solitário aro 16',
          quantidade: '1',
          valor_unitario: '299,00',
        },
      ],
    });
    expect(compra2.valor_total).toBe(299);

    // 4. Conferir histórico ativo e saldo acumulado (701 + 299 = 1000)
    let historico = await CompraService.obterHistoricoCliente(cliente.id);
    expect(historico.resumo.totalAcumulado).toBe(1000);
    expect(historico.resumo.quantidadeCompras).toBe(2);
    expect(historico.compras[0].id).toBe(compra2.id);

    // 5. Enviar compra 1 para a lixeira e validar recálculo imediato do saldo
    await LixeiraService.enviarParaLixeira(compra1.id);

    historico = await CompraService.obterHistoricoCliente(cliente.id);
    expect(historico.resumo.totalAcumulado).toBe(299);
    expect(historico.resumo.quantidadeCompras).toBe(1);

    let lixeira = await LixeiraService.listarLixeira();
    expect(lixeira).toHaveLength(1);
    expect(lixeira[0].id).toBe(compra1.id);

    // 6. Restaurar compra 1 dentro dos 10 dias e confirmar retorno integral ao saldo
    await LixeiraService.restaurarCompra(compra1.id);

    historico = await CompraService.obterHistoricoCliente(cliente.id);
    expect(historico.resumo.totalAcumulado).toBe(1000);
    expect(historico.resumo.quantidadeCompras).toBe(2);

    lixeira = await LixeiraService.listarLixeira();
    expect(lixeira).toHaveLength(0);

    // 7. Enviar compra 2 para a lixeira e simular expiração após 10 dias
    await LixeiraService.enviarParaLixeira(compra2.id);
    mockCompras.find((c) => c.id === compra2.id)!.expiredSimulated = true;

    // Tentativa de restauração após expiração deve falhar e expurgar definitivamente
    await expect(LixeiraService.restaurarCompra(compra2.id)).rejects.toThrow(
      'Não foi possível restaurar a compra. O prazo de 10 dias expirou e o registro foi removido permanentemente.'
    );

    const compraRemovida = await CompraRepository.findByIdWithItems(compra2.id);
    expect(compraRemovida).toBeNull();
  });
});