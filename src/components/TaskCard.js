import React from 'react';
import { View, Text, StyleSheet, Pressable, TouchableOpacity } from 'react-native';
import colors from '../theme/colors';
import { formatDateForDisplay, formatTimeForDisplay } from '../utils/dateUtils';

export default function TaskCard({ task, onToggleDone, onDelete }) {
  return (
    <View style={[styles.card, task.done && styles.cardDone]}>
      <Pressable style={styles.checkbox} onPress={() => onToggleDone(task.id)}>
        <View style={[styles.checkboxInner, task.done && styles.checkboxChecked]}>
          {task.done && <Text style={styles.checkmark}>✓</Text>}
        </View>
      </Pressable>

      <View style={styles.content}>
        <Text style={[styles.title, task.done && styles.titleDone]} numberOfLines={2}>
          {task.title}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>📅 {formatDateForDisplay(task.date)}</Text>
          <Text style={styles.metaText}>🕐 {formatTimeForDisplay(task.time)}</Text>
        </View>
        <Text style={styles.rawText} numberOfLines={1}>
          "{task.rawText}"
        </Text>
        <Text style={styles.sourceTag}>
          {task.source === 'ai' ? '✨ AI extracted' : '⚙️ Local extraction'}
        </Text>
      </View>

      <TouchableOpacity style={styles.deleteBtn} onPress={() => onDelete(task.id)}>
        <Text style={styles.deleteIcon}>🗑</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardDone: {
    opacity: 0.55,
  },
  checkbox: {
    marginRight: 12,
    marginTop: 2,
  },
  checkboxInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
  },
  checkmark: {
    color: colors.white,
    fontSize: 13,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  metaRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  metaText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginRight: 14,
  },
  rawText: {
    fontSize: 12,
    fontStyle: 'italic',
    color: colors.textSecondary,
    marginBottom: 4,
  },
  sourceTag: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '500',
  },
  deleteBtn: {
    padding: 6,
    marginLeft: 8,
  },
  deleteIcon: {
    fontSize: 16,
  },
});
