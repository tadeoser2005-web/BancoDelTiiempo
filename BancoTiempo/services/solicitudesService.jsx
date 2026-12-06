import { connectDB, getTodayShort } from '../database/database.js';
import { solicitudesRepository } from '../repositories/solicitudesRepository.js';
import { serviciosRepository } from '../repositories/serviciosRepository.js';
import { usuariosRepository } from '../repositories/usuariosRepository.js';
import { movimientosRepository } from '../repositories/movimientosRepository.js';
import { transaccionesRepository } from '../repositories/transaccionesRepository.js';

export const solicitudesService = {
    async listRequests() {
        return solicitudesRepository.getAll();
    },

    async createRequest({ serviceId, date, time, message, requesterId }) {
        const srv = await serviciosRepository.findById(serviceId);
        if (!srv) return { ok: false, error: 'Servicio no encontrado.' };
        if (srv.status !== 'Activo') {
            return { ok: false, error: 'Este servicio se encuentra pausado o inactivo.' };
        }

        const requester = await usuariosRepository.findById(requesterId || 'u-max');
        if (!requester) return { ok: false, error: 'Usuario solicitante no encontrado.' };
        if (!requester.isActive) {
            return { ok: false, error: 'El usuario solicitante se encuentra inactivo.' };
        }
        if (srv.providerId === requester.id) {
            return {
                ok: false,
                error: 'No puedes solicitar un servicio publicado por ti mismo.',
            };
        }

        const cost = srv.creditsCost || 1.0;
        if (requester.credits < cost) {
            return {
                ok: false,
                error: `Créditos insuficientes (${requester.credits} h disponibles, se requieren ${cost} h). Realiza un intercambio previo para ganar horas.`,
            };
        }

        const db = await connectDB();
        let createdRequest = null;

        await db.withTransactionAsync(async () => {
            await usuariosRepository.updateCredits(requester.id, requester.credits - cost);
            await serviciosRepository.incrementSolicitudesCount(srv.id);

            createdRequest = await solicitudesRepository.create({
                id: `req-${Date.now()}`,
                serviceId: srv.id,
                serviceTitle: srv.shortTitle || srv.title,
                serviceFullTitle: srv.title,
                iconName: srv.iconName || 'book-open',
                iconColor: srv.iconColor || '#0284C7',
                bgColor: srv.bgColor || '#EFF6FF',
                requesterId: requester.id,
                requesterName: requester.name,
                providerId: srv.providerId,
                providerName: srv.providerName,
                providerCareer: srv.providerCareer,
                status: 'Pendiente',
                date: (date || '').trim() || '08/11/2026',
                time: (time || '').trim() || '14:00 - 15:00',
                message: (message || '').trim() || 'Solicitud de asesoría VAICTAM.',
                creditsCost: cost,
                frozenCredits: cost,
                rated: false,
            });

            await movimientosRepository.create({
                id: `mov-${Date.now()}`,
                userId: requester.id,
                amount: -cost,
                type: 'frozen',
                label: `-${cost} crédito${cost > 1 ? 's' : ''}`,
                description: `Retención: ${srv.shortTitle || srv.title}`,
                date: getTodayShort(),
            });
        });

        const updatedRequester = await usuariosRepository.findById(requester.id);
        return { ok: true, request: createdRequest, requester: updatedRequester || requester };
    },

    async acceptRequest(requestId) {
        const target = await solicitudesRepository.findById(requestId);
        if (!target || target.status !== 'Pendiente') return false;
        await solicitudesRepository.updateStatus(requestId, 'Aceptada');
        return true;
    },

    async rejectRequest(requestId) {
        const target = await solicitudesRepository.findById(requestId);
        if (!target || target.status !== 'Pendiente') return false;

        const db = await connectDB();
        const refund = target.frozenCredits || 0;
        const requester = await usuariosRepository.findById(target.requesterId);

        await db.withTransactionAsync(async () => {
            if (refund > 0 && requester) {
                await usuariosRepository.updateCredits(requester.id, requester.credits + refund);
                await movimientosRepository.create({
                    id: `mov-${Date.now()}`,
                    userId: requester.id,
                    amount: refund,
                    type: 'refund',
                    label: `+${refund} crédito${refund > 1 ? 's' : ''}`,
                    description: `Devolución por rechazo: ${target.serviceTitle}`,
                    date: getTodayShort(),
                });
            }

            await solicitudesRepository.updateStatus(requestId, 'Rechazada', 0);
            await transaccionesRepository.create({
                id: `TX-${Date.now().toString().slice(-6)}`,
                name: target.requesterName,
                email: requester?.email || 'alumno@upq.edu.mx',
                serviceTitle: target.serviceFullTitle || target.serviceTitle,
                credits: target.creditsCost,
                date: getTodayShort(),
                status: 'Cancelado',
            });
        });

        return true;
    },

    async cancelRequest(requestId) {
        const target = await solicitudesRepository.findById(requestId);
        if (!target || (target.status !== 'Pendiente' && target.status !== 'Aceptada')) {
            return false;
        }

        const db = await connectDB();
        const refund = target.frozenCredits || 0;
        const requester = await usuariosRepository.findById(target.requesterId);

        await db.withTransactionAsync(async () => {
            if (refund > 0 && requester) {
                await usuariosRepository.updateCredits(requester.id, requester.credits + refund);
                await movimientosRepository.create({
                    id: `mov-${Date.now()}`,
                    userId: requester.id,
                    amount: refund,
                    type: 'refund',
                    label: `+${refund} crédito${refund > 1 ? 's' : ''}`,
                    description: `Reembolso por cancelación: ${target.serviceTitle}`,
                    date: getTodayShort(),
                });
            }

            await solicitudesRepository.updateStatus(requestId, 'Cancelada', 0);
            await transaccionesRepository.create({
                id: `TX-${Date.now().toString().slice(-6)}`,
                name: target.requesterName,
                email: requester?.email || 'alumno@upq.edu.mx',
                serviceTitle: target.serviceFullTitle || target.serviceTitle,
                credits: target.creditsCost,
                date: getTodayShort(),
                status: 'Cancelado',
            });
        });

        return true;
    },

    async completeExchange(requestId) {
        const target = await solicitudesRepository.findById(requestId);
        if (!target || target.status === 'Completada') return false;

        const amount = target.frozenCredits || target.creditsCost || 1.0;
        const db = await connectDB();
        const provider = await usuariosRepository.findById(target.providerId);
        const requester = await usuariosRepository.findById(target.requesterId);

        await db.withTransactionAsync(async () => {
            if (provider) {
                await usuariosRepository.updateProviderCompletion(provider.id, {
                    credits: provider.credits + amount,
                    earnedCredits: (provider.earnedCredits || 0) + amount,
                    servicesCompleted: (provider.servicesCompleted || 0) + 1,
                });
            }
            if (requester) {
                await usuariosRepository.updateUsedCredits(
                    requester.id,
                    (requester.usedCredits || 0) + amount
                );
            }

            await solicitudesRepository.updateStatus(requestId, 'Completada', 0);

            await movimientosRepository.create({
                id: `mov-${Date.now()}`,
                userId: target.providerId,
                amount,
                type: 'earned',
                label: `+${amount} crédito${amount > 1 ? 's' : ''}`,
                description: `Intercambio completado: ${target.serviceTitle}`,
                date: getTodayShort(),
            });

            await transaccionesRepository.create({
                id: `TX-${Date.now().toString().slice(-6)}`,
                name: `${target.requesterName} → ${target.providerName}`,
                email: provider?.email || 'alumno@upq.edu.mx',
                serviceTitle: target.serviceFullTitle || target.serviceTitle,
                credits: amount,
                date: getTodayShort(),
                status: 'Completado',
            });
        });

        return true;
    },

    async submitRating(requestId, stars, comments) {
        if (!stars || stars < 1 || stars > 5) {
            return { ok: false, error: 'Selecciona entre 1 y 5 estrellas para calificar.' };
        }
        const target = await solicitudesRepository.findById(requestId);
        if (target?.rated) {
            return {
                ok: false,
                error: 'Este intercambio ya fue calificado anteriormente.',
            };
        }

        if (target) {
            const db = await connectDB();
            const srv = await serviciosRepository.findById(target.serviceId);
            const provider = await usuariosRepository.findById(target.providerId);

            await db.withTransactionAsync(async () => {
                await solicitudesRepository.markRated(requestId, stars, comments);

                if (srv) {
                    const total = (srv.reviewsCount || 0) + 1;
                    const avg = Number(
                        (((srv.rating || 4.5) * (srv.reviewsCount || 0) + stars) / total).toFixed(1)
                    );
                    await serviciosRepository.updateRating(srv.id, avg, total);
                }

                if (provider) {
                    const count = provider.servicesCompleted || 1;
                    const avg = Number(
                        (((provider.rating || 4.5) * count + stars) / (count + 1)).toFixed(1)
                    );
                    await usuariosRepository.updateRating(provider.id, avg);
                }
            });
        }

        return { ok: true };
    },
};
