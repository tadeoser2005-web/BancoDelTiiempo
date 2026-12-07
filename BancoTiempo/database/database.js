//importamos sqlite
import * as SQLite from 'expo-sqlite';

//nombre del archivo donde se almacenara la bd
const DATABASE_NAME = 'vaictam.db';

//variable q conserva la promesa de conexion
//es para evitar abrir multiples conexiones
let dbPromise = null;
let initPromise = null;

//funcion para conectar con la bd
export async function connectDB() {
    //Si aun no existe una conexion la abrimos
    if (!dbPromise) {
        dbPromise = SQLite.openDatabaseAsync(DATABASE_NAME).catch((error) => {
            dbPromise = null;
            throw error;
        });
    }
    //esperamos a que la conexion este disponible
    return await dbPromise;
}

export function getTodayShort() {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yy = String(now.getFullYear()).slice(-2);
    return `${dd}/${mm}/${yy}`;
}

const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS usuarios (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    matricula TEXT,
    career TEXT,
    semester TEXT,
    phone TEXT DEFAULT '',
    bio TEXT DEFAULT '',
    role TEXT DEFAULT 'Usuario',
    is_admin INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    credits REAL DEFAULT 5.0,
    earned_credits REAL DEFAULT 5.0,
    used_credits REAL DEFAULT 0.0,
    rating REAL DEFAULT 5.0,
    services_completed INTEGER DEFAULT 0,
    member_since TEXT,
    skills_json TEXT DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS categorias (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    color_hex TEXT DEFAULT '#0084FF',
    color_bg TEXT DEFAULT '#EFF6FF',
    is_active INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS servicios (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    short_title TEXT,
    category TEXT NOT NULL,
    description TEXT,
    duration_label TEXT,
    duration_hours REAL DEFAULT 1.0,
    credits_cost REAL DEFAULT 1.0,
    availability TEXT,
    provider_id TEXT NOT NULL,
    provider_name TEXT,
    provider_career TEXT,
    provider_member_since TEXT,
    rating REAL DEFAULT 5.0,
    reviews_count INTEGER DEFAULT 0,
    solicitudes_count INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Activo',
    is_featured INTEGER DEFAULT 0,
    icon_type TEXT DEFAULT 'category',
    icon_name TEXT DEFAULT 'book-open',
    icon_color TEXT DEFAULT '#0084FF',
    bg_color TEXT DEFAULT '#EFF6FF',
    FOREIGN KEY (provider_id) REFERENCES usuarios(id)
  );

  CREATE TABLE IF NOT EXISTS solicitudes (
    id TEXT PRIMARY KEY,
    service_id TEXT NOT NULL,
    service_title TEXT,
    service_full_title TEXT,
    icon_name TEXT DEFAULT 'book-open',
    icon_color TEXT DEFAULT '#0284C7',
    bg_color TEXT DEFAULT '#EFF6FF',
    requester_id TEXT NOT NULL,
    requester_name TEXT,
    provider_id TEXT NOT NULL,
    provider_name TEXT,
    provider_career TEXT,
    status TEXT DEFAULT 'Pendiente',
    date TEXT,
    time TEXT,
    message TEXT,
    credits_cost REAL DEFAULT 1.0,
    frozen_credits REAL DEFAULT 0.0,
    rated INTEGER DEFAULT 0,
    rating_given INTEGER,
    rating_comment TEXT,
    FOREIGN KEY (service_id) REFERENCES servicios(id),
    FOREIGN KEY (requester_id) REFERENCES usuarios(id),
    FOREIGN KEY (provider_id) REFERENCES usuarios(id)
  );

  CREATE TABLE IF NOT EXISTS movimientos (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    amount REAL NOT NULL,
    type TEXT NOT NULL,
    label TEXT,
    description TEXT,
    date TEXT,
    FOREIGN KEY (user_id) REFERENCES usuarios(id)
  );

  CREATE TABLE IF NOT EXISTS transacciones (
    id TEXT PRIMARY KEY,
    name TEXT,
    email TEXT,
    service_title TEXT,
    credits REAL,
    date TEXT,
    status TEXT
  );

  CREATE TABLE IF NOT EXISTS favoritos (
    user_id TEXT NOT NULL,
    service_id TEXT NOT NULL,
    PRIMARY KEY (user_id, service_id),
    FOREIGN KEY (user_id) REFERENCES usuarios(id),
    FOREIGN KEY (service_id) REFERENCES servicios(id)
  );

  CREATE TABLE IF NOT EXISTS sesion (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`;

const SEED_USERS = [
    {
        id: 'u-max',
        name: 'Max Barreto',
        email: 'max@vaictam.upq.mx',
        password: 'password123',
        matricula: '122040101',
        career: 'Ing. en Tecnologías de la Información',
        semester: '7mo Cuatrimestre',
        phone: '442 384 9201',
        bio: 'Estudiante de ITI apasionado por el desarrollo móvil y las matemáticas.',
        role: 'Administrador',
        isAdmin: 1,
        isActive: 1,
        credits: 8.5,
        earnedCredits: 12.5,
        usedCredits: 4.0,
        rating: 4.7,
        servicesCompleted: 12,
        memberSince: '01/08/25',
        skills: ['Programación', 'Matemáticas', 'React Native', 'Álgebra Lineal'],
        favorites: ['srv-mat', 'srv-prog', 'srv-mec', 'srv-coc', 'srv-fis', 'srv-alg'],
    },
    {
        id: 'u-juan',
        name: 'Juan Ramirez',
        email: 'juan.ramirez@upq.edu.mx',
        password: 'password123',
        matricula: '122040112',
        career: 'ITI • 6to Cuatrimestre',
        semester: '6to Cuatrimestre',
        phone: '442 512 8830',
        bio: 'Tutor de matemáticas aplicadas y física universitaria.',
        role: 'Administrador',
        isAdmin: 1,
        isActive: 1,
        credits: 8.5,
        earnedCredits: 12.5,
        usedCredits: 4.0,
        rating: 4.2,
        servicesCompleted: 12,
        memberSince: '01/08/25',
        skills: ['Programación', 'Matemáticas', 'Física cuántica', 'Álgebra Lineal'],
        favorites: ['srv-mat', 'srv-prog'],
    },
    {
        id: 'u-ramiro',
        name: 'Ramiro Ramirez',
        email: 'ramiro@ramirez.com',
        password: 'password123',
        matricula: '122045678',
        career: 'Mecatrónica • 5to Cuatrimestre',
        semester: '5to Cuatrimestre',
        phone: '442 741 3390',
        bio: 'Asesorías de programación en Java, Python y C++.',
        role: 'Usuario',
        isAdmin: 0,
        isActive: 1,
        credits: 11.0,
        earnedCredits: 14.0,
        usedCredits: 3.0,
        rating: 4.6,
        servicesCompleted: 9,
        memberSince: '01/08/25',
        skills: ['Programación', 'Estructuras de Datos', 'C++'],
        favorites: ['srv-mat', 'srv-alg'],
    },
    {
        id: 'u-glenda',
        name: 'Glenda Barrera',
        email: 'gBarrera@gmail.com',
        password: 'password123',
        matricula: '122048910',
        career: 'Manufactura • 7mo Cuatrimestre',
        semester: '7mo Cuatrimestre',
        phone: '442 619 2044',
        bio: 'Diseño CAD y preparación práctica de alimentos saludables.',
        role: 'Usuario',
        isAdmin: 0,
        isActive: 1,
        credits: 9.5,
        earnedCredits: 11.5,
        usedCredits: 2.0,
        rating: 4.9,
        servicesCompleted: 14,
        memberSince: '12/09/25',
        skills: ['Cocina y Nutrición', 'Diseño CAD'],
        favorites: ['srv-prog'],
    },
    {
        id: 'u-jason',
        name: 'Jason Gomez',
        email: 'jasong@gomez.com',
        password: 'password123',
        matricula: '122041234',
        career: 'ITI • 4to Cuatrimestre',
        semester: '4to Cuatrimestre',
        phone: '442 908 1122',
        bio: 'Estudiante de ITI enfocado en cálculo y algoritmos.',
        role: 'Usuario',
        isAdmin: 0,
        isActive: 0,
        credits: 4.0,
        earnedCredits: 6.0,
        usedCredits: 2.0,
        rating: 4.4,
        servicesCompleted: 5,
        memberSince: '20/01/26',
        skills: ['Cálculo', 'Álgebra'],
        favorites: [],
    },
];

const SEED_CATEGORIES = [
    {
        id: 'cat-1',
        name: 'Programación',
        description: 'Desarrollo web, móvil, Python, Java y estructuras de datos.',
        colorHex: '#0084FF',
        colorBg: '#EFF6FF',
        isActive: 1,
    },
    {
        id: 'cat-2',
        name: 'Matemáticas',
        description: 'Cálculo diferencial, integral, álgebra lineal y probabilidad.',
        colorHex: '#10B981',
        colorBg: '#ECFDF5',
        isActive: 1,
    },
    {
        id: 'cat-3',
        name: 'Mecánica CLS',
        description: 'Mantenimiento automotriz, termodinámica y diseño CAD.',
        colorHex: '#EF4444',
        colorBg: '#FEF2F2',
        isActive: 1,
    },
    {
        id: 'cat-4',
        name: 'Cocina',
        description: 'Preparación de alimentos saludables y repostería estudiantil.',
        colorHex: '#F59E0B',
        colorBg: '#FFFBEB',
        isActive: 1,
    },
    {
        id: 'cat-5',
        name: 'Física Cuántica',
        description: 'Asesorías de física moderna, electromagnetismo y óptica.',
        colorHex: '#8B5CF6',
        colorBg: '#F5F3FF',
        isActive: 1,
    },
    {
        id: 'cat-6',
        name: 'Álgebra Lin',
        description: 'Matrices, vectores, espacios vectoriales y transformaciones.',
        colorHex: '#2563EB',
        colorBg: '#EFF6FF',
        isActive: 1,
    },
];

const SEED_SERVICES = [
    {
        id: 'srv-mat',
        title: 'Cálculo Diferencial e Integral',
        shortTitle: 'Matemáticas',
        category: 'Matemáticas',
        description:
            'Resolución guiada de derivadas, integrales definidas e indefinidas, límites y preparación para exámenes parciales UPQ.',
        durationLabel: '50 min',
        durationHours: 1.0,
        creditsCost: 1.0,
        availability: 'Mar-Vie 10:00 - 12:00',
        providerId: 'u-juan',
        providerName: 'Juan Ramirez',
        providerCareer: 'ITI • 6to Cuatrimestre',
        providerMemberSince: '01/08/25',
        rating: 4.0,
        reviewsCount: 15,
        solicitudesCount: 2,
        status: 'Activo',
        isFeatured: 1,
        iconType: 'math',
        iconName: 'calculator',
        iconColor: '#0284C7',
        bgColor: '#E0F2FE',
    },
    {
        id: 'srv-prog',
        title: 'Asesoría en Estructuras de Datos y Programación',
        shortTitle: 'Programación',
        category: 'Programación',
        description:
            'Asesoría personalizada para estudiantes de la UPQ. Revisión de ejercicios en Java, Python y C++. Explicación paso a paso de apuntadores, listas enlazadas, árboles binarios y recursividad.',
        durationLabel: '1 hora',
        durationHours: 1.0,
        creditsCost: 1.0,
        availability: 'Lun-Jue 14:00 - 18:00',
        providerId: 'u-ramiro',
        providerName: 'Ramiro Ramirez',
        providerCareer: 'Mecatrónica • 5to Cuatrimestre',
        providerMemberSince: '01/08/25',
        rating: 4.5,
        reviewsCount: 13,
        solicitudesCount: 3,
        status: 'Activo',
        isFeatured: 1,
        iconType: 'code',
        iconName: 'code-2',
        iconColor: '#38BDF8',
        bgColor: '#0F172A',
    },
    {
        id: 'srv-mec',
        title: 'Mecánica y Termodinámica Automotriz',
        shortTitle: 'Mécanica CLS',
        category: 'Mecánica CLS',
        description:
            'Apoyo práctico en análisis de motores, sistemas de transmisión, ciclos termodinámicos y diagnóstico básico.',
        durationLabel: '2 horas',
        durationHours: 2.0,
        creditsCost: 2.0,
        availability: 'Sábados 09:00 - 13:00',
        providerId: 'u-juan',
        providerName: 'Juan Ramirez',
        providerCareer: 'ITI • 6to Cuatrimestre',
        providerMemberSince: '01/08/25',
        rating: 4.8,
        reviewsCount: 9,
        solicitudesCount: 4,
        status: 'Activo',
        isFeatured: 1,
        iconType: 'mechanic',
        iconName: 'wrench',
        iconColor: '#DC2626',
        bgColor: '#FEF2F2',
    },
    {
        id: 'srv-coc',
        title: 'Técnicas Culinarias y Nutrición Estudiantil',
        shortTitle: 'Cocina',
        category: 'Cocina',
        description:
            'Aprende a preparar comidas rápidas, balanceadas y económicas para la semana universitaria.',
        durationLabel: '1 hora',
        durationHours: 1.0,
        creditsCost: 1.0,
        availability: 'Viernes 15:00 - 17:00',
        providerId: 'u-glenda',
        providerName: 'Glenda Barrera',
        providerCareer: 'Manufactura • 7mo Cuatrimestre',
        providerMemberSince: '12/09/25',
        rating: 4.9,
        reviewsCount: 21,
        solicitudesCount: 3,
        status: 'Activo',
        isFeatured: 0,
        iconType: 'cocina',
        iconName: 'utensils',
        iconColor: '#D97706',
        bgColor: '#FEF3C7',
    },
    {
        id: 'srv-fis',
        title: 'Física Cuántica y Ondulatoria',
        shortTitle: 'Física Cuántica',
        category: 'Física Cuántica',
        description:
            'Introducción a mecánica ondulatoria, ecuación de Schrödinger y problemas de electromagnetismo.',
        durationLabel: '1.5 horas',
        durationHours: 1.5,
        creditsCost: 1.5,
        availability: 'Previa cita',
        providerId: 'u-ramiro',
        providerName: 'Ramiro Ramirez',
        providerCareer: 'Mecatrónica • 5to Cuatrimestre',
        providerMemberSince: '01/08/25',
        rating: 4.2,
        reviewsCount: 6,
        solicitudesCount: 2,
        status: 'Pausado',
        isFeatured: 0,
        iconType: 'fisica',
        iconName: 'atom',
        iconColor: '#7C3AED',
        bgColor: '#F3E8FF',
    },
    {
        id: 'srv-alg',
        title: 'Álgebra Lineal y Matrices f(x) = 2x - 1',
        shortTitle: 'Álgebra Lin',
        category: 'Álgebra Lin',
        description:
            'Operaciones con matrices, determinantes, sistemas de ecuaciones lineales y espacios vectoriales.',
        durationLabel: '1 hora',
        durationHours: 1.0,
        creditsCost: 1.0,
        availability: 'Lun-Mié 16:00 - 18:00',
        providerId: 'u-glenda',
        providerName: 'Glenda Barrera',
        providerCareer: 'Manufactura • 7mo Cuatrimestre',
        providerMemberSince: '12/09/25',
        rating: 4.7,
        reviewsCount: 11,
        solicitudesCount: 1,
        status: 'Activo',
        isFeatured: 0,
        iconType: 'graph',
        iconName: 'trending-up',
        iconColor: '#2563EB',
        bgColor: '#EFF6FF',
    },
];

const SEED_REQUESTS = [
    {
        id: 'req-1',
        serviceId: 'srv-mat',
        serviceTitle: 'Matemáticas',
        serviceFullTitle: 'Cálculo Diferencial e Integral',
        iconName: 'calculator',
        iconColor: '#0284C7',
        bgColor: '#E0F2FE',
        requesterId: 'u-max',
        requesterName: 'Max Barreto',
        providerId: 'u-juan',
        providerName: 'Juan Ramirez',
        providerCareer: 'ITI • 6to Cuatrimestre',
        status: 'Pendiente',
        date: '06/11/2026',
        time: '10:00 - 11:00',
        message: 'Hola, necesito repasar integrales por partes para mi examen.',
        creditsCost: 1.0,
        frozenCredits: 1.0,
        rated: 0,
    },
    {
        id: 'req-2',
        serviceId: 'srv-prog',
        serviceTitle: 'Programación',
        serviceFullTitle: 'Asesoría en Estructuras de Datos',
        iconName: 'code-2',
        iconColor: '#38BDF8',
        bgColor: '#0F172A',
        requesterId: 'u-max',
        requesterName: 'Max Barreto',
        providerId: 'u-ramiro',
        providerName: 'Ramiro Ramirez',
        providerCareer: 'Mecatrónica • 5to Cuatrimestre',
        status: 'Aceptada',
        date: '04/11/2026',
        time: '14:00 - 15:00',
        message: 'Quiero tomar el servicio de listas enlazadas y árboles binarios.',
        creditsCost: 1.0,
        frozenCredits: 1.0,
        rated: 0,
    },
    {
        id: 'req-3',
        serviceId: 'srv-mec',
        serviceTitle: 'Mécanica CLS',
        serviceFullTitle: 'Mecánica y Termodinámica Automotriz',
        iconName: 'wrench',
        iconColor: '#DC2626',
        bgColor: '#FEF2F2',
        requesterId: 'u-max',
        requesterName: 'Max Barreto',
        providerId: 'u-juan',
        providerName: 'Juan Ramirez',
        providerCareer: 'ITI • 6to Cuatrimestre',
        status: 'Rechazada',
        date: '02/11/2026',
        time: '09:00 - 11:00',
        message: '¿Me puedes apoyar con el diagrama de ciclo Otto?',
        creditsCost: 2.0,
        frozenCredits: 0,
        rated: 0,
    },
    {
        id: 'req-4',
        serviceId: 'srv-prog',
        serviceTitle: 'Asesoría React Native',
        serviceFullTitle: 'Asesoría React Native y Expo',
        iconName: 'laptop',
        iconColor: '#0284C7',
        bgColor: '#E0F2FE',
        requesterId: 'u-glenda',
        requesterName: 'Glenda Barrera',
        providerId: 'u-max',
        providerName: 'Max Barreto',
        providerCareer: 'Ing. en Tecnologías de la Información',
        status: 'Pendiente',
        date: '07/11/2026',
        time: '16:00 - 17:00',
        message: 'Hola Max, ¿me ayudas a configurar Expo Router en mi app?',
        creditsCost: 1.0,
        frozenCredits: 1.0,
        rated: 0,
    },
    {
        id: 'req-5',
        serviceId: 'srv-alg',
        serviceTitle: 'Álgebra Lin',
        serviceFullTitle: 'Repaso de Matrices y Vectores',
        iconName: 'trending-up',
        iconColor: '#2563EB',
        bgColor: '#EFF6FF',
        requesterId: 'u-ramiro',
        requesterName: 'Ramiro Ramirez',
        providerId: 'u-max',
        providerName: 'Max Barreto',
        providerCareer: 'Ing. en Tecnologías de la Información',
        status: 'Aceptada',
        date: '05/11/2026',
        time: '12:00 - 13:00',
        message: 'Quisiera practicar valores y vectores propios.',
        creditsCost: 1.0,
        frozenCredits: 1.0,
        rated: 0,
    },
    {
        id: 'req-6',
        serviceId: 'srv-coc',
        serviceTitle: 'Cocina',
        serviceFullTitle: 'Técnicas Culinarias',
        iconName: 'utensils',
        iconColor: '#D97706',
        bgColor: '#FEF3C7',
        requesterId: 'u-ramiro',
        requesterName: 'Ramiro Ramirez',
        providerId: 'u-glenda',
        providerName: 'Glenda Barrera',
        providerCareer: 'Manufactura • 7mo Cuatrimestre',
        status: 'Pendiente',
        date: '08/11/2026',
        time: '15:00 - 16:00',
        message: 'Me interesa aprender recetas rápidas para la semana.',
        creditsCost: 1.0,
        frozenCredits: 1.0,
        rated: 0,
    },
];

const SEED_MOVEMENTS = [
    {
        id: 'mov-1',
        userId: 'u-max',
        amount: 1.0,
        type: 'earned',
        label: '+1 crédito',
        description: 'Servicio realizado: Tutoría Álgebra',
        date: '03/10/26',
    },
    {
        id: 'mov-2',
        userId: 'u-max',
        amount: -1.0,
        type: 'spent',
        label: '-1 crédito',
        description: 'Servicio solicitado: Programación',
        date: '04/10/26',
    },
    {
        id: 'mov-3',
        userId: 'u-max',
        amount: 2.0,
        type: 'earned',
        label: '+2 créditos',
        description: 'Servicio realizado: Taller React',
        date: '02/10/26',
    },
];

const SEED_TRANSACTIONS = [
    {
        id: 'TX-2026-001',
        name: 'Glenda Barrera',
        email: 'gBarrera@gmail.com',
        serviceTitle: 'Mecánica y Termodinámica Automotriz',
        credits: 2.0,
        date: '10/09/26',
        status: 'Cancelado',
    },
    {
        id: 'TX-2026-002',
        name: 'Jason Gomez',
        email: 'jasong@gomez.com',
        serviceTitle: 'Cálculo Diferencial e Integral',
        credits: 1.0,
        date: '04/08/26',
        status: 'Completado',
    },
    {
        id: 'TX-2026-003',
        name: 'Ramiro Ramirez',
        email: 'ramiro@ramirez.com',
        serviceTitle: 'Estructuras de Datos y Programación',
        credits: 1.0,
        date: '04/10/26',
        status: 'Completado',
    },
];

async function seedDatabaseIfEmpty(db) {
    const row = await db.getFirstAsync('SELECT COUNT(*) as total FROM usuarios');
    if (row && Number(row.total) > 0) {
        return;
    }

    await db.withTransactionAsync(async () => {
        for (const u of SEED_USERS) {
            await db.runAsync(
                `INSERT INTO usuarios (
          id, name, email, password, matricula, career, semester, phone, bio,
          role, is_admin, is_active, credits, earned_credits, used_credits,
          rating, services_completed, member_since, skills_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    u.id,
                    u.name,
                    u.email,
                    u.password,
                    u.matricula,
                    u.career,
                    u.semester,
                    u.phone,
                    u.bio,
                    u.role,
                    u.isAdmin,
                    u.isActive,
                    u.credits,
                    u.earnedCredits,
                    u.usedCredits,
                    u.rating,
                    u.servicesCompleted,
                    u.memberSince,
                    JSON.stringify(u.skills),
                ]
            );

            for (const favServiceId of u.favorites) {
                await db.runAsync(
                    'INSERT OR IGNORE INTO favoritos (user_id, service_id) VALUES (?, ?)',
                    [u.id, favServiceId]
                );
            }
        }

        for (const c of SEED_CATEGORIES) {
            await db.runAsync(
                `INSERT INTO categorias (id, name, description, color_hex, color_bg, is_active)
         VALUES (?, ?, ?, ?, ?, ?)`,
                [c.id, c.name, c.description, c.colorHex, c.colorBg, c.isActive]
            );
        }

        for (const s of SEED_SERVICES) {
            await db.runAsync(
                `INSERT INTO servicios (
          id, title, short_title, category, description, duration_label,
          duration_hours, credits_cost, availability, provider_id, provider_name,
          provider_career, provider_member_since, rating, reviews_count,
          solicitudes_count, status, is_featured, icon_type, icon_name,
          icon_color, bg_color
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    s.id,
                    s.title,
                    s.shortTitle,
                    s.category,
                    s.description,
                    s.durationLabel,
                    s.durationHours,
                    s.creditsCost,
                    s.availability,
                    s.providerId,
                    s.providerName,
                    s.providerCareer,
                    s.providerMemberSince,
                    s.rating,
                    s.reviewsCount,
                    s.solicitudesCount,
                    s.status,
                    s.isFeatured,
                    s.iconType,
                    s.iconName,
                    s.iconColor,
                    s.bgColor,
                ]
            );
        }

        for (const r of SEED_REQUESTS) {
            await db.runAsync(
                `INSERT INTO solicitudes (
          id, service_id, service_title, service_full_title, icon_name,
          icon_color, bg_color, requester_id, requester_name, provider_id,
          provider_name, provider_career, status, date, time, message,
          credits_cost, frozen_credits, rated
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    r.id,
                    r.serviceId,
                    r.serviceTitle,
                    r.serviceFullTitle,
                    r.iconName,
                    r.iconColor,
                    r.bgColor,
                    r.requesterId,
                    r.requesterName,
                    r.providerId,
                    r.providerName,
                    r.providerCareer,
                    r.status,
                    r.date,
                    r.time,
                    r.message,
                    r.creditsCost,
                    r.frozenCredits,
                    r.rated,
                ]
            );
        }

        for (const m of SEED_MOVEMENTS) {
            await db.runAsync(
                `INSERT INTO movimientos (id, user_id, amount, type, label, description, date)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [m.id, m.userId, m.amount, m.type, m.label, m.description, m.date]
            );
        }

        for (const t of SEED_TRANSACTIONS) {
            await db.runAsync(
                `INSERT INTO transacciones (id, name, email, service_title, credits, date, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [t.id, t.name, t.email, t.serviceTitle, t.credits, t.date, t.status]
            );
        }
    });
}

