# AlifGarden (AlifBay) — Urdu Reading & Writing Companion for Kids

An interactive **Flutter + Firebase** mobile application (paired with a live interactive web preview) built for overseas Pakistani families who want their children growing up abroad to read, write, and speak Urdu with confidence.

The app teaches all **36 core Urdu letters** using authentic **Noto Nastaliq Urdu** typography, touch-screen letter tracing with geometric stroke checking, Urdu text-to-speech lessons, microphone voice recording, reading and word-building games, illustrated bilingual read-along stories, daily streaks, and a Firebase-backed Parent Dashboard.

---

## Screen Previews

| Letter Tracing & Audio Studio | Reading & Word Games |
| :---: | :---: |
| ![Letter Tracing Studio](docs/screenshots/01-trace-studio.jpg) | ![Reading Games](docs/screenshots/02-reading-games.jpg) |
| **Touch Tracing Canvas (`CustomPainter`)**, animated stroke demo, geometric accuracy checker, *ur-PK* audio playback, and microphone voice recorder. | **Picture Match, Sound Detective, and Word Builder** (*Harf Jorein*) helping kids recognize joined Nastaliq words. |

| Bilingual Read-Along Stories | Parent Dashboard & Daily Streaks |
| :---: | :---: |
| ![Read-Along Stories](docs/screenshots/03-read-along-stories.jpg) | ![Parent Dashboard](docs/screenshots/04-parent-dashboard.jpg) |
| **Interactive Urdu Stories** with word-by-word tap audio glossary, Roman Urdu / English toggle, and voice recording clips. | **Multi-Child Progress Tracking**, 7-day practice chart, daily goal slider, saved voice clip player, and 36-letter mastery grid. |

---

## Core Modules & Features

### 1. Letter Tracing with Geometric Stroke Checking (`tracing_screen.dart` & `stroke_evaluator.dart`)
- **Full 36-Letter Curriculum**: Organized into traditional Urdu letter families (*Alif*, *Bay Family*, *Jeem Family*, *Daal & Ray*, *Seen & Saad*, *Toay & Ain*, *Fay & Kaaf*, *Laam to Yay*).
- **Interactive Touch Canvas**: Smooth finger/stylus drawing with selectable calligraphy ink colors, undo/clear controls, and optional guide visibility for freehand practice.
- **Animated Stroke Demo**: Shows where stroke #1 starts and glides right-to-left using an animated guide bead.
- **Geometric Stroke Verifier**: Evaluates drawn paths across four dimensions:
  1. **Body Coverage** — checks proximity against sampled checkpoints along the letter's strokes.
  2. **Corridor Precision** — measures how cleanly strokes follow the target trajectory.
  3. **Nuqta (Dot) Placement** — verifies that required dots above, inside, or below the letter were placed accurately.
  4. **Direction Flow** — confirms right-to-left / top-to-bottom stroke initiation.
- **Contextual Joining Shapes**: Displays *Isolated*, *Initial*, *Medial*, and *Final* forms for every letter.

### 2. Audio Lessons & Phone Voice Recording (`audio_service.dart`)
- **Urdu Pronunciation Playback**: Uses `flutter_tts` configured for `ur-PK` with both normal and **Slow** speed modes for clear articulation.
- **Live Voice Recording**: Uses the device microphone (`record` + `path_provider`) so children can record themselves saying letters or reading story pages and immediately play back their recording (`audioplayers`).
- **Cloud Backup for Parents**: Saved voice clips upload to **Firebase Storage** and link to the child's Firestore profile so parents can listen later.

### 3. Word & Picture Reading Games (`games_screen.dart`)
- **Picture Match**: Match illustrated objects (e.g., Mango / آم, Cat / بلی, Moon / چاند) to the correct Nastaliq word.
- **Sound Detective**: Hear a spoken Urdu word and identify its written form among four options.
- **Word Builder (*Harf Jorein*)**: Tap individual Urdu letter tiles right-to-left and watch them join naturally in Nastaliq script.

