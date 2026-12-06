import { connectDB } from '../database/database.js';

function mapMovementRow(row) {
    if (!row) return null;
    return {
        id: row.id,
        userId: row.user_id,
        amount: Number(row.amount ?? 0),
        type: row.type,
        label: row.label,
        description: row.description,
        date: row.date,
    };
}

export const movimientosRepository = {
    async getAll() {
        const db = await connectDB();
        const rows = await db.getAllAsync('SELECT * FROM movimientos ORDER BY rowid DESC');
        return rows.map(mapMovementRow);
    },

    async create(mov) {
        const db = await connectDB();
        await db.runAsync(
            `INSERT INTO movimientos (id, user_id, amount, type, label, description, date)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                mov.id,
                mov.userId,
                Number(mov.amount ?? 0),
                mov.type,
                mov.label,
                mov.description,
                mov.date,
            ]
        );
        return mov;
    },
};
