import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  StatusBar,
  ScrollView,
  FlatList,
  TextInput,
  Switch,
} from 'react-native';
import AdminSidebar from '../../components/AdminSidebar.jsx';
import { useApp } from '../../components/AppContext.jsx';

const COLOR_OPTIONS = [
  { id: 'blue', label: 'Azul', hex: '#0084FF', bg: '#EFF6FF' },
  { id: 'green', label: 'Verde', hex: '#10B981', bg: '#ECFDF5' },
  { id: 'purple', label: 'Morado', hex: '#8B5CF6', bg: '#F5F3FF' },
  { id: 'amber', label: 'Ámbar', hex: '#F59E0B', bg: '#FFFBEB' },
  { id: 'rose', label: 'Rojo', hex: '#EF4444', bg: '#FEF2F2' },
];

export const AdminCategoriesScreen = ({ onNavigate }) => {
  const app = useApp();
  const categories = app?.categories || [];
  const services = app?.services || [];

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedColorId, setSelectedColorId] = useState('blue');
  const [isActiveNew, setIsActiveNew] = useState(true);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState('Todas');
  const [feedback, setFeedback] = useState(null);

  const activeCount = categories.filter((c) => c.isActive).length;
  const inactiveCount = categories.length - activeCount;

  const resetForm = () => {
    setName('');
    setDescription('');
    setSelectedColorId('blue');
    setIsActiveNew(true);
    setEditingCategoryId(null);
  };

  const handleStartEdit = (item) => {
    const matchedColor = COLOR_OPTIONS.find(
      (c) => c.hex.toLowerCase() === (item.colorHex || '').toLowerCase()
    );
    setEditingCategoryId(item.id);
    setName(item.name || '');
    setDescription(item.description || '');
    setSelectedColorId(matchedColor ? matchedColor.id : 'blue');
    setIsActiveNew(Boolean(item.isActive));
    setFeedback(null);
  };

  const handleSaveCategory = async () => {
    setFeedback(null);
    const colorObj =
      COLOR_OPTIONS.find((c) => c.id === selectedColorId) || COLOR_OPTIONS[0];

    if (editingCategoryId) {
      if (!app?.adminUpdateCategory) return;
      const res = await app.adminUpdateCategory(editingCategoryId, {
        name,
        description,
        colorHex: colorObj.hex,
        colorBg: colorObj.bg,
        isActive: isActiveNew,
      });
      if (!res.ok) {
        setFeedback({ type: 'error', text: res.error });
        return;
      }
      resetForm();
      setFeedback({
        type: 'success',
        text: `Categoría "${res.category.name}" actualizada correctamente.`,
      });
      return;
    }

    if (!app?.adminAddCategory) return;
    const res = await app.adminAddCategory({
      name,
      description,
      colorHex: colorObj.hex,
      colorBg: colorObj.bg,
      isActive: isActiveNew,
    });

    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }

    resetForm();
    setFeedback({
      type: 'success',
      text: `Categoría "${res.category.name}" registrada correctamente.`,
    });
  };

  const query = searchQuery.trim().toLowerCase();
  const filteredCategories = categories.filter((c) => {
    if (filterTab === 'Activas' && !c.isActive) return false;
    if (filterTab === 'Inactivas' && c.isActive) return false;
    if (!query) return true;
    return (
      (c.name || '').toLowerCase().includes(query) ||
      (c.description || '').toLowerCase().includes(query)
    );
  });

  const renderCategoryItem = ({ item }) => {
    const associatedServices = services.filter(
      (s) => (s.category || '').toLowerCase() === (item.name || '').toLowerCase()
    ).length;

    return (
      <View style={[styles.categoryCard, !item.isActive && styles.categoryCardInactive]}>
        <View style={styles.cardTopRow}>
          <View style={[styles.colorDot, { backgroundColor: item.colorHex || '#0084FF' }]} />
          <View style={styles.cardTextGroup}>
            <Text style={styles.categoryName}>{item.name}</Text>
            <Text style={styles.categoryDesc}>{item.description}</Text>
          </View>
          <Switch
            value={Boolean(item.isActive)}
            onValueChange={() => app?.adminToggleCategory && app.adminToggleCategory(item.id)}
            trackColor={{ false: '#CBD5E1', true: '#22C55E' }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={styles.cardFooterRow}>
          <View style={[styles.countBadge, { backgroundColor: item.colorBg || '#EFF6FF' }]}>
            <Text style={[styles.countBadgeText, { color: item.colorHex || '#0084FF' }]}>
              {associatedServices} servicios asociados
            </Text>
          </View>
          <View style={styles.footerRightRow}>
            <Pressable
              style={styles.editChipBtn}
              onPress={() => handleStartEdit(item)}
            >
              <Text style={styles.editChipText}>Editar</Text>
            </Pressable>
            <View
              style={[
                styles.statusBadge,
                item.isActive ? styles.badgeActive : styles.badgeInactive,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  item.isActive ? styles.statusTextActive : styles.statusTextInactive,
                ]}
              >
                {item.isActive ? 'Activa' : 'Inactiva'}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.mainLayout}>
        <AdminSidebar activeScreen="adminCategorias" onNavigate={onNavigate} />

        <ScrollView
          style={styles.contentScroll}
          contentContainerStyle={styles.listPadding}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle}>Alta y Gestión de Categorías</Text>
              <Text style={styles.headerSubtitle}>
                {activeCount} activas de {categories.length} registradas • Catálogo UPQ
              </Text>
            </View>
            <View style={styles.headerTag}>
              <Text style={styles.headerTagText}>Admin</Text>
            </View>
          </View>

          {feedback ? (
            <View
              style={[
                styles.feedbackBanner,
                feedback.type === 'error' ? styles.feedbackError : styles.feedbackSuccess,
              ]}
            >
              <Text
                style={[
                  styles.feedbackText,
                  feedback.type === 'error'
                    ? styles.feedbackErrorText
                    : styles.feedbackSuccessText,
                ]}
              >
                {feedback.text}
              </Text>
            </View>
          ) : null}

          {/* Form Card: Alta o Edición de Categoría */}
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>
              {editingCategoryId ? 'Editar Categoría' : 'Dar de Alta Nueva Categoría'}
            </Text>
            <Text style={styles.formSubtitle}>
              {editingCategoryId
                ? 'Actualiza el nombre, descripción, color o visibilidad de la categoría'
                : 'Clasificación para organizar los servicios de los alumnos'}
            </Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Nombre de la Categoría *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej. Idiomas e Inglés"
                placeholderTextColor="#94A3B8"
                value={name}
                onChangeText={setName}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Descripción *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe qué tipo de asesorías o talentos incluye..."
                placeholderTextColor="#94A3B8"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={2}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Color Identificador</Text>
              <View style={styles.colorsRow}>
                {COLOR_OPTIONS.map((c) => {
                  const selected = selectedColorId === c.id;
                  return (
                    <Pressable
                      key={c.id}
                      style={[
                        styles.colorChip,
                        { backgroundColor: c.bg, borderColor: c.hex },
                        selected && styles.colorChipSelected,
                      ]}
                      onPress={() => setSelectedColorId(c.id)}
                    >
                      <View style={[styles.colorCircle, { backgroundColor: c.hex }]} />
                      <Text style={[styles.colorLabel, { color: c.hex }]}>{c.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>
                {editingCategoryId ? 'Categoría activa en catálogo' : 'Activar categoría inmediatamente'}
              </Text>
              <Switch
                value={isActiveNew}
                onValueChange={setIsActiveNew}
                trackColor={{ false: '#CBD5E1', true: '#22C55E' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <Pressable
              style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.85 }]}
              onPress={handleSaveCategory}
            >
              <Text style={styles.saveBtnText}>
                {editingCategoryId ? 'Guardar Cambios' : '+ Guardar Categoría'}
              </Text>
            </Pressable>

            {editingCategoryId ? (
              <Pressable
                style={styles.cancelEditBtn}
                onPress={() => {
                  resetForm();
                  setFeedback(null);
                }}
              >
                <Text style={styles.cancelEditText}>Cancelar edición</Text>
              </Pressable>
            ) : null}
          </View>

          {/* Search & Filters */}
          <View style={styles.catalogHeader}>
            <Text style={styles.sectionTitle}>Categorías Registradas</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar categoría por nombre o descripción..."
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />

            <View style={styles.filterRow}>
              {[
                { key: 'Todas', label: `Todas (${categories.length})` },
                { key: 'Activas', label: `Activas (${activeCount})` },
                { key: 'Inactivas', label: `Inactivas (${inactiveCount})` },
              ].map((tab) => {
                const active = filterTab === tab.key;
                return (
                  <Pressable
                    key={tab.key}
                    style={[styles.filterPill, active && styles.filterPillActive]}
                    onPress={() => setFilterTab(tab.key)}
                  >
                    <Text
                      style={[
                        styles.filterPillText,
                        active && styles.filterPillTextActive,
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Categories List */}
          {filteredCategories.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                No hay categorías que coincidan con el filtro.
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredCategories}
              keyExtractor={(item) => item.id}
              renderItem={renderCategoryItem}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
            />
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  mainLayout: {
    flex: 1,
    flexDirection: 'row',
  },
  contentScroll: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  listPadding: {
    padding: 14,
    paddingBottom: 40,
    gap: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  headerTag: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  headerTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0084FF',
  },
  feedbackBanner: {
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
  },
  feedbackError: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  feedbackSuccess: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
  },
  feedbackText: {
    fontSize: 11,
    fontWeight: '600',
  },
  feedbackErrorText: {
    color: '#B91C1C',
  },
  feedbackSuccessText: {
    color: '#065F46',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  formTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E293B',
  },
  formSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 2,
  },
  fieldGroup: {
    gap: 5,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  input: {
    backgroundColor: '#EAEAEA',
    borderRadius: 14,
    height: 40,
    paddingHorizontal: 12,
    fontSize: 12,
    color: '#1E293B',
  },
  textArea: {
    height: 58,
    paddingTop: 8,
  },
  colorsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  colorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
  },
  colorChipSelected: {
    borderWidth: 2,
  },
  colorCircle: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  colorLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  switchLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1E293B',
  },
  saveBtn: {
    backgroundColor: '#0084FF',
    borderRadius: 20,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  cancelEditBtn: {
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelEditText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '700',
  },
  catalogHeader: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E293B',
  },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    height: 38,
    paddingHorizontal: 12,
    fontSize: 12,
    color: '#1E293B',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterPill: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
  },
  filterPillActive: {
    backgroundColor: '#0084FF',
  },
  filterPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  filterPillTextActive: {
    color: '#FFFFFF',
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
  categoryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  categoryCardInactive: {
    backgroundColor: '#F1F5F9',
    opacity: 0.85,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
  },
  cardTextGroup: {
    flex: 1,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  categoryDesc: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 15,
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  countBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  footerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  editChipBtn: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  editChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0084FF',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  badgeActive: {
    backgroundColor: '#DCFCE7',
  },
  badgeInactive: {
    backgroundColor: '#E2E8F0',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  statusTextActive: {
    color: '#166534',
  },
  statusTextInactive: {
    color: '#475569',
  },
});

export default AdminCategoriesScreen;
