import { CompraRepository } from '../database/repositories/CompraRepository';
import { LixeiraService } from '../services/LixeiraService';

jest.mock('../database/repositories/CompraRepository', () => ({
  CompraRepository: {
    findByIdWithItems: jest.fn(),
    softDelete: jest.fn(),
    findInTrash: jest.fn(),
    restoreFromTrash: jest.fn(),
    purgeExpiredTrash: jest.fn(),
  },
}));

describe('LixeiraService - Exclusão Lógica, Restauração e Expurgo Automático (10 Dias)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (CompraRepository.purgeExpiredTrash as jest.Mock).mockResolvedValue(0);
  });

  it('deve enviar uma compra ativa para a lixeira', async () => {
    (CompraRepository.findByIdWithItems as jest.Mock).mockResolvedValue({
      id: 15,
      cliente_id: 2,
      data_compra: '2026-11-27',
      valor_total: 450,
      deleted_at: null,
      expires_at: null,
    });
    (CompraRepository.softDelete as jest.Mock).mockResolvedValue(true);

    await LixeiraService.enviarParaLixeira(15);

    expect(CompraRepository.softDelete).toHaveBeenCalledWith(15);
  });

  it('deve impedir envio duplicado se a compra já estiver na lixeira', async () => {
    (CompraRepository.findByIdWithItems as jest.Mock).mockResolvedValue({
      id: 15,
      cliente_id: 2,
      data_compra: '2026-11-27',
      valor_total: 450,
      deleted_at: '2026-11-27 14:00:00',
      expires_at: '2026-12-07 14:00:00',
    });

    await expect(LixeiraService.enviarParaLixeira(15)).rejects.toThrow(
      'Esta compra já está na lixeira.'
    );
    expect(CompraRepository.softDelete).not.toHaveBeenCalled();
  });

  it('deve executar o expurgo automático antes de listar os itens da lixeira', async () => {
    (CompraRepository.purgeExpiredTrash as jest.Mock).mockResolvedValue(2);
    (CompraRepository.findInTrash as jest.Mock).mockResolvedValue([
      {
        id: 20,
        cliente_id: 1,
        cliente_nome: 'Maria',
        data_compra: '2026-11-25',
        valor_total: 320,
        dias_restantes: 8,
      },
    ]);

    const itens = await LixeiraService.listarLixeira();

    expect(CompraRepository.purgeExpiredTrash).toHaveBeenCalledTimes(1);
    expect(CompraRepository.findInTrash).toHaveBeenCalledTimes(1);
    expect(itens).toHaveLength(1);
  });

  it('deve restaurar uma compra válida dentro do prazo de 10 dias', async () => {
    (CompraRepository.restoreFromTrash as jest.Mock).mockResolvedValue(true);

    await expect(LixeiraService.restaurarCompra(15)).resolves.toBeUndefined();
    expect(CompraRepository.purgeExpiredTrash).toHaveBeenCalledTimes(1);
    expect(CompraRepository.restoreFromTrash).toHaveBeenCalledWith(15);
  });

  it('deve bloquear a restauração e informar remoção permanente quando o prazo de 10 dias expirar', async () => {
    (CompraRepository.purgeExpiredTrash as jest.Mock).mockResolvedValue(1);
    (CompraRepository.restoreFromTrash as jest.Mock).mockResolvedValue(false);

    await expect(LixeiraService.restaurarCompra(15)).rejects.toThrow(
      'Não foi possível restaurar a compra. O prazo de 10 dias expirou e o registro foi removido permanentemente.'
    );
  });
});