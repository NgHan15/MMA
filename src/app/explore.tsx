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
  KeyboardAvoidingView,
  Platform,
  Alert,
  useColorScheme,
  ScrollView,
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

export default function ExploreScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // State
  const [studentInput, setStudentInput] = useState('');
  const [currentId, setCurrentId] = useState('');
  const [totalCount, setTotalCount] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);

  // Load latest data from AsyncStorage
  const loadDashboardData = useCallback(async () => {
    try {
      const [storedTodos, storedStudentId] = await Promise.all([
        SafeStorage.getItem(STORAGE_KEYS.TODOS),
        SafeStorage.getItem(STORAGE_KEYS.STUDENT_ID),
      ]);

      // Load To-Do statistics
      if (storedTodos) {
        const todos: Todo[] = JSON.parse(storedTodos);
        setTotalCount(todos.length);
        const completed = todos.filter((t) => t.completed).length;
        setCompletedCount(completed);
        setActiveCount(todos.length - completed);
      } else {
        setTotalCount(0);
        setCompletedCount(0);
        setActiveCount(0);
      }

      // Load Student ID
      if (storedStudentId) {
        setCurrentId(storedStudentId);
        setStudentInput(storedStudentId);
      } else {
        setCurrentId('Student');
        setStudentInput('');
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  }, []);

  // Reload statistics every time screen is focused
  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [loadDashboardData])
  );

  // Save Student ID
  const handleSaveStudentId = async () => {
    const formatted = studentInput.trim();
    if (!formatted) {
      Alert.alert('Required', 'Please enter a valid Student ID.');
      return;
    }

    try {
      await SafeStorage.setItem(STORAGE_KEYS.STUDENT_ID, formatted);
      setCurrentId(formatted);
      Alert.alert('Success', 'Student ID updated successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save Student ID.');
    }
  };

  // Completion calculation
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: isDark ? '#121212' : '#F8F9FA' }]} edges={['top', 'left', 'right']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardContainer}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}>
          
          {/* Header Area */}
          <View style={styles.header}>
            <Text style={[styles.headerSubtitle, { color: PASTELS.darkGray }]}>
              Profile & Performance
            </Text>
            <Text style={[styles.headerTitle, { color: isDark ? '#FFF' : '#111' }]}>
              Dashboard
            </Text>
          </View>

          {/* Student ID Card Configurator */}
          <View style={[styles.card, { backgroundColor: isDark ? '#1E1E1E' : PASTELS.white }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.cardHeaderIcon, { backgroundColor: PASTELS.primaryLight }]}>
                <Feather name="user" size={18} color={PASTELS.primary} />
              </View>
              <View>
                <Text style={[styles.cardTitle, { color: isDark ? '#FFF' : '#333' }]}>
                  Student Identification
                </Text>
                <Text style={styles.cardSubtitle}>
                  Sets your workspace ID on the task board
                </Text>
              </View>
            </View>

            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>CURRENT ID</Text>
              <Text style={[styles.currentIdText, { color: PASTELS.primary }]}>
                {currentId || 'Not Configured'}
              </Text>

              <TextInput
                style={[
                  styles.textInput,
                  {
                    color: isDark ? '#FFF' : '#000',
                    backgroundColor: isDark ? '#2C2D31' : '#F5F5F7',
                    borderColor: isDark ? '#444' : '#E5E5EA',
                  },
                ]}
                placeholder="Enter Student ID (e.g. SE160000)"
                placeholderTextColor={PASTELS.darkGray}
                value={studentInput}
                onChangeText={setStudentInput}
                autoCapitalize="characters"
              />

              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: PASTELS.primary }]}
                onPress={handleSaveStudentId}>
                <Feather name="save" size={16} color="#FFF" style={styles.saveBtnIcon} />
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Productivity Dashboard */}
          <View style={[styles.card, { backgroundColor: isDark ? '#1E1E1E' : PASTELS.white }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.cardHeaderIcon, { backgroundColor: PASTELS.infoLight }]}>
                <Feather name="activity" size={18} color={PASTELS.primary} />
              </View>
              <View>
                <Text style={[styles.cardTitle, { color: isDark ? '#FFF' : '#333' }]}>
                  Task Completion Rate
                </Text>
                <Text style={styles.cardSubtitle}>
                  Real-time analytics of your checklist
                </Text>
              </View>
            </View>

            {/* Completion Percentage Ring/Bar */}
            <View style={styles.progressContainer}>
              <View style={styles.progressTextRow}>
                <Text style={[styles.progressLabel, { color: isDark ? '#FFF' : '#333' }]}>
                  Progress
                </Text>
                <Text style={[styles.progressValue, { color: PASTELS.primary }]}>
                  {completionPercentage}%
                </Text>
              </View>

              {/* Visual Progress Bar */}
              <View style={[styles.progressBarBg, { backgroundColor: isDark ? '#2C2D31' : '#E5E5EA' }]}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${completionPercentage}%`,
                      backgroundColor: PASTELS.primary,
                    },
                  ]}
                />
              </View>
            </View>

            {/* Performance Grid Cards */}
            <View style={styles.gridContainer}>
              {/* Total Tasks Card */}
              <View style={[styles.gridItem, { backgroundColor: isDark ? '#25262B' : '#F6F7F9' }]}>
                <Feather name="layers" size={20} color={PASTELS.info} style={styles.gridIcon} />
                <Text style={styles.gridVal}>{totalCount}</Text>
                <Text style={styles.gridLabel}>Total Tasks</Text>
              </View>

              {/* Active Tasks Card */}
              <View style={[styles.gridItem, { backgroundColor: isDark ? '#25262B' : '#F6F7F9' }]}>
                <Feather name="activity" size={20} color={PASTELS.warning} style={styles.gridIcon} />
                <Text style={styles.gridVal}>{activeCount}</Text>
                <Text style={styles.gridLabel}>Active</Text>
              </View>

              {/* Completed Tasks Card */}
              <View style={[styles.gridItem, { backgroundColor: isDark ? '#25262B' : '#F6F7F9' }]}>
                <Feather name="check-circle" size={20} color={PASTELS.success} style={styles.gridIcon} />
                <Text style={styles.gridVal}>{completedCount}</Text>
                <Text style={styles.gridLabel}>Completed</Text>
              </View>
            </View>
          </View>
        </ScrollView>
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
  scrollContainer: {
    padding: Spacing.four,
    gap: Spacing.four,
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    width: '100%',
    paddingBottom: 40,
  },
  header: {
    gap: Spacing.one,
    paddingTop: Spacing.two,
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    letterSpacing: -0.5,
  },
  card: {
    borderRadius: Spacing.three,
    padding: Spacing.four,
    gap: Spacing.three,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
    paddingBottom: Spacing.two,
  },
  cardHeaderIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  cardSubtitle: {
    fontSize: 11,
    color: PASTELS.darkGray,
    marginTop: 1,
  },
  inputWrapper: {
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: PASTELS.darkGray,
    letterSpacing: 0.5,
  },
  currentIdText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: Spacing.one,
  },
  textInput: {
    height: 46,
    borderRadius: Spacing.two,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    fontSize: 14,
  },
  saveButton: {
    height: 46,
    borderRadius: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.one,
    shadowColor: PASTELS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  saveBtnIcon: {
    marginRight: Spacing.two,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressContainer: {
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  progressTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  progressBarBg: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  gridContainer: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  gridItem: {
    flex: 1,
    borderRadius: Spacing.two,
    padding: Spacing.three,
    alignItems: 'center',
    gap: Spacing.one,
  },
  gridIcon: {
    marginBottom: Spacing.one,
  },
  gridVal: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  gridLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: PASTELS.darkGray,
    textAlign: 'center',
  },
});