### 4. Short Bilingual Read-Along Stories (`stories_screen.dart`)
- Curated cultural stories (*Grandma's Mango Garden*, *The Joy of Eid Moon Night*, *My Friendly Green Parrot*).
- **Tap-Any-Word Glossary**: Tapping any Urdu word speaks it aloud and reveals its Roman Urdu pronunciation and English meaning.
- **Full-Page Read-Aloud & Child Voice Recording**: Children can listen to the full page or record themselves reading it aloud.

### 5. Parent Dashboard & Daily Streaks (`parent_dashboard_screen.dart`)
- **Multi-Child Profiles**: Switch between siblings (e.g., *Zoya*, *Ayaan*) or add new child profiles.
- **Daily Streaks & 7-Day Activity Chart**: Tracks daily practice minutes against a customizable daily goal slider (5–30 min/day).
- **Alphabet Mastery Matrix**: Color-coded 36-letter overview showing best accuracy percentages; tapping any letter launches a focused tracing session.
- **Optional Parent Math Gate**: Prevents accidental setting changes by kids.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Mobile Framework** | Flutter 3.x (Dart) |
| **Urdu Typography** | `google_fonts` — **Noto Nastaliq Urdu**, **Bricolage Grotesque**, **Plus Jakarta Sans** |
| **Backend & Database** | Firebase Authentication, Cloud Firestore, Firebase Storage |
| **Touch Drawing** | Flutter `CustomPainter` + `GestureDetector` |
| **Audio & Speech** | `flutter_tts` (`ur-PK`), `record`, `audioplayers`, `path_provider` |
| **State Management** | `provider` (`ChangeNotifier`) |
| **Web Preview** | React + TypeScript + Tailwind CSS (Vite) in `/src/` |

---

## Project Structure

```text
AlifGarden/
├── docs/
│   └── screenshots/                    # App screen visuals for documentation
│       ├── 01-trace-studio.jpg
│       ├── 02-reading-games.jpg
│       ├── 03-read-along-stories.jpg
│       └── 04-parent-dashboard.jpg
├── flutter_app/                        # Complete Flutter + Firebase mobile codebase
│   ├── pubspec.yaml                    # Flutter dependencies & font packages
│   ├── firestore.rules                 # Parent-scoped Firestore security rules
│   ├── README.md                       # Flutter-specific build instructions
│   └── lib/
│       ├── main.dart                   # App entrypoint, Firebase init, 4-tab navigation
│       ├── models/
│       │   └── urdu_models.dart        # Data models & Firestore serialization
│       ├── data/
│       │   └── urdu_curriculum.dart    # 36 letters, stroke coordinates, vocab, stories
│       ├── services/
│       │   ├── stroke_evaluator.dart   # Geometric stroke-checking algorithm
│       │   ├── audio_service.dart      # Urdu TTS, mic recording, & clip playback
│       │   └── firebase_progress_service.dart # Firestore, Auth, & Storage sync
│       └── screens/
│           ├── tracing_screen.dart     # Touch tracing studio & voice practice
│           ├── games_screen.dart       # Picture Match, Sound Detective, Word Builder
│           ├── stories_screen.dart     # Bilingual read-along story reader
│           └── parent_dashboard_screen.dart # Streaks, voice clips, & letter mastery
└── src/                                # Live interactive web preview (React + Vite)
```

---

## Getting Started (Flutter + Firebase)

### Prerequisites
- **Flutter SDK** (3.19 or newer) & **Dart** (3.3+)
- **Android Studio** / **Xcode** (for emulator or physical device)
- **Firebase CLI** & **FlutterFire CLI**

### 1. Clone the Repository & Install Dependencies
```bash
git clone https://github.com/abdi7367/AlifGarden.git
cd AlifGarden/flutter_app
flutter create . --project-name alifbay_urdu
flutter pub get
```

### 2. Configure Firebase
1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** (Anonymous or Email/Password), **Cloud Firestore**, and **Firebase Storage**.
3. Run FlutterFire CLI inside `flutter_app/`:
   ```bash
   dart pub global activate flutterfire_cli
   flutterfire configure
   ```
4. Deploy the provided Firestore security rules (`flutter_app/firestore.rules`) so each parent account can only read and write its own child profiles and recordings:
   ```bash
   firebase deploy --only firestore:rules
   ```

> **Note:** If you want to run a quick UI demo before connecting Firebase, `FirebaseProgressService` automatically falls back to seeded local profiles (*Zoya* and *Ayaan*) when `Firebase.apps` is empty.

### 3. Enable Phone Microphone Permissions
- **Android** (`android/app/src/main/AndroidManifest.xml`):
  ```xml
  <uses-permission android:name="android.permission.RECORD_AUDIO" />
  <uses-permission android:name="android.permission.INTERNET" />
  ```
- **iOS** (`ios/Runner/Info.plist`):
  ```xml
  <key>NSMicrophoneUsageDescription</key>
  <string>Used so children can record and listen back to their Urdu pronunciation.</string>
  ```

### 4. Run or Build the Android APK
Run directly on a connected phone or emulator:
```bash
flutter run
```
Or build an installable `.apk` locally (`flutter_app/build/app/outputs/flutter-apk/app-release.apk`):
```bash
flutter build apk --release
```
Alternatively, once pushed to GitHub, the included `.github/workflows/build-apk.yml` workflow automatically compiles `app-release.apk` in the **Actions** tab (`alifgarden-release-apk`) so you can download it directly onto your phone.

---

## Firestore Data Model

```text
parents/{parentUid}
  └── children/{childId}
        ├── name, age, dailyGoalMinutes, streakDays, totalStars
        ├── weeklyLog: [{ dateKey, dayLabel, minutes, starsEarned }]
        ├── completedStoryIds: [...]
        ├── letterProgress/{letterId}
        │     └── attempts, bestAccuracy, stars, mastered, lastPracticedAt
        └── recordings/{recordingId}
              └── label, urduText, context, durationSec, audioPathOrUrl, createdAt
```

---

## Running the Companion Web Preview (Optional)

To test the interactive Urdu tracing, games, stories, and parent dashboard directly in a desktop/mobile browser without Flutter installed:

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.
