import 'dart:io';
import 'dart:math';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_storage/firebase_storage.dart';
import 'package:flutter/foundation.dart';
import 'package:intl/intl.dart';
import '../models/urdu_models.dart';

class FirebaseProgressService extends ChangeNotifier {
  bool firebaseEnabled = false;
  bool showRomanHelper = true;
  bool requireParentGate = false;

  late List<ChildProfile> _children;
  late String _activeChildId;

  FirebaseProgressService() {
    _children = _buildSeedChildren();
    _activeChildId = _children.first.id;
  }

  List<ChildProfile> get children => List.unmodifiable(_children);
  ChildProfile get activeChild =>
      _children.firstWhere((c) => c.id == _activeChildId, orElse: () => _children.first);

  Future<void> initialize() async {
    if (Firebase.apps.isEmpty) {
      // Runs smoothly in offline/demo mode until `flutterfire configure` is added.
      firebaseEnabled = false;
      notifyListeners();
      return;
    }

    try {
      final auth = FirebaseAuth.instance;
      if (auth.currentUser == null) {
        await auth.signInAnonymously();
      }
      firebaseEnabled = auth.currentUser != null;
      if (firebaseEnabled) {
        await _syncFromFirestore(auth.currentUser!.uid);
      }
    } catch (e) {
      debugPrint('Firebase sync unavailable, using local state: $e');
      firebaseEnabled = false;
    }
    notifyListeners();
  }

  Future<void> _syncFromFirestore(String parentUid) async {
    final db = FirebaseFirestore.instance;
    final childrenSnap = await db
        .collection('parents')
        .doc(parentUid)
        .collection('children')
        .get();

    if (childrenSnap.docs.isEmpty) {
      // Seed initial child profiles into Firestore for first-time setup
      for (final child in _children) {
        await _persistChildDocument(parentUid, child);
      }
      return;
    }

    final loaded = <ChildProfile>[];
    for (final doc in childrenSnap.docs) {
      final data = doc.data();
      final lettersSnap = await doc.reference.collection('letterProgress').get();
      final letterMap = <String, LetterProgress>{};
      for (final lDoc in lettersSnap.docs) {
        letterMap[lDoc.id] = LetterProgress.fromMap(lDoc.data());
      }

      final recSnap = await doc.reference
          .collection('recordings')
          .orderBy('createdAt', descending: true)
          .limit(12)
          .get();
      final recs = recSnap.docs.map((r) => VoiceRecording.fromMap(r.data())).toList();

      final rawLog = (data['weeklyLog'] as List<dynamic>? ?? []);
      final weekly = rawLog.isNotEmpty
          ? rawLog
              .map((item) => DailyActivity.fromMap(Map<String, dynamic>.from(item as Map)))
              .toList()
          : _buildLastSevenDays([0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0]);

      loaded.add(
        ChildProfile(
          id: doc.id,
          name: data['name'] as String? ?? 'Child',
          age: (data['age'] as num?)?.toInt() ?? 6,
          dailyGoalMinutes: (data['dailyGoalMinutes'] as num?)?.toInt() ?? 15,
          streakDays: (data['streakDays'] as num?)?.toInt() ?? 1,
          totalStars: (data['totalStars'] as num?)?.toInt() ?? 0,
          gamesPlayed: (data['gamesPlayed'] as num?)?.toInt() ?? 0,
          gamesCorrect: (data['gamesCorrect'] as num?)?.toInt() ?? 0,
          gamesTotalQuestions: (data['gamesTotalQuestions'] as num?)?.toInt() ?? 0,
          completedStoryIds: List<String>.from(data['completedStoryIds'] as List? ?? const []),
          letterProgress: letterMap,
          weeklyLog: weekly,
          recordings: recs,
        ),
      );
    }

    if (loaded.isNotEmpty) {
      _children = loaded;
      _activeChildId = loaded.first.id;
    }
  }

