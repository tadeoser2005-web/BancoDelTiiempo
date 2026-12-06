import { connectDB } from '../database/database.js';

function mapRequestRow(row) {
    if (!row) return null;
    return {
        id: row.id,
        serviceId: row.service_id,
        serviceTitle: row.service_title,
        serviceFullTitle: row.service_full_title,
        iconName: row.icon_name || 'book-open',
        iconColor: row.icon_color || '#0284C7',
        bgColor: row.bg_color || '#EFF6FF',
        requesterId: row.requester_id,
        requesterName: row.requester_name,
        providerId: row.provider_id,
        providerName: row.provider_name,
        providerCareer: row.provider_career,
        status: row.status,
        date: row.date,
        time: row.time,
        message: row.message,
        creditsCost: Number(row.credits_cost ?? 1.0),
        frozenCredits: Number(row.frozen_credits ?? 0),
        rated: Boolean(row.rated),
        ratingGiven: row.rating_given != null ? Number(row.rating_given) : undefined,
        ratingComment: row.rating_comment || undefined,
    };
}

export const solicitudesRepository = {
    async getAll() {
        const db = await connectDB();
        const rows = await db.getAllAsync('SELECT * FROM solicitudes ORDER BY rowid DESC');
        return rows.map(mapRequestRow);
    },

    async findById(id) {
        const db = await connectDB();
        const row = await db.getFirstAsync('SELECT * FROM solicitudes WHERE id = ?', [id]);
        return mapRequestRow(row);
    },

    async create(req) {
        const db = await connectDB();
        await db.runAsync(
            `INSERT INTO solicitudes (
                id, service_id, service_title, service_full_title, icon_name,
                icon_color, bg_color, requester_id, requester_name, provider_id,
                provider_name, provider_career, status, date, time, message,
                credits_cost, frozen_credits, rated
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                req.id,
                req.serviceId,
                req.serviceTitle,
                req.serviceFullTitle,
                req.iconName || 'book-open',
                req.iconColor || '#0284C7',
                req.bgColor || '#EFF6FF',
                req.requesterId,
                req.requesterName,
                req.providerId,
                req.providerName,
                req.providerCareer,
                req.status || 'Pendiente',
                req.date,
                req.time,
                req.message,
                Number(req.creditsCost ?? 1.0),
                Number(req.frozenCredits ?? 0),
                req.rated ? 1 : 0,
            ]
        );
        return this.findById(req.id);
    },

    async updateStatus(id, status, frozenCredits = null) {
        const db = await connectDB();
        if (frozenCredits === null) {
            await db.runAsync('UPDATE solicitudes SET status = ? WHERE id = ?', [status, id]);
        } else {
            await db.runAsync(
                'UPDATE solicitudes SET status = ?, frozen_credits = ? WHERE id = ?',
                [status, Number(frozenCredits), id]
            );
        }
    },

    async markRated(id, stars, comments) {
        const db = await connectDB();
        await db.runAsync(
            'UPDATE solicitudes SET rated = 1, rating_given = ?, rating_comment = ? WHERE id = ?',
            [Number(stars), comments || '', id]
        );
    },
};
