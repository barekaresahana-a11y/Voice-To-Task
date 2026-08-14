import AsyncStorage from '@react-native-async-storage/async-storage';

const TASKS_KEY = '@voice_to_task:tasks';

/**
 * Fetch all saved tasks from local storage, newest first.
 */
export async function getTasks() {
  try {
    const raw = await AsyncStorage.getItem(TASKS_KEY);
    const tasks = raw ? JSON.parse(raw) : [];
    return tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } catch (error) {
    console.error('storageService.getTasks error:', error);
    return [];
  }
}

/**
 * Persist a new task object. Expects an object shaped like:
 * { id, title, rawText, dateTime, createdAt, done }
 */
export async function saveTask(task) {
  try {
    const existing = await getTasks();
    const updated = [task, ...existing];
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('storageService.saveTask error:', error);
    throw error;
  }
}

/**
 * Toggle a task's completion state.
 */
export async function toggleTaskDone(id) {
  try {
    const existing = await getTasks();
    const updated = existing.map((t) =>
      t.id === id ? { ...t, done: !t.done } : t
    );
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('storageService.toggleTaskDone error:', error);
    throw error;
  }
}

/**
 * Delete a task by id.
 */
export async function deleteTask(id) {
  try {
    const existing = await getTasks();
    const updated = existing.filter((t) => t.id !== id);
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('storageService.deleteTask error:', error);
    throw error;
  }
}

/**
 * Clear every stored task (useful for testing/demo reset).
 */
export async function clearAllTasks() {
  try {
    await AsyncStorage.removeItem(TASKS_KEY);
    return [];
  } catch (error) {
    console.error('storageService.clearAllTasks error:', error);
    throw error;
  }
}
