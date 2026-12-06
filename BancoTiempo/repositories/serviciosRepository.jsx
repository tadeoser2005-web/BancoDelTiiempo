import { connectDB } from '../database/database.js';

function mapServiceRow(row) {
    if (!row) return null;
    return {
        id: row.id,
        title: row.title,
        shortTitle: row.short_title || row.title,
        category: row.category,
        description: row.description || '',
        durationLabel: row.duration_label || '1 hora',
        durationHours: Number(row.duration_hours ?? 1.0),
        creditsCost: Number(row.credits_cost ?? 1.0),
        availability: row.availability || '',
        providerId: row.provider_id,
        providerName: row.provider_name || '',
        providerCareer: row.provider_career || '',
        providerMemberSince: row.provider_member_since || '',
        rating: Number(row.rating ?? 5.0),
        reviewsCount: Number(row.reviews_count ?? 0),
        solicitudesCount: Number(row.solicitudes_count ?? 0),
        status: row.status || 'Activo',
        isFeatured: Boolean(row.is_featured),
        iconType: row.icon_type || 'category',
        iconName: row.icon_name || 'book-open',
        iconColor: row.icon_color || '#0084FF',
        bgColor: row.bg_color || '#EFF6FF',
    };
}

export const serviciosRepository = {
    async getAll() {
        const db = await connectDB();
        const rows = await db.getAllAsync('SELECT * FROM servicios ORDER BY rowid DESC');
        return rows.map(mapServiceRow);
    },

    async findById(id) {
        const db = await connectDB();
        const row = await db.getFirstAsync('SELECT * FROM servicios WHERE id = ?', [id]);
        return mapServiceRow(row);
    },

    async create(srv) {
        const db = await connectDB();
        await db.runAsync(
            `INSERT INTO servicios (
                id, title, short_title, category, description, duration_label,
                duration_hours, credits_cost, availability, provider_id, provider_name,
                provider_career, provider_member_since, rating, reviews_count,
                solicitudes_count, status, is_featured, icon_type, icon_name,
                icon_color, bg_color
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                srv.id,
                srv.title,
                srv.shortTitle || srv.title,
                srv.category,
                srv.description,
                srv.durationLabel,
                Number(srv.durationHours ?? 1.0),
                Number(srv.creditsCost ?? 1.0),
                srv.availability,
                srv.providerId,
                srv.providerName,
                srv.providerCareer,
                srv.providerMemberSince,
                Number(srv.rating ?? 5.0),
                Number(srv.reviewsCount ?? 0),
                Number(srv.solicitudesCount ?? 0),
                srv.status || 'Activo',
                srv.isFeatured ? 1 : 0,
                srv.iconType || 'category',
                srv.iconName || 'book-open',
                srv.iconColor || '#0084FF',
                srv.bgColor || '#EFF6FF',
            ]
        );
        return this.findById(srv.id);
    },

    async incrementSolicitudesCount(id) {
        const db = await connectDB();
        await db.runAsync(
            'UPDATE servicios SET solicitudes_count = COALESCE(solicitudes_count, 0) + 1 WHERE id = ?',
            [id]
        );
    },

    async updateRating(id, rating, reviewsCount) {
        const db = await connectDB();
        await db.runAsync(
            'UPDATE servicios SET rating = ?, reviews_count = ? WHERE id = ?',
            [Number(rating), Number(reviewsCount), id]
        );
    },

    async updateStatus(id, status) {
        const db = await connectDB();
        await db.runAsync('UPDATE servicios SET status = ? WHERE id = ?', [status, id]);
    },

    async renameCategory(oldName, newName) {
        const db = await connectDB();
        await db.runAsync('UPDATE servicios SET category = ? WHERE category = ?', [
            newName,
            oldName,
        ]);
    },
};