  Future<void> _persistChildDocument(String parentUid, ChildProfile child) async {
    final db = FirebaseFirestore.instance;
    final ref = db.collection('parents').doc(parentUid).collection('children').doc(child.id);
    await ref.set({
      'name': child.name,
      'age': child.age,
      'dailyGoalMinutes': child.dailyGoalMinutes,
      'streakDays': child.streakDays,
      'totalStars': child.totalStars,
      'gamesPlayed': child.gamesPlayed,
      'gamesCorrect': child.gamesCorrect,
      'gamesTotalQuestions': child.gamesTotalQuestions,
      'completedStoryIds': child.completedStoryIds,
      'weeklyLog': child.weeklyLog.map((d) => d.toMap()).toList(),
      'updatedAt': FieldValue.serverTimestamp(),
    }, SetOptions(merge: true));
  }

  void switchChild(String childId) {
    _activeChildId = childId;
    notifyListeners();
  }

  Future<void> addChild(String name, int age) async {
    final trimmed = name.trim();
    if (trimmed.isEmpty) return;

    final newChild = ChildProfile(
      id: 'child_${DateTime.now().millisecondsSinceEpoch}',
      name: trimmed,
      age: age,
      dailyGoalMinutes: 15,
      streakDays: 1,
      totalStars: 0,
      gamesPlayed: 0,
      gamesCorrect: 0,
      gamesTotalQuestions: 0,
      completedStoryIds: const [],
      letterProgress: const {},
      weeklyLog: _buildLastSevenDays([0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0]),
      recordings: const [],
    );

    _children = [..._children, newChild];
    _activeChildId = newChild.id;
    notifyListeners();

    if (firebaseEnabled && FirebaseAuth.instance.currentUser != null) {
      await _persistChildDocument(FirebaseAuth.instance.currentUser!.uid, newChild);
    }
  }

  ChildProfile _applyMinutesAndStars(ChildProfile child, int addMinutes, int addStars) {
    final todayKey = DateFormat('yyyy-MM-dd').format(DateTime.now());
    final prevTodayMinutes = child.weeklyLog.isNotEmpty ? child.weeklyLog.last.minutes : 0;

    final updatedLog = <DailyActivity>[];
    for (var i = 0; i < child.weeklyLog.length; i++) {
      final entry = child.weeklyLog[i];
      if (entry.dateKey == todayKey || i == child.weeklyLog.length - 1) {
        updatedLog.add(entry.copyWith(
          minutes: entry.minutes + addMinutes,
          starsEarned: entry.starsEarned + addStars,
        ));
      } else {
        updatedLog.add(entry);
      }
    }

    final nextStreak = (prevTodayMinutes == 0 && addMinutes > 0)
        ? child.streakDays + 1
        : max(1, child.streakDays);

    return child.copyWith(
      streakDays: nextStreak,
      totalStars: child.totalStars + addStars,
      weeklyLog: updatedLog,
    );
  }

  Future<void> logLetterTrace(String letterId, int accuracy, int stars) async {
    final current = activeChild;
    final existing = current.letterProgress[letterId];
    final prevStars = existing?.stars ?? 0;
    final starDelta = max(0, stars - prevStars) + (stars > 0 ? 1 : 0);
    final bestAcc = max(existing?.bestAccuracy ?? 0, accuracy);
    final bestStars = max(prevStars, stars);

    final updatedLetter = LetterProgress(
      letterId: letterId,
      attempts: (existing?.attempts ?? 0) + 1,
      bestAccuracy: bestAcc,
      stars: bestStars,
      mastered: bestAcc >= 80,
      lastPracticedAt: DateTime.now(),
    );

    final updatedMap = Map<String, LetterProgress>.from(current.letterProgress)
      ..[letterId] = updatedLetter;

    final nextChild = _applyMinutesAndStars(
      current.copyWith(letterProgress: updatedMap),
      2,
      starDelta,
    );

    _replaceChild(nextChild);

    if (firebaseEnabled && FirebaseAuth.instance.currentUser != null) {
      final uid = FirebaseAuth.instance.currentUser!.uid;
      await _persistChildDocument(uid, nextChild);
      await FirebaseFirestore.instance
          .collection('parents')
          .doc(uid)
          .collection('children')
          .doc(nextChild.id)
          .collection('letterProgress')
          .doc(letterId)
          .set(updatedLetter.toMap(), SetOptions(merge: true));
    }
  }

