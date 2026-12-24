# AlifGarden (AlifBay) — Flutter + Firebase Mobile App

An interactive Urdu reading and writing app designed for children growing up abroad, featuring **Noto Nastaliq Urdu** typography, touch stroke tracing with geometric verification, Urdu text-to-speech (`flutter_tts`), microphone voice recording (`record` + `audioplayers`), reading games, bilingual read-along stories, daily streaks, and a parent dashboard synced with Firebase.

## Screen Previews

| Letter Tracing & Audio Studio | Reading & Word Games |
| :---: | :---: |
| ![Letter Tracing Studio](docs/screenshots/01-trace-studio.jpg) | ![Reading Games](docs/screenshots/02-reading-games.jpg) |

| Bilingual Read-Along Stories | Parent Dashboard & Daily Streaks |
| :---: | :---: |
| ![Read-Along Stories](docs/screenshots/03-read-along-stories.jpg) | ![Parent Dashboard](docs/screenshots/04-parent-dashboard.jpg) |

## Project Structure

- `lib/main.dart` — App entry point, Firebase initialization, Google Fonts theme (`Noto Nastaliq Urdu` + `Plus Jakarta Sans`), and 4-tab navigation.
- `lib/models/urdu_models.dart` — Data models for letters, stroke guides, stories, child profiles, streaks, and voice recordings.
- `lib/data/urdu_curriculum.dart` — Full 36-letter Urdu alphabet with stroke paths, joining shapes, vocabulary bank, and bilingual stories.
- `lib/services/stroke_evaluator.dart` — Touch stroke analyzer checking path coverage, corridor precision, nuqta (dot) placement, and right-to-left direction.
- `lib/services/audio_service.dart` — `flutter_tts` (`ur-PK`) pronunciation playback, slow mode, and `record` + `audioplayers` microphone recording/playback.
- `lib/services/firebase_progress_service.dart` — Cloud Firestore + Firebase Auth + Firebase Storage integration for streaks, mastery, and saved voice clips (with local demo fallback if Firebase is not yet configured).
- `lib/screens/tracing_screen.dart` — Touch tracing canvas (`CustomPainter`), animated stroke demo, stroke checker, and voice recorder.
- `lib/screens/games_screen.dart` — Picture Match, Sound Detective, and Word Builder (*Harf Jorein*).
- `lib/screens/stories_screen.dart` — Illustrated bilingual stories with tap-any-word audio glossary and read-aloud highlighting.
- `lib/screens/parent_dashboard_screen.dart` — Multi-child switcher, 7-day streak chart, daily goal slider, voice recording playback, and 36-letter mastery grid.

## Setup Instructions

1. Ensure Flutter SDK (3.19+) and Android Studio / Xcode are installed.
2. In the `flutter_app` directory, generate platform folders (`android/`, `ios/`) if not already present:
   ```bash
   flutter create . --project-name alifbay_urdu
   flutter pub get
   ```
3. Configure Firebase using FlutterFire CLI:
   ```bash
   dart pub global activate flutterfire_cli
   flutterfire configure
   ```
   Enable **Authentication** (Email/Password or Anonymous), **Cloud Firestore**, and **Firebase Storage** in your Firebase console, then deploy `firestore.rules`.
4. Add microphone permissions:
   - **Android** (`android/app/src/main/AndroidManifest.xml`):
     `<uses-permission android:name="android.permission.RECORD_AUDIO" />`
   - **iOS** (`ios/Runner/Info.plist`):
     `NSMicrophoneUsageDescription` = `"Used so children can record and listen to their Urdu pronunciation."`
5. Run on a connected device or emulator:
   ```bash
   flutter run
   ```
