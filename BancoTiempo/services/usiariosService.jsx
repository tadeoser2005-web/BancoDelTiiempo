import { getTodayShort } from '../database/database.js';
import { usuariosRepository } from '../repositories/usuariosRepository.js';
import { favoritosRepository } from '../repositories/favoritosRepository.js';
import { movimientosRepository } from '../repositories/movimientosRepository.js';

export const usuariosService = {
    async listUsers() {
        return usuariosRepository.getAll();
    },

    async getSessionUserId() {
        return usuariosRepository.getSessionUserId();
    },

    async login(emailInput, passwordInput) {
        const cleanEmail = (emailInput || '').trim().toLowerCase();
        if (!cleanEmail || !cleanEmail.includes('@')) {
            return { ok: false, error: 'Por favor ingresa un correo electrónico válido con @.' };
        }
        if (!passwordInput) {
            return { ok: false, error: 'Por favor ingresa tu contraseña.' };
        }

        const matched = await usuariosRepository.findByEmail(cleanEmail);
        if (!matched || matched.password !== passwordInput) {
            return {
                ok: false,
                error: 'Correo o contraseña incorrectos. Verifica tus credenciales o regístrate.',
            };
        }
        if (!matched.isActive) {
            return {
                ok: false,
                error: 'Tu cuenta está inactiva (baja lógica). Contacta al administrador.',
            };
        }

        await usuariosRepository.setSessionUserId(matched.id);
        return { ok: true, user: matched };
    },

    async register(data) {
        const cleanEmail = (data.email || '').trim().toLowerCase();
        if (!data.fullName?.trim() || !data.studentId?.trim() || !data.career?.trim() || !data.password) {
            return { ok: false, error: 'Todos los campos obligatorios deben completarse.' };
        }
        if (!cleanEmail.includes('@')) {
            return { ok: false, error: 'Por favor ingresa un correo institucional válido con @.' };
        }
        if (data.password.length < 6) {
            return { ok: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
        }

        const existing = await usuariosRepository.findByEmail(cleanEmail);
        if (existing) {
            return {
                ok: false,
                error: 'Ya existe una cuenta registrada con ese correo electrónico.',
            };
        }

        const newId = `u-${Date.now()}`;
        const today = getTodayShort();
        const created = await usuariosRepository.create({
            id: newId,
            name: data.fullName.trim(),
            email: data.email.trim(),
            password: data.password,
            matricula: data.studentId.trim(),
            career: data.career.trim(),
            semester: data.semester?.trim() || '1er Cuatrimestre',
            phone: '',
            bio: 'Nuevo integrante de la comunidad VAICTAM UPQ.',
            role: 'Usuario',
            isAdmin: false,
            isActive: true,
            credits: 5.0,
            earnedCredits: 5.0,
            usedCredits: 0,
            rating: 5.0,
            servicesCompleted: 0,
            memberSince: today,
            skills: ['Tutorías UPQ'],
        });

        await movimientosRepository.create({
            id: `mov-${Date.now()}`,
            userId: newId,
            amount: 5.0,
            type: 'earned',
            label: '+5 créditos',
            description: 'Bono inicial de bienvenida',
            date: today,
        });

        await usuariosRepository.setSessionUserId(newId);
        return { ok: true, user: created };
    },

    async logout() {
        await usuariosRepository.setSessionUserId(null);
    },

    async updateProfile(userId, updatedData) {
        if (!userId) return { ok: false, error: 'Sesión no iniciada.' };
        const current = await usuariosRepository.findById(userId);
        if (!current) return { ok: false, error: 'Usuario no encontrado.' };

        const nextName = (updatedData.fullName ?? current.name).trim();
        const nextEmail = (updatedData.email ?? current.email).trim();
        if (!nextName) return { ok: false, error: 'El nombre completo es obligatorio.' };
        if (!nextEmail.includes('@')) {
            return { ok: false, error: 'Ingresa un correo electrónico válido con @.' };
        }

        const existing = await usuariosRepository.findByEmail(nextEmail);
        if (existing && existing.id !== userId) {
            return { ok: false, error: 'Otro usuario ya utiliza ese correo electrónico.' };
        }

        const updated = await usuariosRepository.updateProfile(userId, {
            name: nextName,
            email: nextEmail,
            career: updatedData.career ?? current.career,
            semester: updatedData.semester ?? current.semester,
            phone: updatedData.phone ?? current.phone,
            bio: updatedData.bio ?? current.bio,
            skills: updatedData.skills ?? current.skills,
        });

        return { ok: true, user: updated };
    },

    async toggleFavorite(userId, serviceId) {
        const targetId = userId || 'u-max';
        const exists = await favoritosRepository.exists(targetId, serviceId);
        if (exists) {
            await favoritosRepository.remove(targetId, serviceId);
            return false;
        }
        await favoritosRepository.add(targetId, serviceId);
        return true;
    },

    async toggleRole(userId) {
        const target = await usuariosRepository.findById(userId);
        if (!target) return false;
        await usuariosRepository.updateRole(userId, !target.isAdmin);
        return true;
    },

    async toggleActive(userId) {
        const target = await usuariosRepository.findById(userId);
        if (!target) return false;
        await usuariosRepository.updateActiveStatus(userId, !target.isActive);
        return true;
    },

    async deactivateUser(userId) {
        await usuariosRepository.updateActiveStatus(userId, false);
        return true;
    },

    async saveAdminUser(userData) {
        const cleanEmail = (userData.email || '').trim().toLowerCase();
        if (!userData.name?.trim()) {
            return { ok: false, error: 'El nombre completo es obligatorio.' };
        }
        if (!cleanEmail.includes('@')) {
            return { ok: false, error: 'Ingresa un correo electrónico válido con @.' };
        }
        const creditsNum = Number(userData.credits);
        if (Number.isNaN(creditsNum) || creditsNum < 0) {
            return {
                ok: false,
                error: 'Los créditos deben ser un número válido mayor o igual a 0.',
            };
        }

        if (userData.id) {
            const existingById = await usuariosRepository.findById(userData.id);
            if (existingById) {
                const duplicate = await usuariosRepository.findByEmail(cleanEmail);
                if (duplicate && duplicate.id !== userData.id) {
                    return { ok: false, error: 'Otro usuario ya utiliza ese correo electrónico.' };
                }
                const updated = await usuariosRepository.updateAdminFields(userData.id, {
                    name: userData.name.trim(),
                    email: userData.email.trim(),
                    matricula: userData.matricula?.trim() || existingById.matricula,
                    career: userData.career?.trim() || existingById.career,
                    isAdmin: Boolean(userData.isAdmin),
                    isActive: Boolean(userData.isActive),
                    credits: Number(creditsNum.toFixed(2)),
                });
                return { ok: true, isNew: false, user: updated };
            }
        }

        const dup = await usuariosRepository.findByEmail(cleanEmail);
        if (dup) {
            return { ok: false, error: 'Ya existe un usuario con ese correo electrónico.' };
        }

        const newId = `u-${Date.now()}`;
        const created = await usuariosRepository.create({
            id: newId,
            name: userData.name.trim(),
            email: userData.email.trim(),
            password: 'password123',
            matricula: userData.matricula?.trim() || '122049999',
            career: userData.career?.trim() || 'ITI • 1er Cuatrimestre',
            semester: '1er Cuatrimestre',
            phone: '',
            bio: 'Cuenta creada desde panel administrativo.',
            role: userData.isAdmin ? 'Administrador' : 'Usuario',
            isAdmin: Boolean(userData.isAdmin),
            isActive: userData.isActive !== false,
            credits: Number(creditsNum.toFixed(2)),
            earnedCredits: Number(creditsNum.toFixed(2)),
            usedCredits: 0,
            rating: 5.0,
            servicesCompleted: 0,
            memberSince: getTodayShort(),
            skills: ['Tutorías UPQ'],
        });
        return { ok: true, isNew: true, user: created };
    },
};
