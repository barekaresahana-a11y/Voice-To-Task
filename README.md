# Voice to Task — React Native App

Convert spoken voice commands like *"Remind me to call John tomorrow at 5 PM"*
into structured, saved tasks — captured, transcribed, AI-extracted, and stored
locally on the device.

---

## ✨ Features

- 🎙️ **Voice capture** using on-device speech recognition (`expo-speech-recognition`)
- 🧠 **AI-powered extraction** of task, date, and time via OpenAI's API, with an
  **automatic offline fallback** (`chrono-node` + regex) if no API key is set
  or the request fails — the app always works, online or offline
- 💾 **Local persistence** with `AsyncStorage` (tasks survive app restarts)
- 📋 **Structured task list** with mark-as-done and delete
- ⏳ Loading indicators, permission handling, and error states throughout
- 🎨 Clean, card-based, responsive UI

---

## 🧱 Tech Stack & Architecture

```
VoiceToTaskApp/
├── App.js                     # App entry point
├── app.json                   # Expo config (permissions, plugins)
├── src/
│   ├── screens/
│   │   ├── HomeScreen.js      # Mic button, transcript, extraction preview
│   │   └── TaskListScreen.js  # Saved tasks list
│   ├── components/
│   │   ├── VoiceButton.js     # Animated mic button
│   │   ├── TaskCard.js        # Single task row
│   │   └── EmptyState.js      # Empty-list placeholder
│   ├── services/
│   │   ├── speechService.js   # Wraps expo-speech-recognition
│   │   ├── aiService.js       # Calls OpenAI to extract task/date/time
│   │   ├── taskParser.js      # Offline fallback parser (chrono-node)
│   │   └── storageService.js  # AsyncStorage CRUD for tasks
│   ├── navigation/
│   │   └── AppNavigator.js    # React Navigation stack
│   ├── theme/colors.js
│   └── utils/dateUtils.js
```

**Why this architecture?** Each concern is isolated behind a `services/`
module, so the UI components never talk to `AsyncStorage`, OpenAI, or the
native speech module directly — they just call a function. This makes it easy
to test, swap the AI provider, or add e.g. Firebase sync later without
touching any screen code.

**Data flow:** Mic → `speechService` (native STT) → transcript text →
`aiService.extractTaskWithAI()` (falls back to `taskParser.extractTaskLocally()`
on any failure) → preview shown to user → `storageService.saveTask()` on
confirm → `TaskListScreen` re-reads on focus.

### Third-party libraries used
| Library | Purpose |
|---|---|
| `expo` | React Native framework/tooling |
| `expo-speech-recognition` | On-device speech-to-text |
| `@react-native-async-storage/async-storage` | Local persistent storage |
| `@react-navigation/native` + `native-stack` | Screen navigation |
| `chrono-node` | Natural-language date/time parsing (offline AI fallback) |
| `react-native-gesture-handler`, `react-native-screens`, `react-native-safe-area-context` | Navigation dependencies |

### AI service used
**OpenAI's Chat Completions API** (`gpt-4o-mini`) is used to extract
`{ task, date, time }` from the transcribed sentence. If no key is configured,
the app **automatically** uses a local NLP parser instead, so it's fully
functional out of the box with zero setup or API cost.

---

## ▶️ How to Run This (Step-by-Step)

You'll need [Node.js](https://nodejs.org) (LTS) installed on your computer,
and the **Expo Go** app installed on your phone (search "Expo Go" on the
App Store / Play Store) — or an Android/iOS emulator.

### 1. Unzip and install dependencies
```bash
cd VoiceToTaskApp
npm install
```

### 2. Start the project
```bash
npx expo start
```
This opens a terminal dashboard with a QR code.

### 3. Connect your phone
- **Android:** Open the **Expo Go** app → tap "Scan QR code" → scan the code
  shown in your terminal/browser.
- **iPhone:** Open your **Camera app**, point it at the QR code, tap the
  notification that pops up — it will open in Expo Go automatically.
- Make sure your phone and computer are on the **same Wi-Fi network**.
- Alternatively, press `a` in the terminal to launch an Android emulator, or
  `i` for an iOS simulator (Mac only), if you have one set up.

The app should load on your phone in a few seconds. 🎉

### 4. About the microphone / voice feature
`expo-speech-recognition` is a **native module**, which means real
voice-to-text only works in a **custom Expo Dev Client build**, not in the
plain Expo Go app (Expo Go can't load unlisted native code). To keep this
simple to run for grading, the app **automatically detects** this and falls
back to a text-input box where you can type the exact sentence you'd
otherwise speak — the rest of the pipeline (AI/local extraction, saving,
listing) is 100% identical either way.

**To test the real microphone feature**, build a dev client once:
```bash
npx expo install expo-dev-client
npx expo run:android      # requires Android Studio installed
# or
npx expo run:ios          # requires a Mac + Xcode
```
This compiles a custom version of Expo Go with the speech module baked in,
installs it on a connected device/emulator, and voice input will work for
real. (This step needs Android Studio or Xcode installed locally — it is
optional and only needed to demo real microphone capture; everything else
runs instantly in plain Expo Go.)

### 5. (Optional) Enable real AI extraction
By default the app uses a local, offline parser — no setup needed. To use
real OpenAI extraction instead:
1. Get an API key from https://platform.openai.com/api-keys
2. Open `src/services/aiService.js`
3. Replace:
   ```js
   const OPENAI_API_KEY = 'YOUR_OPENAI_API_KEY';
   ```
   with your real key.
4. Reload the app. You'll see "✨ AI extracted" instead of "⚙️ Local extraction"
   on the results.

> ⚠️ For a real production app, never hardcode an API key in client code —
> route requests through your own backend. It's inlined here purely to keep
> this assessment submission self-contained and easy to run.

---

## 🧪 How to Test It
1. Launch the app (Home screen).
2. Tap the mic button and say (or, in Expo Go, type in the text box):
   > "Remind me to call John tomorrow at 5 PM"
3. Tap **Extract Task Details** — a preview card shows the parsed task, date,
   and time.
4. Tap **Save Task**.
5. Tap **View saved tasks** to see it in the list, mark it done, or delete it.

Try a few different phrasings to see the parser/AI handle them:
- "Submit the report by Friday at noon"
- "Buy groceries this evening"
- "Meeting with the design team next Monday at 10 am"

---

## 📦 Submitting This Project
- **GitHub:** create a new repo, then from inside `VoiceToTaskApp/`:
  ```bash
  git init
  git add .
  git commit -m "Voice to Task - React Native app"
  git branch -M main
  git remote add origin <your-empty-github-repo-url>
  git push -u origin main
  ```
- **ZIP:** just zip the `VoiceToTaskApp` folder (the `.gitignore` already
  excludes `node_modules/`, so re-zip after deleting that folder to keep the
  file small).

---

## 🔭 Possible Future Improvements
- Push notifications / local scheduled reminders at the extracted time
- Edit an already-saved task
- Recurring tasks ("every Monday at 9am")
- Sync tasks to a backend / calendar app
