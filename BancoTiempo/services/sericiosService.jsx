import { serviciosRepository } from '../repositories/serviciosRepository.js';
import { categoriasRepository } from '../repositories/categoriasRepository.js';
import { usuariosRepository } from '../repositories/usuariosRepository.js';

const CATEGORY_ICON_MAP = {
    Programación: 'code-2',
    Matemáticas: 'calculator',
    'Mecánica CLS': 'wrench',
    Cocina: 'utensils',
    'Física Cuántica': 'atom',
    'Álgebra Lin': 'trending-up',
};

export const serviciosService = {
    async listServices() {
        return serviciosRepository.getAll();
    },

    async publishService(input, currentUserId) {
        if (!input.title?.trim() || !input.category || !input.description?.trim() || !input.availability?.trim()) {
            return {
                ok: false,
                error: 'Todos los campos son obligatorios para publicar un servicio.',
            };
        }

        let provider = currentUserId ? await usuariosRepository.findById(currentUserId) : null;
        if (!provider) {
            const all = await usuariosRepository.getAll();
            provider = all[0];
        }
        if (!provider) {
            return { ok: false, error: 'Usuario prestador no encontrado.' };
        }

        const catObj = await categoriasRepository.findByName(input.category);
        const durationHours = Number(input.durationHours) || 1.0;

        const created = await serviciosRepository.create({
            id: `srv-${Date.now()}`,
            title: input.title.trim(),
            shortTitle: input.title.trim(),
            category: input.category,
            description: input.description.trim(),
            durationLabel: input.durationLabel || `${durationHours} hora(s)`,
            durationHours,
            creditsCost: durationHours,
            availability: input.availability.trim(),
            providerId: provider.id,
            providerName: provider.name,
            providerCareer: provider.career,
            providerMemberSince: provider.memberSince || '01/08/25',
            rating: 5.0,
            reviewsCount: 0,
            solicitudesCount: 0,
            status: 'Activo',
            isFeatured: false,
            iconType: 'category',
            iconName: CATEGORY_ICON_MAP[input.category] || 'book-open',
            iconColor: catObj?.colorHex || '#0084FF',
            bgColor: catObj?.colorBg || '#EFF6FF',
        });

        return { ok: true, service: created };
    },

    async toggleServiceStatus(serviceId) {
        const target = await serviciosRepository.findById(serviceId);
        if (!target || target.status === 'Inactivo') return false;
        const nextStatus = target.status === 'Activo' ? 'Pausado' : 'Activo';
        await serviciosRepository.updateStatus(serviceId, nextStatus);
        return true;
    },

    async deactivateService(serviceId) {
        await serviciosRepository.updateStatus(serviceId, 'Inactivo');
        return true;
    },
};