  Future<void> logGameRound(int correct, int total) async {
    final current = activeChild;
    final earnedStars = max(1, ((correct / max(1, total)) * 4).round());

    final nextChild = _applyMinutesAndStars(
      current.copyWith(
        gamesPlayed: current.gamesPlayed + 1,
        gamesCorrect: current.gamesCorrect + correct,
        gamesTotalQuestions: current.gamesTotalQuestions + total,
      ),
      3,
      earnedStars,
    );

    _replaceChild(nextChild);

    if (firebaseEnabled && FirebaseAuth.instance.currentUser != null) {
      await _persistChildDocument(FirebaseAuth.instance.currentUser!.uid, nextChild);
    }
  }

  Future<void> logStoryComplete(String storyId) async {
    final current = activeChild;
    final alreadyDone = current.completedStoryIds.contains(storyId);
    final updatedStories = alreadyDone
        ? current.completedStoryIds
        : [...current.completedStoryIds, storyId];

    final nextChild = _applyMinutesAndStars(
      current.copyWith(completedStoryIds: updatedStories),
      4,
      alreadyDone ? 1 : 4,
    );

    _replaceChild(nextChild);

    if (firebaseEnabled && FirebaseAuth.instance.currentUser != null) {
      await _persistChildDocument(FirebaseAuth.instance.currentUser!.uid, nextChild);
    }
  }

  Future<void> saveVoiceRecording({
    required String label,
    required String urduText,
    required String context,
    required int durationSec,
    required String localFilePath,
  }) async {
    final recId = 'rec_${DateTime.now().millisecondsSinceEpoch}';
    String storedPathOrUrl = localFilePath;

    if (firebaseEnabled && FirebaseAuth.instance.currentUser != null) {
      try {
        final uid = FirebaseAuth.instance.currentUser!.uid;
        final storageRef = FirebaseStorage.instance
            .ref('parents/$uid/children/${activeChild.id}/recordings/$recId.m4a');
        await storageRef.putFile(File(localFilePath));
        storedPathOrUrl = await storageRef.getDownloadURL();
      } catch (e) {
        debugPrint('Storage upload skipped, keeping local audio file: $e');
      }
    }

    final entry = VoiceRecording(
      id: recId,
      label: label,
      urduText: urduText,
      context: context,
      durationSec: durationSec,
      audioPathOrUrl: storedPathOrUrl,
      createdAt: DateTime.now(),
    );

    final nextChild = _applyMinutesAndStars(
      activeChild.copyWith(
        recordings: [entry, ...activeChild.recordings].take(12).toList(),
      ),
      1,
      1,
    );

    _replaceChild(nextChild);

    if (firebaseEnabled && FirebaseAuth.instance.currentUser != null) {
      final uid = FirebaseAuth.instance.currentUser!.uid;
      await _persistChildDocument(uid, nextChild);
      await FirebaseFirestore.instance
          .collection('parents')
          .doc(uid)
          .collection('children')
          .doc(nextChild.id)
          .collection('recordings')
          .doc(recId)
          .set(entry.toMap());
    }
  }

  Future<void> deleteRecording(String recordingId) async {
    final nextChild = activeChild.copyWith(
      recordings: activeChild.recordings.where((r) => r.id != recordingId).toList(),
    );
    _replaceChild(nextChild);

    if (firebaseEnabled && FirebaseAuth.instance.currentUser != null) {
      final uid = FirebaseAuth.instance.currentUser!.uid;
      await FirebaseFirestore.instance
          .collection('parents')
          .doc(uid)
          .collection('children')
          .doc(nextChild.id)
          .collection('recordings')
          .doc(recordingId)
          .delete();
    }
  }

  Future<void> updateDailyGoal(int minutes) async {
    final nextChild = activeChild.copyWith(dailyGoalMinutes: minutes);
    _replaceChild(nextChild);
    if (firebaseEnabled && FirebaseAuth.instance.currentUser != null) {
      await _persistChildDocument(FirebaseAuth.instance.currentUser!.uid, nextChild);
    }
  }

