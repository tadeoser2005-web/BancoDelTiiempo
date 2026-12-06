import { connectDB } from '../database/database.js';

function mapTransactionRow(row) {
    if (!row) return null;
    return {
        id: row.id,
        name: row.name,
        email: row.email,
        serviceTitle: row.service_title,
        credits: Number(row.credits ?? 0),
        date: row.date,
        status: row.status,
    };
}

export const transaccionesRepository = {
    async getAll() {
        const db = await connectDB();
        const rows = await db.getAllAsync('SELECT * FROM transacciones ORDER BY rowid DESC');
        return rows.map(mapTransactionRow);
    },

    async create(tx) {
        const db = await connectDB();
        await db.runAsync(
            `INSERT INTO transacciones (id, name, email, service_title, credits, date, status)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                tx.id,
                tx.name,
                tx.email,
                tx.serviceTitle,
                Number(tx.credits ?? 0),
                tx.date,
                tx.status,
            ]
        );
        return tx;
    },
};
