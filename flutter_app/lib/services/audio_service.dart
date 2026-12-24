import 'dart:async';
import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_tts/flutter_tts.dart';
import 'package:path_provider/path_provider.dart';
import 'package:record/record.dart';

class AudioService extends ChangeNotifier {
  final FlutterTts _tts = FlutterTts();
  final AudioRecorder _recorder = AudioRecorder();
  final AudioPlayer _player = AudioPlayer();

  bool _ttsInitialized = false;
  bool isSpeaking = false;
  bool isRecording = false;
  bool isPlayingClip = false;
  String? currentRecordingPath;
  int lastDurationSec = 0;
  String? errorMessage;

  DateTime? _recordStartTime;

  Future<void> _ensureTtsInit() async {
    if (_ttsInitialized) return;
    _ttsInitialized = true;

    await _tts.setLanguage('ur-PK');
    await _tts.setPitch(1.05);
    await _tts.setVolume(1.0);

    _tts.setStartHandler(() {
      isSpeaking = true;
      notifyListeners();
    });

    _tts.setCompletionHandler(() {
      isSpeaking = false;
      notifyListeners();
    });

    _tts.setErrorHandler((_) {
      isSpeaking = false;
      notifyListeners();
    });

    _player.onPlayerComplete.listen((_) {
      isPlayingClip = false;
      notifyListeners();
    });
  }

  Future<void> speakUrdu(String text, {double rate = 0.45}) async {
    await _ensureTtsInit();
    await _tts.stop();
    await _tts.setSpeechRate(rate);
    await _tts.speak(text);
  }

  Future<void> stopSpeaking() async {
    await _tts.stop();
    isSpeaking = false;
    notifyListeners();
  }

  Future<void> startRecording(String filePrefix) async {
    errorMessage = null;
    try {
      final hasPermission = await _recorder.hasPermission();
      if (!hasPermission) {
        errorMessage = 'Please allow microphone permission to record your voice.';
        notifyListeners();
        return;
      }

      final dir = await getApplicationDocumentsDirectory();
      final path =
          '${dir.path}/${filePrefix}_${DateTime.now().millisecondsSinceEpoch}.m4a';

      await _recorder.start(
        const RecordConfig(encoder: AudioEncoder.aacLc, bitRate: 96000),
        path: path,
      );

      _recordStartTime = DateTime.now();
      currentRecordingPath = path;
      isRecording = true;
      notifyListeners();
    } catch (e) {
      errorMessage = 'Could not start recording: $e';
      isRecording = false;
      notifyListeners();
    }
  }

  Future<void> stopRecording() async {
    if (!isRecording) return;
    try {
      final path = await _recorder.stop();
      if (path != null) {
        currentRecordingPath = path;
      }
      if (_recordStartTime != null) {
        lastDurationSec = DateTime.now()
            .difference(_recordStartTime!)
            .inSeconds
            .clamp(1, 60);
      }
    } catch (e) {
      errorMessage = 'Could not finish recording: $e';
    } finally {
      isRecording = false;
      notifyListeners();
    }
  }

  Future<void> playRecording([String? pathOrUrl]) async {
    final target = pathOrUrl ?? currentRecordingPath;
    if (target == null || target.isEmpty) return;

    try {
      await _player.stop();
      isPlayingClip = true;
      notifyListeners();

      if (target.startsWith('http://') || target.startsWith('https://')) {
        await _player.play(UrlSource(target));
      } else {
        await _player.play(DeviceFileSource(target));
      }
    } catch (e) {
      isPlayingClip = false;
      errorMessage = 'Playback failed: $e';
      notifyListeners();
    }
  }

  Future<void> stopPlayback() async {
    await _player.stop();
    isPlayingClip = false;
    notifyListeners();
  }

  void clearCurrentRecording() {
    currentRecordingPath = null;
    lastDurationSec = 0;
    errorMessage = null;
    notifyListeners();
  }

  @override
  void dispose() {
    _tts.stop();
    _recorder.dispose();
    _player.dispose();
    super.dispose();
  }
}
