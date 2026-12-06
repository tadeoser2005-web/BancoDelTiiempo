import { categoriasRepository } from '../repositories/categoriasRepository.js';

export const categoriasService = {
    async listCategories() {
        return categoriasRepository.getAll();
    },

    async createCategory(cat) {
        const cleanName = (cat.name || '').trim();
        const cleanDesc = (cat.description || '').trim();
        if (!cleanName || !cleanDesc) {
            return {
                ok: false,
                error: 'Nombre y descripción de categoría son obligatorios.',
            };
        }

        const existing = await categoriasRepository.findByName(cleanName);
        if (existing) {
            return {
                ok: false,
                error: 'Ya existe una categoría registrada con ese nombre.',
            };
        }

        const created = await categoriasRepository.create({
            id: `cat-${Date.now()}`,
            name: cleanName,
            description: cleanDesc,
            colorHex: cat.colorHex || '#0084FF',
            colorBg: cat.colorBg || '#EFF6FF',
            isActive: cat.isActive !== false,
        });

        return { ok: true, category: created };
    },

    async toggleCategory(catId) {
        const target = await categoriasRepository.findById(catId);
        if (!target) return false;
        await categoriasRepository.updateActiveStatus(catId, !target.isActive);
        return true;
    },
};
