import { connectDB } from '../database/database.js';

function mapCategoryRow(row) {
    if (!row) return null;
    return {
        id: row.id,
        name: row.name,
        description: row.description || '',
        colorHex: row.color_hex || '#0084FF',
        colorBg: row.color_bg || '#EFF6FF',
        isActive: Boolean(row.is_active),
    };
}

export const categoriasRepository = {
    async getAll() {
        const db = await connectDB();
        const rows = await db.getAllAsync('SELECT * FROM categorias ORDER BY rowid DESC');
        return rows.map(mapCategoryRow);
    },

    async findById(id) {
        const db = await connectDB();
        const row = await db.getFirstAsync('SELECT * FROM categorias WHERE id = ?', [id]);
        return mapCategoryRow(row);
    },

    async findByName(name) {
        const db = await connectDB();
        const clean = (name || '').trim().toLowerCase();
        const row = await db.getFirstAsync(
            'SELECT * FROM categorias WHERE LOWER(name) = ?',
            [clean]
        );
        return mapCategoryRow(row);
    },

    async create(cat) {
        const db = await connectDB();
        await db.runAsync(
            `INSERT INTO categorias (id, name, description, color_hex, color_bg, is_active)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                cat.id,
                cat.name,
                cat.description,
                cat.colorHex || '#0084FF',
                cat.colorBg || '#EFF6FF',
                cat.isActive !== false ? 1 : 0,
            ]
        );
        return this.findById(cat.id);
    },

    async updateCategory(id, data) {
        const db = await connectDB();
        await db.runAsync(
            `UPDATE categorias
       SET name = ?, description = ?, color_hex = ?, color_bg = ?, is_active = ?
       WHERE id = ?`,
            [
                data.name,
                data.description,
                data.colorHex || '#0084FF',
                data.colorBg || '#EFF6FF',
                data.isActive !== false ? 1 : 0,
                id,
            ]
        );
        return this.findById(id);
    },

    async updateActiveStatus(id, isActive) {
        const db = await connectDB();
        await db.runAsync('UPDATE categorias SET is_active = ? WHERE id = ?', [
            isActive ? 1 : 0,
            id,
        ]);
    },
};
