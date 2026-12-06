import { movimientosRepository } from '../repositories/movimientosRepository.js';
import { transaccionesRepository } from '../repositories/transaccionesRepository.js';

export const transaccionesService = {
    async listMovements() {
        return movimientosRepository.getAll();
    },

    async listTransactions() {
        return transaccionesRepository.getAll();
    },
};
