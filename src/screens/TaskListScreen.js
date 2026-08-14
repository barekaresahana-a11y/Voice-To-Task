import React, { useCallback, useState } from 'react';
import { View, FlatList, StyleSheet, Text, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../theme/colors';
import TaskCard from '../components/TaskCard';
import EmptyState from '../components/EmptyState';
import { getTasks, toggleTaskDone, deleteTask } from '../services/storageService';

export default function TaskListScreen({ navigation }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    const data = await getTasks();
    setTasks(data);
    setLoading(false);
  }, []);

  // Refresh every time this screen comes into focus (e.g. after saving a
  // new task on HomeScreen).
  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [loadTasks])
  );

  const handleToggleDone = async (id) => {
    const updated = await toggleTaskDone(id);
    setTasks(updated.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  };

  const handleDelete = (id) => {
    Alert.alert('Delete task?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const updated = await deleteTask(id);
          setTasks(updated);
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Tasks</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Home')}>
          <Text style={styles.addLink}>+ New</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TaskCard task={item} onToggleDone={handleToggleDone} onDelete={handleDelete} />
        )}
        ListEmptyComponent={
          !loading && (
            <EmptyState
              title="No tasks yet"
              subtitle='Go back and try saying "Remind me to..." to create your first task.'
            />
          )
        }
        refreshing={loading}
        onRefresh={loadTasks}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  addLink: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  listContent: {
    paddingBottom: 40,
  },
});