  void toggleRomanHelper(bool value) {
    showRomanHelper = value;
    notifyListeners();
  }

  void toggleParentGate(bool value) {
    requireParentGate = value;
    notifyListeners();
  }

  void _replaceChild(ChildProfile updated) {
    _children = _children
        .map((c) => c.id == updated.id ? updated : c)
        .toList();
    notifyListeners();
  }

  static List<DailyActivity> _buildLastSevenDays(
      List<int> minutesArr, List<int> starsArr) {
    final now = DateTime.now();
    final list = <DailyActivity>[];
    for (var i = 6; i >= 0; i--) {
      final d = now.subtract(Duration(days: i));
      final idx = 6 - i;
      list.add(DailyActivity(
        dateKey: DateFormat('yyyy-MM-dd').format(d),
        dayLabel: DateFormat('E').format(d),
        minutes: minutesArr[idx],
        starsEarned: starsArr[idx],
      ));
    }
    return list;
  }

  static List<ChildProfile> _buildSeedChildren() {
    final now = DateTime.now();
    return [
      ChildProfile(
        id: 'child_zoya',
        name: 'Zoya',
        age: 6,
        dailyGoalMinutes: 15,
        streakDays: 5,
        totalStars: 42,
        gamesPlayed: 8,
        gamesCorrect: 41,
        gamesTotalQuestions: 48,
        completedStoryIds: const ['nani-mango-garden'],
        letterProgress: {
          'alif': LetterProgress(letterId: 'alif', attempts: 4, bestAccuracy: 96, stars: 3, mastered: true, lastPracticedAt: now),
          'bay': LetterProgress(letterId: 'bay', attempts: 5, bestAccuracy: 92, stars: 3, mastered: true, lastPracticedAt: now),
          'pay': LetterProgress(letterId: 'pay', attempts: 3, bestAccuracy: 89, stars: 3, mastered: true, lastPracticedAt: now),
          'tay': LetterProgress(letterId: 'tay', attempts: 4, bestAccuracy: 85, stars: 2, mastered: true, lastPracticedAt: now),
          'daal': LetterProgress(letterId: 'daal', attempts: 3, bestAccuracy: 91, stars: 3, mastered: true, lastPracticedAt: now),
          'ray': LetterProgress(letterId: 'ray', attempts: 2, bestAccuracy: 88, stars: 3, mastered: true, lastPracticedAt: now),
        },
        weeklyLog: _buildLastSevenDays([12, 0, 14, 18, 15, 20, 11], [6, 0, 7, 9, 8, 10, 5]),
        recordings: const [],
      ),
      ChildProfile(
        id: 'child_ayaan',
        name: 'Ayaan',
        age: 8,
        dailyGoalMinutes: 20,
        streakDays: 3,
        totalStars: 68,
        gamesPlayed: 14,
        gamesCorrect: 76,
        gamesTotalQuestions: 84,
        completedStoryIds: const ['nani-mango-garden', 'chand-raat-joy'],
        letterProgress: {
          'alif': LetterProgress(letterId: 'alif', attempts: 3, bestAccuracy: 97, stars: 3, mastered: true, lastPracticedAt: now),
          'bay': LetterProgress(letterId: 'bay', attempts: 3, bestAccuracy: 94, stars: 3, mastered: true, lastPracticedAt: now),
          'jeem': LetterProgress(letterId: 'jeem', attempts: 4, bestAccuracy: 88, stars: 3, mastered: true, lastPracticedAt: now),
          'seen': LetterProgress(letterId: 'seen', attempts: 3, bestAccuracy: 87, stars: 3, mastered: true, lastPracticedAt: now),
          'laam': LetterProgress(letterId: 'laam', attempts: 3, bestAccuracy: 89, stars: 3, mastered: true, lastPracticedAt: now),
        },
        weeklyLog: _buildLastSevenDays([22, 18, 0, 0, 16, 21, 14], [11, 9, 0, 0, 8, 12, 7]),
        recordings: const [],
      ),
    ];
  }
}
