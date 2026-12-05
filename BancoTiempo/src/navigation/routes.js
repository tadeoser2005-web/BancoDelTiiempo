const EXPO_ROUTES = Object.freeze({
    login: '/',
    Registro: '/register',
    splash: '/splash',
    home: '/(tabs)',
    profile: '/(tabs)/perfil',
    favorites: '/(tabs)/favoritos',
    explore: '/explorar',
    publish: '/publicar',
    serviceDetail: '/detalle-servicio',
    requests: '/solicitudes',
    requestDetail: '/detalle-solicitud',
    credits: '/creditos',
    editProfile: '/editar-perfil',
    rate: '/calificar',
    activeExchange: '/intercambio-activo',
    adminDashboard: '/admin',
    adminUsers: '/admin/usuarios',
    adminUserDetail: '/admin/usuario-detalle',
    adminServices: '/admin/servicios',
    adminCategorias: '/admin/categorias',
    adminReports: '/admin/reportes',
    adminTransactions: '/admin/transacciones',
    adminGenerateReport: '/admin/generar-reporte',
    adminReportPreview: '/admin/vista-previa',
});

export function getExpoRoute(screen) {
    const route = EXPO_ROUTES[screen];

    if (typeof route !== 'string') {
        throw new Error(`No existe una ruta de Expo para la pantalla "${screen}".`);
    }

    return route;
}

//archivo de rutas
