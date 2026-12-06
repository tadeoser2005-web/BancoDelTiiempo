import { connectDB } from '../database/database.js';

function mapUserRow(row, favList = []) {
    if (!row) return null;
    let skills = [];
    try {
        skills = JSON.parse(row.skills_json || '[]');
    } catch {
        skills = [];
    }
    return {
        id: row.id,
        name: row.name,
        email: row.email,
        password: row.password,
        matricula: row.matricula || '',
        career: row.career || '',
        semester: row.semester || '',
        phone: row.phone || '',
        bio: row.bio || '',
        role: row.role || (row.is_admin ? 'Administrador' : 'Usuario'),
        isAdmin: Boolean(row.is_admin),
        isActive: Boolean(row.is_active),
        credits: Number(row.credits ?? 0),
        earnedCredits: Number(row.earned_credits ?? 0),
        usedCredits: Number(row.used_credits ?? 0),
        rating: Number(row.rating ?? 5.0),
        servicesCompleted: Number(row.services_completed ?? 0),
        memberSince: row.member_since || '',
        skills,
        favorites: favList,
    };
}

export const usuariosRepository = {
    async getAll() {
        const db = await connectDB();
        const rows = await db.getAllAsync('SELECT * FROM usuarios ORDER BY rowid DESC');
        const favRows = await db.getAllAsync('SELECT user_id, service_id FROM favoritos');
        const favMap = {};
        for (const f of favRows) {
            if (!favMap[f.user_id]) favMap[f.user_id] = [];
            favMap[f.user_id].push(f.service_id);
        }
        return rows.map((r) => mapUserRow(r, favMap[r.id] || []));
    },

    async findById(id) {
        const db = await connectDB();
        const row = await db.getFirstAsync('SELECT * FROM usuarios WHERE id = ?', [id]);
        if (!row) return null;
        const favRows = await db.getAllAsync(
            'SELECT service_id FROM favoritos WHERE user_id = ?',
            [id]
        );
        return mapUserRow(
            row,
            favRows.map((f) => f.service_id)
        );
    },

    async findByEmail(email) {
        const db = await connectDB();
        const clean = (email || '').trim().toLowerCase();
        const row = await db.getFirstAsync(
            'SELECT * FROM usuarios WHERE LOWER(email) = ?',
            [clean]
        );
        if (!row) return null;
        const favRows = await db.getAllAsync(
            'SELECT service_id FROM favoritos WHERE user_id = ?',
            [row.id]
        );
        return mapUserRow(
            row,
            favRows.map((f) => f.service_id)
        );
    },

    async create(user) {
        const db = await connectDB();
        await db.runAsync(
            `INSERT INTO usuarios (
                id, name, email, password, matricula, career, semester, phone, bio,
                role, is_admin, is_active, credits, earned_credits, used_credits,
                rating, services_completed, member_since, skills_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                user.id,
                user.name,
                user.email,
                user.password,
                user.matricula || '',
                user.career || '',
                user.semester || '1er Cuatrimestre',
                user.phone || '',
                user.bio || '',
                user.role || (user.isAdmin ? 'Administrador' : 'Usuario'),
                user.isAdmin ? 1 : 0,
                user.isActive !== false ? 1 : 0,
                Number(user.credits ?? 5.0),
                Number(user.earnedCredits ?? 5.0),
                Number(user.usedCredits ?? 0),
                Number(user.rating ?? 5.0),
                Number(user.servicesCompleted ?? 0),
                user.memberSince || '',
                JSON.stringify(user.skills || []),
            ]
        );
        return this.findById(user.id);
    },

    async updateProfile(id, data) {
        const db = await connectDB();
        await db.runAsync(
            `UPDATE usuarios
             SET name = ?, email = ?, career = ?, semester = ?, phone = ?, bio = ?, skills_json = ?
             WHERE id = ?`,
            [
                data.name,
                data.email,
                data.career,
                data.semester,
                data.phone,
                data.bio,
                JSON.stringify(data.skills || []),
                id,
            ]
        );
        return this.findById(id);
    },

    async updateAdminFields(id, data) {
        const db = await connectDB();
        await db.runAsync(
            `UPDATE usuarios
             SET name = ?, email = ?, matricula = ?, career = ?, is_admin = ?, role = ?, is_active = ?, credits = ?
             WHERE id = ?`,
            [
                data.name,
                data.email,
                data.matricula || '',
                data.career || '',
                data.isAdmin ? 1 : 0,
                data.isAdmin ? 'Administrador' : 'Usuario',
                data.isActive ? 1 : 0,
                Number(data.credits ?? 0),
                id,
            ]
        );
        return this.findById(id);
    },

    async updateRole(id, isAdmin) {
        const db = await connectDB();
        await db.runAsync(
            'UPDATE usuarios SET is_admin = ?, role = ? WHERE id = ?',
            [isAdmin ? 1 : 0, isAdmin ? 'Administrador' : 'Usuario', id]
        );
    },

    async updateActiveStatus(id, isActive) {
        const db = await connectDB();
        await db.runAsync('UPDATE usuarios SET is_active = ? WHERE id = ?', [
            isActive ? 1 : 0,
            id,
        ]);
    },

    async updateCredits(id, credits) {
        const db = await connectDB();
        await db.runAsync('UPDATE usuarios SET credits = ? WHERE id = ?', [
            Number(credits.toFixed(2)),
            id,
        ]);
    },

    async updateProviderCompletion(id, { credits, earnedCredits, servicesCompleted }) {
        const db = await connectDB();
        await db.runAsync(
            'UPDATE usuarios SET credits = ?, earned_credits = ?, services_completed = ? WHERE id = ?',
            [
                Number(credits.toFixed(2)),
                Number(earnedCredits.toFixed(2)),
                servicesCompleted,
                id,
            ]
        );
    },

    async updateUsedCredits(id, usedCredits) {
        const db = await connectDB();
        await db.runAsync('UPDATE usuarios SET used_credits = ? WHERE id = ?', [
            Number(usedCredits.toFixed(2)),
            id,
        ]);
    },

    async updateRating(id, rating) {
        const db = await connectDB();
        await db.runAsync('UPDATE usuarios SET rating = ? WHERE id = ?', [
            Number(rating),
            id,
        ]);
    },

    async getSessionUserId() {
        const db = await connectDB();
        const row = await db.getFirstAsync(
            "SELECT value FROM sesion WHERE key = 'current_user_id'"
        );
        return row?.value || null;
    },

    async setSessionUserId(userId) {
        const db = await connectDB();
        if (!userId) {
            await db.runAsync("DELETE FROM sesion WHERE key = 'current_user_id'");
            return;
        }
        await db.runAsync(
            "INSERT OR REPLACE INTO sesion (key, value) VALUES ('current_user_id', ?)",
            [userId]
        );
    },
};
