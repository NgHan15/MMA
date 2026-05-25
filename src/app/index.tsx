import { SafeStorage } from '@/utils/storage';
import Feather from '@expo/vector-icons/Feather';
import { useFocusEffect } from 'expo-router';
import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Alert,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { PASTELS, Spacing, MaxContentWidth } from '@/constants/theme';

interface Todo {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: number;
}

const STORAGE_KEYS = {
  TODOS: '@todos_v1',
  STUDENT_ID: '@student_id_v1',
};

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // State definitions
  const [todos, setTodos] = useState<Todo[]>([]);
  const [studentId, setStudentId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [inputTitle, setInputTitle] = useState('');
  const [inputDesc, setInputDesc] = useState('');
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);

  // Load data from AsyncStorage
  const loadData = useCallback(async () => {
    try {
      const [storedTodos, storedStudentId] = await Promise.all([
        SafeStorage.getItem(STORAGE_KEYS.TODOS),
        SafeStorage.getItem(STORAGE_KEYS.STUDENT_ID),
      ]);

      if (storedTodos) {
        setTodos(JSON.parse(storedTodos));
      }
      if (storedStudentId) {
        setStudentId(storedStudentId);
      } else {
        setStudentId('Student');
      }
    } catch (error) {
      console.error('Failed to load storage data:', error);
    }
  }, []);

  // Reload data every time the screen is focused
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  // Save To-Dos to AsyncStorage
  const saveTodos = async (updatedTodos: Todo[]) => {
    try {
      setTodos(updatedTodos);
      await SafeStorage.setItem(STORAGE_KEYS.TODOS, JSON.stringify(updatedTodos));
    } catch (error) {
      Alert.alert('Error', 'Failed to save tasks.');
    }
  };

  // Add or Edit To-Do
  const handleSaveTodo = () => {
    if (!inputTitle.trim()) {
      Alert.alert('Required', 'Task title cannot be empty.');
      return;
    }

    if (editingTodoId) {
      // Editing Mode
      const updated = todos.map((item) =>
        item.id === editingTodoId
          ? { ...item, title: inputTitle.trim(), description: inputDesc.trim() }
          : item
      );
      saveTodos(updated);
      setEditingTodoId(null);
    } else {
      // Adding Mode
      const newTodo: Todo = {
        id: Date.now().toString(),
        title: inputTitle.trim(),
        description: inputDesc.trim(),
        completed: false,
        createdAt: Date.now(),
      };
      saveTodos([newTodo, ...todos]);
    }

    // Reset and close
    setInputTitle('');
    setInputDesc('');
    setModalVisible(false);
  };

  // Open Edit Modal
  const openEditModal = (todo: Todo) => {
    setEditingTodoId(todo.id);
    setInputTitle(todo.title);
    setInputDesc(todo.description);
    setModalVisible(true);
  };

  // Open Add Modal
  const openAddModal = () => {
    setEditingTodoId(null);
    setInputTitle('');
    setInputDesc('');
    setModalVisible(true);
  };

  // Toggle Completion
  const toggleTodoCompletion = (id: string) => {
    const updated = todos.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    saveTodos(updated);
  };

  // Delete To-Do
  const handleDeleteTodo = (id: string) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to permanently remove this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const filtered = todos.filter((item) => item.id !== id);
            saveTodos(filtered);
          },
        },
      ],
      { cancelable: true }
    );
  };

  // Process filtered and searched To-Dos
  const getProcessedTodos = () => {
    return todos.filter((todo) => {
      const matchesSearch =
        todo.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        todo.description.toLowerCase().includes(searchQuery.toLowerCase());

      if (filter === 'active') {
        return matchesSearch && !todo.completed;
      }
      if (filter === 'completed') {
        return matchesSearch && todo.completed;
      }
      return matchesSearch;
    });
  };

  const processedTodos = getProcessedTodos();
  const completedCount = todos.filter((t) => t.completed).length;

  // Custom empty state
  const renderEmptyComponent = () => (
    <View style={styles.emptyState}>
      <Feather
        name={searchQuery ? 'search' : 'list'}
        size={48}
        color={isDark ? PASTELS.darkGray : PASTELS.lightGray}
      />
      <Text style={[styles.emptyText, { color: isDark ? '#FFF' : '#333' }]}>
        {searchQuery ? 'No matching tasks found' : 'No tasks on your board'}
      </Text>
      <Text style={styles.emptySubtext}>
        {searchQuery ? 'Try adjusting your search terms' : 'Tap the + button to add a new task!'}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: isDark ? '#121212' : '#F8F9FA' }]} edges={['top', 'left', 'right']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardContainer}>
        {/* Customized Premium Header */}
        <View style={[styles.headerCard, { backgroundColor: isDark ? '#1E1E1E' : PASTELS.white }]}>
          <Text style={[styles.headerTitle, { color: PASTELS.primary }]}>
            Asm1_{studentId}_TodoList
          </Text>
          <View style={styles.headerStatsRow}>
            <View style={styles.headerStatBadge}>
              <Feather name="layers" size={14} color={isDark ? '#BBB' : '#555'} />
              <Text style={[styles.headerStatText, { color: isDark ? '#BBB' : '#555' }]}>
                {todos.length} total
              </Text>
            </View>
            <View style={[styles.headerStatBadge, { backgroundColor: PASTELS.successLight }]}>
              <Feather name="check" size={14} color={PASTELS.success} />
              <Text style={[styles.headerStatText, { color: PASTELS.success }]}>
                {completedCount} completed
              </Text>
            </View>
          </View>
        </View>

        {/* Search & Segment Control */}
        <View style={styles.controlsWrapper}>
          <View style={[styles.searchBar, { backgroundColor: isDark ? '#1E1E1E' : PASTELS.white }]}>
            <Feather name="search" size={18} color={PASTELS.darkGray} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { color: isDark ? '#FFF' : '#000' }]}
              placeholder="Search tasks..."
              placeholderTextColor={PASTELS.darkGray}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Feather name="x" size={16} color={PASTELS.darkGray} />
              </TouchableOpacity>
            )}
          </View>

          {/* Styled Filter Segments */}
          <View style={[styles.segmentContainer, { backgroundColor: isDark ? '#1E1E1E' : '#EBEBEF' }]}>
            {(['all', 'active', 'completed'] as const).map((type) => {
              const active = filter === type;
              return (
                <TouchableOpacity
                  key={type}
                  onPress={() => setFilter(type)}
                  style={[
                    styles.segmentButton,
                    active && {
                      backgroundColor: isDark ? PASTELS.primary : PASTELS.white,
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.15,
                      shadowRadius: 2,
                      elevation: 2,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.segmentText,
                      { color: active ? (isDark ? '#FFF' : PASTELS.primary) : PASTELS.darkGray },
                      active && styles.segmentTextActive,
                    ]}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* FlatList Task View */}
        <FlatList
          data={processedTodos}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={renderEmptyComponent}
          renderItem={({ item }) => (
            <View
              style={[
                styles.todoCard,
                { backgroundColor: isDark ? '#1E1E1E' : PASTELS.white },
                item.completed && {
                  borderColor: PASTELS.success,
                  borderWidth: 1.5,
                  backgroundColor: isDark ? '#12251D' : PASTELS.successLight,
                },
              ]}>
              {/* Checkbox */}
              <TouchableOpacity
                onPress={() => toggleTodoCompletion(item.id)}
                style={styles.checkboxTrigger}>
                <Feather
                  name={item.completed ? 'check-circle' : 'circle'}
                  size={22}
                  color={item.completed ? PASTELS.success : PASTELS.darkGray}
                />
              </TouchableOpacity>

              {/* Text Area */}
              <TouchableOpacity
                onPress={() => toggleTodoCompletion(item.id)}
                style={styles.todoTextContainer}>
                <Text
                  style={[
                    styles.todoTitle,
                    { color: isDark ? '#FFF' : '#333' },
                    item.completed && [styles.todoTextCompleted, { color: PASTELS.darkGray }],
                  ]}>
                  {item.title}
                </Text>
                {item.description.length > 0 && (
                  <Text
                    style={[
                      styles.todoDesc,
                      { color: isDark ? '#AAA' : '#666' },
                      item.completed && [styles.todoTextCompleted, { color: PASTELS.darkGray }],
                    ]}>
                    {item.description}
                  </Text>
                )}
              </TouchableOpacity>

              {/* Action Buttons */}
              <View style={styles.todoActions}>
                <TouchableOpacity
                  onPress={() => openEditModal(item)}
                  style={[styles.actionIcon, { backgroundColor: PASTELS.warningLight }]}>
                  <Feather name="edit-2" size={14} color={PASTELS.warning} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDeleteTodo(item.id)}
                  style={[styles.actionIcon, { backgroundColor: PASTELS.secondaryLight }]}>
                  <Feather name="trash-2" size={14} color={PASTELS.secondary} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />

        {/* Float Action Button */}
        <TouchableOpacity style={styles.fab} onPress={openAddModal}>
          <Feather name="plus" size={24} color="#FFF" />
        </TouchableOpacity>

        {/* Add/Edit Modal */}
        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalCard,
                { backgroundColor: isDark ? '#1E1E1E' : PASTELS.white },
              ]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalHeaderTitle, { color: isDark ? '#FFF' : '#000' }]}>
                  {editingTodoId ? 'Edit Task' : 'Add New Task'}
                </Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Feather name="x" size={20} color={isDark ? '#FFF' : '#333'} />
                </TouchableOpacity>
              </View>

              <View style={styles.modalContent}>
                <Text style={styles.fieldLabel}>Task Title</Text>
                <TextInput
                  style={[
                    styles.textInput,
                    {
                      color: isDark ? '#FFF' : '#000',
                      backgroundColor: isDark ? '#2C2D31' : '#F5F5F7',
                      borderColor: isDark ? '#444' : '#E5E5EA',
                    },
                  ]}
                  placeholder="What needs to be done?"
                  placeholderTextColor={PASTELS.darkGray}
                  value={inputTitle}
                  onChangeText={setInputTitle}
                />

                <Text style={styles.fieldLabel}>Description (Optional)</Text>
                <TextInput
                  style={[
                    styles.textInput,
                    styles.textArea,
                    {
                      color: isDark ? '#FFF' : '#000',
                      backgroundColor: isDark ? '#2C2D31' : '#F5F5F7',
                      borderColor: isDark ? '#444' : '#E5E5EA',
                    },
                  ]}
                  placeholder="Provide additional details..."
                  placeholderTextColor={PASTELS.darkGray}
                  multiline
                  numberOfLines={4}
                  value={inputDesc}
                  onChangeText={setInputDesc}
                />

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.cancelButton, { borderColor: isDark ? '#444' : '#EBEBEF' }]}
                    onPress={() => setModalVisible(false)}>
                    <Text style={[styles.modalBtnText, { color: isDark ? '#FFF' : '#333' }]}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.saveButton, { backgroundColor: PASTELS.primary }]}
                    onPress={handleSaveTodo}>
                    <Text style={[styles.modalBtnText, { color: '#FFF' }]}>
                      Save
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardContainer: {
    flex: 1,
  },
  headerCard: {
    padding: Spacing.four,
    borderRadius: Spacing.four,
    marginHorizontal: Spacing.four,
    marginTop: Spacing.two,
    gap: Spacing.two,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: -0.5,
  },
  headerStatsRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  headerStatBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Spacing.two,
    backgroundColor: '#F2F2F7',
    gap: Spacing.one,
  },
  headerStatText: {
    fontSize: 11,
    fontWeight: '600',
  },
  controlsWrapper: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    gap: Spacing.two,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    height: 44,
    borderRadius: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    marginRight: Spacing.two,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    height: '100%',
    padding: 0,
  },
  segmentContainer: {
    flexDirection: 'row',
    borderRadius: Spacing.three,
    padding: Spacing.half,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: Spacing.two,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
  },
  segmentTextActive: {
    fontWeight: '700',
  },
  listContainer: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: 90,
    gap: Spacing.two,
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  todoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.three,
    borderRadius: Spacing.three,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  checkboxTrigger: {
    padding: Spacing.one,
    marginRight: Spacing.two,
  },
  todoTextContainer: {
    flex: 1,
    gap: Spacing.half,
  },
  todoTitle: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  todoDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  todoTextCompleted: {
    textDecorationLine: 'line-through',
  },
  todoActions: {
    flexDirection: 'row',
    gap: Spacing.one,
    marginLeft: Spacing.two,
  },
  actionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: PASTELS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: PASTELS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.six,
    gap: Spacing.two,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: Spacing.two,
  },
  emptySubtext: {
    fontSize: 12,
    color: PASTELS.darkGray,
    textAlign: 'center',
    paddingHorizontal: Spacing.five,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: Spacing.four,
    borderTopRightRadius: Spacing.four,
    padding: Spacing.four,
    paddingBottom: Spacing.five,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: Spacing.three,
  },
  modalHeaderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalContent: {
    gap: Spacing.two,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: PASTELS.darkGray,
    marginTop: Spacing.one,
  },
  textInput: {
    height: 44,
    borderRadius: Spacing.two,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    fontSize: 14,
  },
  textArea: {
    height: 90,
    paddingTop: Spacing.two,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.four,
  },
  modalButton: {
    flex: 1,
    height: 44,
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  saveButton: {},
  modalBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
