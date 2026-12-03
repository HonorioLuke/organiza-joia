import { CompraRepository } from '../database/repositories/CompraRepository';
import { CompraLixeira } from '../models/types';

export class LixeiraService {
  /**
   * Remove definitivamente do banco de dados todas as compras na lixeira
   * que já ultrapassaram o prazo de retenção de 10 dias.
   */
  static async limparExpirados(): Promise<number> {
    return CompraRepository.purgeExpiredTrash();
  }

  /**
   * Move uma compra ativa para a lixeira com prazo de retenção de 10 dias.
   */
  static async enviarParaLixeira(compraId: number): Promise<void> {
    const compra = await CompraRepository.findByIdWithItems(compraId);
    if (!compra) {
      throw new Error('Compra não encontrada.');
    }

    if (compra.deleted_at) {
      throw new Error('Esta compra já está na lixeira.');
    }

    const moved = await CompraRepository.softDelete(compraId);
    if (!moved) {
      throw new Error('Não foi possível enviar a compra para a lixeira.');
    }
  }

  /**
   * Expurga registros vencidos e lista todas as compras válidas atualmente na lixeira.
   */
  static async listarLixeira(): Promise<CompraLixeira[]> {
    await this.limparExpirados();
    return CompraRepository.findInTrash();
  }

  /**
   * Garante que registros vencidos sejam removidos e restaura uma compra válida
   * da lixeira para o histórico ativo do cliente.
   */
  static async restaurarCompra(compraId: number): Promise<void> {
    await this.limparExpirados();

    const restored = await CompraRepository.restoreFromTrash(compraId);
    if (!restored) {
      throw new Error(
        'Não foi possível restaurar a compra. O prazo de 10 dias expirou e o registro foi removido permanentemente.'
      );
    }
  }
}