//funcion para inicializar la bd
export async function inicializarDB() {
    if (!initPromise) {
        initPromise = (async () => {
            try {
                //obtener la conexion con SQLite
                const db = await connectDB();

                //creamos las tablas
                await db.execAsync(SCHEMA_SQL);

                //cargamos los datos iniciales si la bd esta vacia
                await seedDatabaseIfEmpty(db);

                //devolvemos la conexion para poder usarla en otras funciones
                return db;
            } catch (error) {
                initPromise = null;
                throw error;
            }
        })();
    }
    return initPromise;
}

export async function persistAppSnapshot(snapshot) {
    const db = await inicializarDB();

    await db.withTransactionAsync(async () => {
        await db.execAsync(`
            DELETE FROM favoritos;
            DELETE FROM solicitudes;
            DELETE FROM movimientos;
            DELETE FROM servicios;
            DELETE FROM transacciones;
            DELETE FROM categorias;
            DELETE FROM usuarios;
            DELETE FROM sesion;
        `);

        for (const user of snapshot.users) {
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
                    user.password || '',
                    user.matricula || '',
                    user.career || '',
                    user.semester || '',
                    user.phone || '',
                    user.bio || '',
                    user.role || (user.isAdmin ? 'Administrador' : 'Usuario'),
                    user.isAdmin ? 1 : 0,
                    user.isActive !== false ? 1 : 0,
                    Number(user.credits ?? 0),
                    Number(user.earnedCredits ?? 0),
                    Number(user.usedCredits ?? 0),
                    Number(user.rating ?? 5),
                    Number(user.servicesCompleted ?? 0),
                    user.memberSince || '',
                    JSON.stringify(user.skills || []),
                ]
            );
        }

        for (const category of snapshot.categories) {
            await db.runAsync(
                `INSERT INTO categorias (
                    id, name, description, color_hex, color_bg, is_active
                ) VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    category.id,
                    category.name,
                    category.description || '',
                    category.colorHex || '#0084FF',
                    category.colorBg || '#EFF6FF',
                    category.isActive !== false ? 1 : 0,
                ]
            );
        }

        for (const service of snapshot.services) {
            await db.runAsync(
                `INSERT INTO servicios (
                    id, title, short_title, category, description, duration_label,
                    duration_hours, credits_cost, availability, provider_id, provider_name,
                    provider_career, provider_member_since, rating, reviews_count,
                    solicitudes_count, status, is_featured, icon_type, icon_name,
                    icon_color, bg_color
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    service.id,
                    service.title,
                    service.shortTitle || service.title,
                    service.category,
                    service.description || '',
                    service.durationLabel || '',
                    Number(service.durationHours ?? 1),
                    Number(service.creditsCost ?? 1),
                    service.availability || '',
                    service.providerId,
                    service.providerName || '',
                    service.providerCareer || '',
                    service.providerMemberSince || '',
                    Number(service.rating ?? 5),
                    Number(service.reviewsCount ?? 0),
                    Number(service.solicitudesCount ?? 0),
                    service.status || 'Activo',
                    service.isFeatured ? 1 : 0,
                    service.iconType || 'category',
                    service.iconName || 'book-open',
                    service.iconColor || '#0084FF',
                    service.bgColor || '#EFF6FF',
                ]
            );
        }

        for (const user of snapshot.users) {
            for (const serviceId of user.favorites || []) {
                await db.runAsync(
                    'INSERT INTO favoritos (user_id, service_id) VALUES (?, ?)',
                    [user.id, serviceId]
                );
            }
        }

        for (const request of snapshot.requests) {
            await db.runAsync(
                `INSERT INTO solicitudes (
                    id, service_id, service_title, service_full_title, icon_name,
                    icon_color, bg_color, requester_id, requester_name, provider_id,
                    provider_name, provider_career, status, date, time, message,
                    credits_cost, frozen_credits, rated, rating_given, rating_comment
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    request.id,
                    request.serviceId,
                    request.serviceTitle || '',
                    request.serviceFullTitle || '',
                    request.iconName || 'book-open',
                    request.iconColor || '#0284C7',
                    request.bgColor || '#EFF6FF',
                    request.requesterId,
                    request.requesterName || '',
                    request.providerId,
                    request.providerName || '',
                    request.providerCareer || '',
                    request.status || 'Pendiente',
                    request.date || '',
                    request.time || '',
                    request.message || '',
                    Number(request.creditsCost ?? 1),
                    Number(request.frozenCredits ?? 0),
                    request.rated ? 1 : 0,
                    request.ratingGiven ?? null,
                    request.ratingComment || null,
                ]
            );
        }

        for (const movement of snapshot.movements) {
            await db.runAsync(
                `INSERT INTO movimientos (id, user_id, amount, type, label, description, date)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    movement.id,
                    movement.userId,
                    Number(movement.amount ?? 0),
                    movement.type,
                    movement.label || '',
                    movement.description || '',
                    movement.date || '',
                ]
            );
        }

        for (const transaction of snapshot.transactions) {
            await db.runAsync(
                `INSERT INTO transacciones (id, name, email, service_title, credits, date, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    transaction.id,
                    transaction.name || '',
                    transaction.email || '',
                    transaction.serviceTitle || '',
                    Number(transaction.credits ?? 0),
                    transaction.date || '',
                    transaction.status || '',
                ]
            );
        }

        if (snapshot.currentUserId) {
            await db.runAsync(
                "INSERT INTO sesion (key, value) VALUES ('current_user_id', ?)",
                [snapshot.currentUserId]
            );
        }
    });
}
