import { connectDB } from '../database/database.js';

export const favoritosRepository = {
    async getByUser(userId) {
        const db = await connectDB();
        const rows = await db.getAllAsync(
            'SELECT service_id FROM favoritos WHERE user_id = ?',
            [userId]
        );
        return rows.map((r) => r.service_id);
    },

    async exists(userId, serviceId) {
        const db = await connectDB();
        const row = await db.getFirstAsync(
            'SELECT 1 as found FROM favoritos WHERE user_id = ? AND service_id = ?',
            [userId, serviceId]
        );
        return Boolean(row);
    },

    async add(userId, serviceId) {
        const db = await connectDB();
        await db.runAsync(
            'INSERT OR IGNORE INTO favoritos (user_id, service_id) VALUES (?, ?)',
            [userId, serviceId]
        );
    },

    async remove(userId, serviceId) {
        const db = await connectDB();
        await db.runAsync(
            'DELETE FROM favoritos WHERE user_id = ? AND service_id = ?',
            [userId, serviceId]
        );
    },
};
