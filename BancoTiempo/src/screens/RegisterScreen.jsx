import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  SafeAreaView,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Switch,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import { colors } from '../styles/theme.js';
import { useApp } from '../../components/AppContext.jsx';

export const RegisterScreen = ({ onRegister, onNavigate, onBack }) => {
  const app = useApp();
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [career, setCareer] = useState('');
  const [semester, setSemester] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleRegister = () => {
    if (!fullName.trim() || !studentId.trim() || !email.trim() || !career.trim() || !password) {
      const err = 'Todos los campos marcados con * son obligatorios.';
      setErrorMsg(err);
      if (Platform.OS !== 'web') Alert.alert('Campos incompletos', err);
      return;
    }

    // Regla de Negocio R10: Validación de correo con @
    if (!email.includes('@')) {
      const err = 'Por favor ingresa un correo institucional válido con @.';
      setErrorMsg(err);
      if (Platform.OS !== 'web') Alert.alert('Correo inválido', err);
      return;
    }

    if (password.length < 6) {
      const err = 'La contraseña debe tener al menos 6 caracteres.';
      setErrorMsg(err);
      if (Platform.OS !== 'web') Alert.alert('Contraseña débil', err);
      return;
    }

    if (password !== confirmPassword) {
      const err = 'Las contraseñas no coinciden.';
      setErrorMsg(err);
      if (Platform.OS !== 'web') Alert.alert('Error', err);
      return;
    }

    if (!acceptTerms) {
      const err = 'Debes aceptar las reglas del Banco de Tiempo VAICTAM.';
      setErrorMsg(err);
      if (Platform.OS !== 'web') Alert.alert('Aviso', err);
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      if (app?.register) {
        const res = app.register({
          fullName: fullName.trim(),
          studentId: studentId.trim(),
          email: email.trim(),
          career: career.trim(),
          semester: semester.trim() || '1er Cuatrimestre',
          password,
        });
        if (!res.ok) {
          setErrorMsg(res.error);
          if (Platform.OS !== 'web') Alert.alert('Error de registro', res.error);
          return;
        }
      }
      if (onRegister) {
        onRegister({
          fullName: fullName.trim(),
          studentId: studentId.trim(),
          email: email.trim(),
          career: career.trim(),
          semester: semester.trim() || '1er Cuatrimestre',
          credits: 5.0,
        });
      }
      setShowSuccessModal(true);
    }, 350);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTopRow}>
              {onBack ? (
                <Pressable style={styles.backBtn} onPress={onBack}>
                  <Lucide name="chevron-left" size={24} color="#1E293B" />
                </Pressable>
              ) : null}
              <Text style={styles.brandTag}>VAICTAM • UPQ</Text>
            </View>
            <Text style={styles.title}>Crear Cuenta</Text>
            <Text style={styles.subtitle}>
              Regístrate como nuevo usuario para intercambiar tiempo y talento
            </Text>
          </View>

          {errorMsg ? <Text style={styles.errorBanner}>{errorMsg}</Text> : null}

          {/* Form */}
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nombre Completo *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej. Ana Sofía Morales López"
                placeholderTextColor="#9CA3AF"
                value={fullName}
                onChangeText={setFullName}
              />
            </View>

            <View style={styles.rowFields}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Matrícula UPQ *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ej. 122045678"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  value={studentId}
                  onChangeText={setStudentId}
                />
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Cuatrimestre</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ej. 4to"
                  placeholderTextColor="#9CA3AF"
                  value={semester}
                  onChangeText={setSemester}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Correo Institucional *</Text>
              <TextInput
                style={styles.input}
                placeholder="matricula@upq.edu.mx"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Carrera / Ingeniería *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej. Ing. en Tecnologías de la Información"
                placeholderTextColor="#9CA3AF"
                value={career}
                onChangeText={setCareer}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Contraseña *</Text>
              <TextInput
                style={styles.input}
                placeholder="Mínimo 6 caracteres"
                placeholderTextColor="#9CA3AF"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirmar Contraseña *</Text>
              <TextInput
                style={styles.input}
                placeholder="Repite tu contraseña"
                placeholderTextColor="#9CA3AF"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            </View>

            {/* Terms Switch */}
            <View style={styles.termsRow}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={styles.termsTitle}>Acepto las reglas del Banco de Tiempo</Text>
                <Text style={styles.termsSub}>
                  Equivalencia: 1 hora de servicio = 1 crédito
                </Text>
              </View>
              <Switch
                value={acceptTerms}
                onValueChange={setAcceptTerms}
                trackColor={{ false: '#CBD5E1', true: '#22C55E' }}
                thumbColor="#FFFFFF"
              />
            </View>

            {/* Submit Button */}
            <Pressable
              style={({ pressed }) => [styles.button, pressed && styles.btnPressed]}
              onPress={handleRegister}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.buttonText}>Registrarme</Text>
              )}
            </Pressable>

            <Pressable
              style={styles.loginLinkBtn}
              onPress={() => onNavigate && onNavigate('login')}
            >
              <Text style={styles.loginLinkText}>
                ¿Ya tienes cuenta? <Text style={styles.loginLinkBold}>Inicia sesión</Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Welcome Modal */}
      <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>¡Cuenta Creada!</Text>
            <Text style={styles.modalSubtitle}>Bienvenido a VAICTAM, {fullName || 'Alumno'}</Text>
            <View style={styles.welcomeBadge}>
              <Text style={styles.welcomeBadgeLabel}>Bono inicial de bienvenida</Text>
              <Text style={styles.welcomeBadgeValue}>+5.0 créditos</Text>
            </View>
            <Text style={styles.modalDescription}>
              Tu registro se completó correctamente. Ya puedes explorar servicios o publicar tus habilidades.
            </Text>
            <Pressable
              style={({ pressed }) => [styles.modalBtn, pressed && styles.btnPressed]}
              onPress={() => {
                setShowSuccessModal(false);
                if (onNavigate) onNavigate('home');
              }}
            >
              <Text style={styles.modalBtnText}>Entendido</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 22,
  },
  brandTag: {
    fontSize: 12,
    fontWeight: '700',
    color: '#22C55E',
    letterSpacing: 1,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  errorBanner: {
    backgroundColor: '#FEE2E2',
    color: '#DC2626',
    padding: 10,
    borderRadius: 12,
    fontSize: 12,
    marginBottom: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
  form: {
    gap: 14,
  },
  rowFields: {
    flexDirection: 'row',
    gap: 10,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '600',
    marginLeft: 4,
  },
  input: {
    backgroundColor: '#EAEAEA',
    borderRadius: 20,
    height: 46,
    paddingHorizontal: 18,
    fontSize: 14,
    color: '#1E293B',
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 4,
  },
  termsTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E293B',
  },
  termsSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 28,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: '#0084FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  btnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4F46E5',
    marginBottom: 14,
  },
  welcomeBadge: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 14,
    width: '100%',
  },
  welcomeBadgeLabel: {
    fontSize: 11,
    color: '#166534',
    fontWeight: '500',
  },
  welcomeBadgeValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#16A34A',
    marginTop: 2,
  },
  modalDescription: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  modalBtn: {
    backgroundColor: colors.primary,
    borderRadius: 22,
    paddingVertical: 12,
    paddingHorizontal: 32,
  },
  modalBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  backBtn: {
    paddingRight: 6,
  },
  backChevron: {
    fontSize: 30,
    color: '#1E293B',
    fontWeight: '300',
    lineHeight: 30,
  },
  loginLinkBtn: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  loginLinkText: {
    fontSize: 13,
    color: '#64748B',
  },
  loginLinkBold: {
    color: colors.primary,
    fontWeight: '700',
  },
});

export default RegisterScreen;
