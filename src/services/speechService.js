// ---------------------------------------------------------------------------
// speechService.js
// ---------------------------------------------------------------------------
import { NativeModules } from 'react-native';

// Safely require module so standard Expo Go doesn't crash on import
let ExpoSpeechRecognitionModule = null;
let useSpeechRecognitionEventHook = () => {};

try {
  const speechModule = require('expo-speech-recognition');
  ExpoSpeechRecognitionModule = speechModule.ExpoSpeechRecognitionModule;
  useSpeechRecognitionEventHook = speechModule.useSpeechRecognitionEvent;
} catch (e) {
  console.warn('ExpoSpeechRecognition is not available in standard Expo Go.');
}

/**
 * Checks if native speech recognition is available in current environment.
 */
export const isSpeechAvailable = () => {
  return !!NativeModules.ExpoSpeechRecognition && !!ExpoSpeechRecognitionModule;
};

/**
 * Requests microphone + speech recognition permissions.
 */
export async function requestSpeechPermissions() {
  if (!isSpeechAvailable()) return false;
  try {
    const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    return result.granted;
  } catch (error) {
    console.warn('Speech permissions not available:', error?.message);
    return false;
  }
}

/**
 * Starts listening for speech.
 */
export function startListening() {
  if (!isSpeechAvailable()) {
    console.warn('Speech recognition called without native module available.');
    return;
  }
  ExpoSpeechRecognitionModule.start({
    lang: 'en-US',
    interimResults: true,
    continuous: false,
    requiresOnDeviceRecognition: false,
    addsPunctuation: true,
  });
}

export function stopListening() {
  if (isSpeechAvailable()) {
    ExpoSpeechRecognitionModule.stop();
  }
}

// Export safe hook alias
export const useSpeechRecognitionEvent = (eventName, handler) => {
  if (isSpeechAvailable()) {
    useSpeechRecognitionEventHook(eventName, handler);
  }
};