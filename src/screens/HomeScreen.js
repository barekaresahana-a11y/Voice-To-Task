import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import colors from '../theme/colors';
import VoiceButton from '../components/VoiceButton';
import {
  requestSpeechPermissions,
  startListening,
  stopListening,
  useSpeechRecognitionEvent,
} from '../services/speechService';
import { extractTaskWithAI, isAIConfigured } from '../services/aiService';
import { extractTaskLocally } from '../services/taskParser';
import { saveTask } from '../services/storageService';
import { formatDateForDisplay, formatTimeForDisplay, generateId } from '../utils/dateUtils';

export default function HomeScreen({ navigation }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [manualText, setManualText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [extracted, setExtracted] = useState(null);
  
  // Set to false by default so manual entry works immediately in Expo Go
  const [speechAvailable, setSpeechAvailable] = useState(false);

  // --- Native speech recognition event handlers -----------------------
  useSpeechRecognitionEvent('start', () => setIsListening(true));
  useSpeechRecognitionEvent('end', () => setIsListening(false));
  useSpeechRecognitionEvent('result', (event) => {
    const text = event.results?.[0]?.transcript ?? '';
    setTranscript(text);
  });
  useSpeechRecognitionEvent('error', (event) => {
    setIsListening(false);
    console.warn('Speech recognition error:', event.error, event.message);
  });

  useEffect(() => {
    (async () => {
      try {
        const granted = await requestSpeechPermissions();
        if (granted) {
          setSpeechAvailable(true);
        }
      } catch (e) {
        setSpeechAvailable(false);
      }
    })();
  }, []);

  const handleMicPress = async () => {
    if (isListening) {
      stopListening();
      return;
    }
    try {
      const granted = await requestSpeechPermissions();
      if (!granted) {
        setSpeechAvailable(false);
        Alert.alert(
          'Speech Input Unavailable',
          'Native speech recognition requires a custom dev build. You can test task extraction using the text input below!'
        );
        return;
      }
      setTranscript('');
      setExtracted(null);
      startListening();
    } catch (e) {
      setSpeechAvailable(false);
      Alert.alert(
        'Voice input unavailable',
        'Native speech recognition isn\'t available in standard Expo Go. Use the text box below to type a command instead.'
      );
    }
  };

  const processText = useCallback(async (text) => {
    if (!text || !text.trim()) {
      Alert.alert('Nothing to process', 'Please speak or type a command first.');
      return;
    }
    setIsProcessing(true);
    try {
      let result;
      try {
        result = await extractTaskWithAI(text);
      } catch (aiError) {
        console.log('Falling back to local parser:', aiError.message);
        result = extractTaskLocally(text);
      }
      setExtracted({ ...result, rawText: text });
    } catch (error) {
      Alert.alert('Extraction failed', error.message);
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const handleExtractFromTranscript = () => processText(transcript);
  const handleExtractFromManualText = () => processText(manualText);

  const handleSaveTask = async () => {
    if (!extracted) return;
    const newTask = {
      id: generateId(),
      title: extracted.task,
      rawText: extracted.rawText,
      date: extracted.date,
      time: extracted.time,
      source: extracted.source,
      done: false,
      createdAt: new Date().toISOString(),
    };
    try {
      await saveTask(newTask);
      setExtracted(null);
      setTranscript('');
      setManualText('');
      Alert.alert('Saved!', 'Your task has been added.', [
        { text: 'Add another', style: 'cancel' },
        { text: 'View tasks', onPress: () => navigation.navigate('TaskList') },
      ]);
    } catch (error) {
      Alert.alert('Save failed', error.message);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Voice to Task</Text>
        <Text style={styles.subtitle}>
          Say something like "Remind me to call John tomorrow at 5 PM"
        </Text>
        {!isAIConfigured() && (
          <Text style={styles.aiNotice}>
            ⚙️ No AI key set -- using local offline parser (still fully functional).
          </Text>
        )}
      </View>

      <View style={styles.micSection}>
        <VoiceButton
          isListening={isListening}
          onPress={handleMicPress}
          disabled={isProcessing}
        />
        <Text style={styles.micLabel}>
          {isListening ? 'Listening... tap to stop' : 'Tap to speak'}
        </Text>
      </View>

      {transcript ? (
        <View style={styles.transcriptBox}>
          <Text style={styles.transcriptLabel}>Heard:</Text>
          <Text style={styles.transcriptText}>{transcript}</Text>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleExtractFromTranscript}
            disabled={isProcessing}
          >
            <Text style={styles.primaryBtnText}>Extract Task Details</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {!speechAvailable && (
        <View style={styles.manualBox}>
          <Text style={styles.transcriptLabel}>
            Type a voice command instead (voice unavailable in this build):
          </Text>
          <TextInput
            style={styles.input}
            placeholder='e.g. "Remind me to call John tomorrow at 5 PM"'
            value={manualText}
            onChangeText={setManualText}
            multiline
          />
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleExtractFromManualText}
            disabled={isProcessing}
          >
            <Text style={styles.primaryBtnText}>Extract Task Details</Text>
          </TouchableOpacity>
        </View>
      )}

      {isProcessing && (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={colors.primary} size="small" />
          <Text style={styles.loadingText}>Extracting task details...</Text>
        </View>
      )}

      {extracted && (
        <View style={styles.previewCard}>
          <Text style={styles.previewHeading}>📋 Extracted Task</Text>
          <View style={styles.previewRow}>
            <Text style={styles.previewLabel}>Task</Text>
            <Text style={styles.previewValue}>{extracted.task}</Text>
          </View>
          <View style={styles.previewRow}>
            <Text style={styles.previewLabel}>Date</Text>
            <Text style={styles.previewValue}>{formatDateForDisplay(extracted.date)}</Text>
          </View>
          <View style={styles.previewRow}>
            <Text style={styles.previewLabel}>Time</Text>
            <Text style={styles.previewValue}>{formatTimeForDisplay(extracted.time)}</Text>
          </View>
          <Text style={styles.previewSource}>
            {extracted.source === 'ai' ? '✨ Extracted using AI' : '⚙️ Extracted locally (offline NLP)'}
          </Text>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSaveTask}>
            <Text style={styles.primaryBtnText}>Save Task</Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity
        style={styles.viewTasksLink}
        onPress={() => navigation.navigate('TaskList')}
      >
        <Text style={styles.viewTasksText}>View saved tasks →</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
    marginTop: Platform.OS === 'android' ? 20 : 0,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 6,
  },
  aiNotice: {
    fontSize: 12,
    color: colors.accent,
    marginTop: 10,
  },
  micSection: {
    alignItems: 'center',
    marginVertical: 24,
  },
  micLabel: {
    marginTop: 12,
    fontSize: 13,
    color: colors.textSecondary,
  },
  transcriptBox: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  manualBox: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  transcriptLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  transcriptText: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    minHeight: 60,
    marginBottom: 14,
    textAlignVertical: 'top',
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 15,
  },
  loadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  loadingText: {
    marginLeft: 10,
    color: colors.textSecondary,
    fontSize: 13,
  },
  previewCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: 14,
    padding: 18,
    marginBottom: 20,
  },
  previewHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primaryDark,
    marginBottom: 12,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  previewLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  previewValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
    marginLeft: 10,
  },
  previewSource: {
    fontSize: 11,
    color: colors.primary,
    marginTop: 6,
    marginBottom: 14,
  },
  saveBtn: {
    backgroundColor: colors.success,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  viewTasksLink: {
    alignItems: 'center',
    marginTop: 10,
  },
  viewTasksText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
});