import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { inicializarDB, persistAppSnapshot } from '../database/database.js';
import { categoriasRepository } from '../repositories/categoriasRepository.jsx';
import { movimientosRepository } from '../repositories/movimientosRepository.jsx';
import { serviciosRepository } from '../repositories/serviciosRepository.jsx';
import { solicitudesRepository } from '../repositories/solicitudesRepository.jsx';
import { transaccionesRepository } from '../repositories/transaccionesRepository.jsx';
import { usuariosRepository } from '../repositories/usuariosRepository.jsx';

const INITIAL_USERS = [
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
    isAdmin: true,
    isActive: true,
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
    isAdmin: true,
    isActive: true,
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
    isAdmin: false,
    isActive: true,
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
    isAdmin: false,
    isActive: true,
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
    isAdmin: false,
    isActive: false,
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

const INITIAL_CATEGORIES = [
  {
    id: 'cat-1',
    name: 'Programación',
    description: 'Desarrollo web, móvil, Python, Java y estructuras de datos.',
    colorHex: '#0084FF',
    colorBg: '#EFF6FF',
    isActive: true,
  },
  {
    id: 'cat-2',
    name: 'Matemáticas',
    description: 'Cálculo diferencial, integral, álgebra lineal y probabilidad.',
    colorHex: '#10B981',
    colorBg: '#ECFDF5',
    isActive: true,
  },
  {
    id: 'cat-3',
    name: 'Mecánica CLS',
    description: 'Mantenimiento automotriz, termodinámica y diseño CAD.',
    colorHex: '#EF4444',
    colorBg: '#FEF2F2',
    isActive: true,
  },
  {
    id: 'cat-4',
    name: 'Cocina',
    description: 'Preparación de alimentos saludables y repostería estudiantil.',
    colorHex: '#F59E0B',
    colorBg: '#FFFBEB',
    isActive: true,
  },
  {
    id: 'cat-5',
    name: 'Física Cuántica',
    description: 'Asesorías de física moderna, electromagnetismo y óptica.',
    colorHex: '#8B5CF6',
    colorBg: '#F5F3FF',
    isActive: true,
  },
  {
    id: 'cat-6',
    name: 'Álgebra Lin',
    description: 'Matrices, vectores, espacios vectoriales y transformaciones.',
    colorHex: '#2563EB',
    colorBg: '#EFF6FF',
    isActive: true,
  },
];

const INITIAL_SERVICES = [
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
    isFeatured: true,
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
    isFeatured: true,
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
    isFeatured: true,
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
    isFeatured: false,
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
    isFeatured: false,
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
    isFeatured: false,
    iconType: 'graph',
    iconName: 'trending-up',
    iconColor: '#2563EB',
    bgColor: '#EFF6FF',
  },
];

const INITIAL_REQUESTS = [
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
    rated: false,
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
    rated: false,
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
    rated: false,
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
    rated: false,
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
    rated: false,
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
    rated: false,
  },
];

