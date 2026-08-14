// ---------------------------------------------------------------------------
// taskParser.js
//
// Local, offline fallback for extracting { task, date, time } from a raw
// spoken sentence. Used when the AI service is unavailable (no API key,
// no network, or the AI call throws). Uses `chrono-node` to find natural
// language date/time expressions, and simple text cleanup to isolate the
// task description.
// ---------------------------------------------------------------------------
import * as chrono from 'chrono-node';

const LEADING_PHRASES = [
  /^remind me to\s+/i,
  /^remind me\s+/i,
  /^set a reminder to\s+/i,
  /^i need to\s+/i,
  /^i have to\s+/i,
  /^please\s+/i,
  /^add a task to\s+/i,
  /^add task to\s+/i,
  /^create a task to\s+/i,
];

function stripLeadingPhrase(text) {
  let result = text.trim();
  for (const pattern of LEADING_PHRASES) {
    if (pattern.test(result)) {
      result = result.replace(pattern, '');
      break;
    }
  }
  return result;
}

function pad(n) {
  return String(n).padStart(2, '0');
}

/**
 * Extracts a structured task from raw spoken text using local NLP only.
 * Always returns a usable result, even if no date/time is found.
 */
export function extractTaskLocally(spokenText) {
  const now = new Date();
  const results = chrono.parse(spokenText, now, { forwardDate: true });

  let date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  let time = null;
  let taskText = spokenText;

  if (results.length > 0) {
    const match = results[0];
    const parsedDate = match.start.date();

    date = `${parsedDate.getFullYear()}-${pad(parsedDate.getMonth() + 1)}-${pad(
      parsedDate.getDate()
    )}`;

    if (match.start.isCertain('hour')) {
      time = `${pad(parsedDate.getHours())}:${pad(parsedDate.getMinutes())}`;
    }

    // Remove the matched date/time phrase from the sentence so the
    // remaining text is just the task itself.
    taskText = (spokenText.slice(0, match.index) + spokenText.slice(match.index + match.text.length))
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  taskText = stripLeadingPhrase(taskText)
    .replace(/^(at|on|to)\s+/i, '')
    .replace(/[.,;]+$/, '')
    .trim();

  if (!taskText) {
    taskText = spokenText.trim();
  }

  // Capitalize first letter for a cleaner display.
  taskText = taskText.charAt(0).toUpperCase() + taskText.slice(1);

  return {
    task: taskText,
    date,
    time,
    source: 'local',
  };
}