const INITIAL_MOVEMENTS = [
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

const INITIAL_TRANSACTIONS = [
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

function getTodayShort() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yy = String(now.getFullYear()).slice(-2);
  return `${dd}/${mm}/${yy}`;
}

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [movements, setMovements] = useState(INITIAL_MOVEMENTS);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [databaseStatus, setDatabaseStatus] = useState('loading');
  const [databaseError, setDatabaseError] = useState('');
  const [retryAttempt, setRetryAttempt] = useState(0);
  const persistQueue = useRef(Promise.resolve());
  const lastSavedSnapshot = useRef(null);
  const databaseReady = useRef(false);

  useEffect(() => {
    let active = true;

    async function loadDatabase() {
      databaseReady.current = false;

      try {
        await inicializarDB();
        const [loadedUsers, loadedCategories, loadedServices, loadedRequests, loadedMovements, loadedTransactions, savedUserId] =
          await Promise.all([
            usuariosRepository.getAll(),
            categoriasRepository.getAll(),
            serviciosRepository.getAll(),
            solicitudesRepository.getAll(),
            movimientosRepository.getAll(),
            transaccionesRepository.getAll(),
            usuariosRepository.getSessionUserId(),
          ]);

        if (!active) return;

        const restoredUserId = loadedUsers.some(
          (user) => user.id === savedUserId && user.isActive
        )
          ? savedUserId
          : null;

        setUsers(loadedUsers);
        setCategories(loadedCategories);
        setServices(loadedServices);
        setRequests(loadedRequests);
        setMovements(loadedMovements);
        setTransactions(loadedTransactions);
        setCurrentUserId(restoredUserId);

        lastSavedSnapshot.current = JSON.stringify({
          users: loadedUsers,
          categories: loadedCategories,
          services: loadedServices,
          requests: loadedRequests,
          movements: loadedMovements,
          transactions: loadedTransactions,
          currentUserId: restoredUserId,
        });
        databaseReady.current = true;
        setDatabaseStatus('ready');
      } catch (error) {
        console.error('No se pudo inicializar SQLite:', error);
        if (!active) return;
        setDatabaseError(error instanceof Error ? error.message : String(error));
        setDatabaseStatus('error');
      }
    }

    void loadDatabase();
    return () => {
      active = false;
    };
  }, [retryAttempt]);

  useEffect(() => {
    if (!databaseReady.current) return;

    const snapshot = {
      users,
      categories,
      services,
      requests,
      movements,
      transactions,
      currentUserId,
    };
    const serializedSnapshot = JSON.stringify(snapshot);
    if (serializedSnapshot === lastSavedSnapshot.current) return;

    persistQueue.current = persistQueue.current
      .catch(() => {})
      .then(async () => {
        await persistAppSnapshot(snapshot);
        lastSavedSnapshot.current = serializedSnapshot;
        setDatabaseError('');
      })
      .catch((error) => {
        console.error('No se pudieron guardar los cambios en SQLite:', error);
        setDatabaseError(
          `No se guardaron los últimos cambios en la base de datos: ${
            error instanceof Error ? error.message : String(error)
          }`
        );
      });
  }, [users, categories, services, requests, movements, transactions, currentUserId]);

  const [selectedServiceId, setSelectedServiceId] = useState('srv-prog');
  const [selectedRequestId, setSelectedRequestId] = useState('req-2');
  const [activeExchangeId, setActiveExchangeId] = useState('req-2');
  const [selectedAdminUserId, setSelectedAdminUserId] = useState('u-ramiro');
  const [actingOnBehalfOfUserId, setActingOnBehalfOfUserId] = useState(null);

  const [reportConfig, setReportConfig] = useState({
    period: '1er Parcial 2026',
    reportType: 'Actividad y Créditos',
    format: 'PDF Ejecutivo',
    includeCharts: true,
    includeAudit: true,
    folio: 'REP-2026-004',
  });

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || null,
    [users, currentUserId]
  );

  const actingUser = useMemo(
    () => users.find((u) => u.id === actingOnBehalfOfUserId) || null,
    [users, actingOnBehalfOfUserId]
  );

  // AUTH: RF-06, RF-07, R10, R11, R13
  const login = (emailInput, passwordInput) => {
    const cleanEmail = (emailInput || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, error: 'Por favor ingresa un correo electrónico válido con @.' };
    }
    if (!passwordInput) {
      return { ok: false, error: 'Por favor ingresa tu contraseña.' };
    }
    const matched = users.find((u) => u.email.toLowerCase() === cleanEmail);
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
    setCurrentUserId(matched.id);
    setActingOnBehalfOfUserId(null);
    return { ok: true, user: matched };
  };

  // REGISTER: RF-08, RF-09, RF-10, R10, R12
  const register = (data) => {
    const cleanEmail = (data.email || '').trim().toLowerCase();
    if (!cleanEmail.includes('@')) {
      return { ok: false, error: 'Por favor ingresa un correo institucional válido con @.' };
    }
    const exists = users.some((u) => u.email.toLowerCase() === cleanEmail);
    if (exists) {
      return {
        ok: false,
        error: 'Ya existe una cuenta registrada con ese correo electrónico.',
      };
    }

    const newId = `u-${Date.now()}`;
    const newUser = {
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
      memberSince: getTodayShort(),
      skills: ['Tutorías UPQ'],
      favorites: [],
    };

    setUsers((prev) => [newUser, ...prev]);
    setMovements((prev) => [
      {
        id: `mov-${Date.now()}`,
        userId: newId,
        amount: 5.0,
        type: 'earned',
        label: '+5 créditos',
        description: 'Bono inicial de bienvenida',
        date: getTodayShort(),
      },
      ...prev,
    ]);
    setCurrentUserId(newId);
    setActingOnBehalfOfUserId(null);
    return { ok: true, user: newUser };
  };

  // LOGOUT: RF-63
  const logout = () => {
    setCurrentUserId(null);
    setActingOnBehalfOfUserId(null);
  };

  // PROFILE: RF-60, RF-61
  const updateProfile = (updatedData) => {
    if (!currentUserId) return;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUserId
          ? {
              ...u,
              name: updatedData.fullName ?? u.name,
              email: updatedData.email ?? u.email,
              career: updatedData.career ?? u.career,
              semester: updatedData.semester ?? u.semester,
              phone: updatedData.phone ?? u.phone,
              bio: updatedData.bio ?? u.bio,
              skills: updatedData.skills ?? u.skills,
            }
          : u
      )
    );
  };

  // FAVORITES: RF-29, RF-64..68
  const toggleFavorite = (serviceId) => {
    const targetId = currentUserId || 'u-max';
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== targetId) return u;
        const has = (u.favorites || []).includes(serviceId);
        return {
          ...u,
          favorites: has
            ? u.favorites.filter((id) => id !== serviceId)
            : [...(u.favorites || []), serviceId],
        };
      })
    );
  };

  const CATEGORY_ICON_MAP = {
    Programación: 'code-2',
    Matemáticas: 'calculator',
    'Mecánica CLS': 'wrench',
    Cocina: 'utensils',
    'Física Cuántica': 'atom',
    'Álgebra Lin': 'trending-up',
  };

  const addService = (input) => {
    if (
      !input?.title?.trim() ||
      !input.category ||
      !input.description?.trim() ||
      !input.availability?.trim()
    ) {
      return { ok: false, error: 'Completa todos los campos para publicar el servicio.' };
    }

    const provider = currentUser;
    if (!provider || !provider.isActive) {
      return { ok: false, error: 'Inicia sesión con una cuenta activa para publicar.' };
    }

    const catObj = categories.find((c) => c.name === input.category);
    const durationHours = Number(input.durationHours) || 1.0;
    const newSrv = {
      id: `srv-${Date.now()}`,
      title: input.title.trim(),
      shortTitle: input.title.trim(),
      category: input.category,
      description: input.description.trim(),
      durationLabel: input.durationLabel,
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
    };
    setServices((prev) => [newSrv, ...prev]);
    return { ok: true, service: newSrv };
  };

  const toggleOwnServiceStatus = (serviceId) => {
    const target = services.find((service) => service.id === serviceId);
    if (!target) return { ok: false, error: 'Servicio no encontrado.' };
    if (target.providerId !== currentUserId) {
      return { ok: false, error: 'Solo puedes pausar o reactivar tus propios servicios.' };
    }
    if (target.status === 'Inactivo') {
      return { ok: false, error: 'Este servicio fue dado de baja y no se puede reactivar.' };
    }

    const status = target.status === 'Activo' ? 'Pausado' : 'Activo';
    setServices((prev) =>
      prev.map((service) => (service.id === serviceId ? { ...service, status } : service))
    );
    return { ok: true, status };
  };

  // CREATE REQUEST: RF-28, RF-79, R2, R3
  const createRequest = ({ serviceId, date, time, message, requesterOverrideId }) => {
    const srv = services.find((s) => s.id === serviceId);
    if (!srv) return { ok: false, error: 'Servicio no encontrado.' };
    if (srv.status !== 'Activo') {
      return { ok: false, error: 'Este servicio se encuentra pausado o inactivo.' };
    }

    const reqUserId = requesterOverrideId || actingOnBehalfOfUserId || currentUserId || 'u-max';
    const requester = users.find((u) => u.id === reqUserId);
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

    // Freeze credits (R3)
    setUsers((prev) =>
      prev.map((u) =>
        u.id === requester.id
          ? { ...u, credits: Number((u.credits - cost).toFixed(2)) }
          : u
      )
    );

    setServices((prev) =>
      prev.map((s) =>
        s.id === srv.id ? { ...s, solicitudesCount: (s.solicitudesCount || 0) + 1 } : s
      )
    );

    const newReq = {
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
    };

    setRequests((prev) => [newReq, ...prev]);
    setMovements((prev) => [
      {
        id: `mov-${Date.now()}`,
        userId: requester.id,
        amount: -cost,
        type: 'frozen',
        label: `-${cost} crédito${cost > 1 ? 's' : ''}`,
        description: `Retención: ${srv.shortTitle || srv.title}`,
        date: getTodayShort(),
      },
      ...prev,
    ]);
    setSelectedRequestId(newReq.id);
    if (actingOnBehalfOfUserId) setActingOnBehalfOfUserId(null);

    return { ok: true, request: newReq, requester };
  };

  // ACCEPT REQUEST: R4, RF-38
  const acceptRequest = (requestId) => {
    const target = requests.find((r) => r.id === requestId);
    if (!target || target.status !== 'Pendiente') return false;
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'Aceptada' } : r))
    );
    setActiveExchangeId(requestId);
    return true;
  };

  // REJECT REQUEST: R5, RF-39, R15
  const rejectRequest = (requestId) => {
    const target = requests.find((r) => r.id === requestId);
    if (!target || target.status !== 'Pendiente') return false;
    const refund = target.frozenCredits || 0;
    if (refund > 0) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === target.requesterId
            ? { ...u, credits: Number((u.credits + refund).toFixed(2)) }
            : u
        )
      );
      setMovements((prev) => [
        {
          id: `mov-${Date.now()}`,
          userId: target.requesterId,
          amount: refund,
          type: 'refund',
          label: `+${refund} crédito${refund > 1 ? 's' : ''}`,
          description: `Devolución por rechazo: ${target.serviceTitle}`,
          date: getTodayShort(),
        },
        ...prev,
      ]);
    }
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, status: 'Rechazada', frozenCredits: 0 } : r
      )
    );
    setTransactions((prev) => [
      {
        id: `TX-${Date.now().toString().slice(-6)}`,
        name: target.requesterName,
        email:
          users.find((u) => u.id === target.requesterId)?.email || 'alumno@upq.edu.mx',
        serviceTitle: target.serviceFullTitle || target.serviceTitle,
        credits: target.creditsCost,
        date: getTodayShort(),
        status: 'Cancelado',
      },
      ...prev,
    ]);
    return true;
  };

  // CANCEL REQUEST: R7, RF-40, R15
  const cancelRequest = (requestId) => {
    const target = requests.find((r) => r.id === requestId);
    if (!target || (target.status !== 'Pendiente' && target.status !== 'Aceptada')) {
      return false;
    }
    const refund = target.frozenCredits || 0;
    if (refund > 0) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === target.requesterId
            ? { ...u, credits: Number((u.credits + refund).toFixed(2)) }
            : u
        )
      );
      setMovements((prev) => [
        {
          id: `mov-${Date.now()}`,
          userId: target.requesterId,
          amount: refund,
          type: 'refund',
          label: `+${refund} crédito${refund > 1 ? 's' : ''}`,
          description: `Reembolso por cancelación: ${target.serviceTitle}`,
          date: getTodayShort(),
        },
        ...prev,
      ]);
    }
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, status: 'Cancelada', frozenCredits: 0 } : r
      )
    );
    setTransactions((prev) => [
      {
        id: `TX-${Date.now().toString().slice(-6)}`,
        name: target.requesterName,
        email:
          users.find((u) => u.id === target.requesterId)?.email || 'alumno@upq.edu.mx',
        serviceTitle: target.serviceFullTitle || target.serviceTitle,
        credits: target.creditsCost,
        date: getTodayShort(),
        status: 'Cancelado',
      },
      ...prev,
    ]);
    return true;
  };

  // COMPLETE EXCHANGE: R6, R8, R15, RF-42..47
  const completeExchange = (requestId) => {
    const target = requests.find((r) => r.id === requestId);
    if (!target || target.status === 'Completada') return false;
    const amount = target.frozenCredits || target.creditsCost || 1.0;

    // Transfer frozen credits to provider & update stats
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === target.providerId) {
          return {
            ...u,
            credits: Number((u.credits + amount).toFixed(2)),
            earnedCredits: Number(((u.earnedCredits || 0) + amount).toFixed(2)),
            servicesCompleted: (u.servicesCompleted || 0) + 1,
          };
        }
        if (u.id === target.requesterId) {
          return {
            ...u,
            usedCredits: Number(((u.usedCredits || 0) + amount).toFixed(2)),
          };
        }
        return u;
      })
    );

    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, status: 'Completada', frozenCredits: 0 } : r
      )
    );

    setMovements((prev) => [
      {
        id: `mov-${Date.now()}`,
        userId: target.providerId,
        amount,
        type: 'earned',
        label: `+${amount} crédito${amount > 1 ? 's' : ''}`,
        description: `Intercambio completado: ${target.serviceTitle}`,
        date: getTodayShort(),
      },
      ...prev,
    ]);

    setTransactions((prev) => [
      {
        id: `TX-${Date.now().toString().slice(-6)}`,
        name: `${target.requesterName} → ${target.providerName}`,
        email:
          users.find((u) => u.id === target.providerId)?.email || 'alumno@upq.edu.mx',
        serviceTitle: target.serviceFullTitle || target.serviceTitle,
        credits: amount,
        date: getTodayShort(),
        status: 'Completado',
      },
      ...prev,
    ]);

    setActiveExchangeId(requestId);
    return true;
  };

  // RATE SERVICE: R14, RF-48..52
  const submitRating = (requestId, stars, comments) => {
    if (!stars || stars < 1 || stars > 5) {
      return { ok: false, error: 'Selecciona entre 1 y 5 estrellas para calificar.' };
    }
    const target = requests.find((r) => r.id === requestId);
    if (target?.rated) {
      return {
        ok: false,
        error: 'Este intercambio ya fue calificado anteriormente.',
      };
    }

    if (target) {
      setRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? { ...r, rated: true, ratingGiven: stars, ratingComment: comments }
            : r
        )
      );
      setServices((prev) =>
        prev.map((s) => {
          if (s.id !== target.serviceId) return s;
          const total = (s.reviewsCount || 0) + 1;
          const avg = Number(
            (((s.rating || 4.5) * (s.reviewsCount || 0) + stars) / total).toFixed(1)
          );
          return { ...s, rating: avg, reviewsCount: total };
        })
      );
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== target.providerId) return u;
          const count = (u.servicesCompleted || 1);
          const avg = Number((((u.rating || 4.5) * count + stars) / (count + 1)).toFixed(1));
          return { ...u, rating: avg };
        })
      );
    }

    return { ok: true };
  };

  // ADMIN USER MANAGEMENT: RF-75..84, R13
  const adminToggleUserRole = (userId) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        const nextAdmin = !u.isAdmin;
        return {
          ...u,
          isAdmin: nextAdmin,
          role: nextAdmin ? 'Administrador' : 'Usuario',
        };
      })
    );
  };

  const adminToggleUserActive = (userId) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u))
    );
  };

  const adminDeactivateUser = (userId) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isActive: false } : u))
    );
  };

  const adminSaveUser = (userData) => {
    const cleanEmail = (userData.email || '').trim().toLowerCase();
    if (!userData.name?.trim()) {
      return { ok: false, error: 'El nombre completo es obligatorio.' };
    }
    if (!cleanEmail.includes('@')) {
      return { ok: false, error: 'Ingresa un correo electrónico válido con @.' };
    }
    const creditsNum = Number(userData.credits);
    if (Number.isNaN(creditsNum) || creditsNum < 0) {
      return { ok: false, error: 'Los créditos deben ser un número válido mayor o igual a 0.' };
    }

    if (userData.id && users.some((u) => u.id === userData.id)) {
      const duplicate = users.some(
        (u) => u.id !== userData.id && u.email.toLowerCase() === cleanEmail
      );
      if (duplicate) {
        return { ok: false, error: 'Otro usuario ya utiliza ese correo electrónico.' };
      }
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userData.id
            ? {
                ...u,
                name: userData.name.trim(),
                email: userData.email.trim(),
                matricula: userData.matricula?.trim() || u.matricula,
                career: userData.career?.trim() || u.career,
                isAdmin: Boolean(userData.isAdmin),
                role: userData.isAdmin ? 'Administrador' : 'Usuario',
                isActive: Boolean(userData.isActive),
                credits: Number(creditsNum.toFixed(2)),
              }
            : u
        )
      );
      return { ok: true, isNew: false };
    }

    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'Ya existe un usuario con ese correo electrónico.' };
    }

    const newId = `u-${Date.now()}`;
    const created = {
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
      favorites: [],
    };
    setUsers((prev) => [created, ...prev]);
    setSelectedAdminUserId(newId);
    return { ok: true, isNew: true, user: created };
  };

  // ADMIN SERVICES (GesServ): R13
  const adminToggleServiceStatus = (serviceId) => {
    setServices((prev) =>
      prev.map((s) => {
        if (s.id !== serviceId || s.status === 'Inactivo') return s;
        return { ...s, status: s.status === 'Activo' ? 'Pausado' : 'Activo' };
      })
    );
  };

  const adminDeactivateService = (serviceId) => {
    setServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, status: 'Inactivo' } : s))
    );
  };

  // ADMIN CATEGORIES
  const adminAddCategory = (cat) => {
    if (!cat.name?.trim() || !cat.description?.trim()) {
      return { ok: false, error: 'Nombre y descripción de categoría son obligatorios.' };
    }
    const newCat = {
      id: `cat-${Date.now()}`,
      name: cat.name.trim(),
      description: cat.description.trim(),
      colorHex: cat.colorHex || '#0084FF',
      colorBg: cat.colorBg || '#EFF6FF',
      isActive: cat.isActive !== false,
    };
    setCategories((prev) => [newCat, ...prev]);
    return { ok: true, category: newCat };
  };

  const adminToggleCategory = (catId) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === catId ? { ...c, isActive: !c.isActive } : c))
    );
  };

  const value = {
    users,
    currentUser,
    currentUserId,
    categories,
    services,
    requests,
    movements,
    transactions,
    selectedServiceId,
    setSelectedServiceId,
    selectedRequestId,
    setSelectedRequestId,
    activeExchangeId,
    setActiveExchangeId,
    selectedAdminUserId,
    setSelectedAdminUserId,
    actingOnBehalfOfUserId,
    setActingOnBehalfOfUserId,
    actingUser,
    reportConfig,
    setReportConfig,
    login,
    register,
    logout,
    updateProfile,
    toggleFavorite,
    addService,
    toggleOwnServiceStatus,
    createRequest,
    acceptRequest,
    rejectRequest,
    cancelRequest,
    completeExchange,
    submitRating,
    adminToggleUserRole,
    adminToggleUserActive,
    adminDeactivateUser,
    adminSaveUser,
    adminToggleServiceStatus,
    adminDeactivateService,
    adminAddCategory,
    adminToggleCategory,
  };

  return (
    <AppContext.Provider value={value}>
      {databaseStatus === 'loading' ? (
        <View style={databaseStyles.statusScreen}>
          <ActivityIndicator size="large" color="#0084FF" />
          <Text style={databaseStyles.statusText}>Conectando con la base de datos...</Text>
        </View>
      ) : databaseStatus === 'error' ? (
        <View style={databaseStyles.statusScreen}>
          <Text style={databaseStyles.errorTitle}>No se pudo abrir la base de datos</Text>
          <Text style={databaseStyles.errorText}>{databaseError}</Text>
          <Text
            accessibilityRole="button"
            onPress={() => {
              setDatabaseStatus('loading');
              setDatabaseError('');
              setRetryAttempt((attempt) => attempt + 1);
            }}
            style={databaseStyles.retryButton}
          >
            Reintentar
          </Text>
        </View>
      ) : (
        <View style={databaseStyles.appContainer}>
          {children}
          {databaseError ? (
            <View style={databaseStyles.warningBanner}>
              <Text style={databaseStyles.warningText}>{databaseError}</Text>
            </View>
          ) : null}
        </View>
      )}
    </AppContext.Provider>
  );
};

const databaseStyles = StyleSheet.create({
  appContainer: {
    flex: 1,
  },
  statusScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    padding: 24,
    gap: 14,
  },
  statusText: {
    color: '#475569',
    fontSize: 14,
  },
  errorTitle: {
    color: '#991B1B',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  errorText: {
    color: '#7F1D1D',
    fontSize: 13,
    textAlign: 'center',
  },
  retryButton: {
    color: '#FFFFFF',
    backgroundColor: '#0084FF',
    overflow: 'hidden',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 11,
    fontWeight: '700',
  },
  warningBanner: {
    position: 'absolute',
    top: 8,
    left: 12,
    right: 12,
    zIndex: 1000,
    borderRadius: 10,
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    padding: 10,
  },
  warningText: {
    color: '#991B1B',
    fontSize: 12,
    textAlign: 'center',
  },
});

export function useApp() {
  return useContext(AppContext);
}
