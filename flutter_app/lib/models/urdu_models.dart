import 'dart:ui';

enum StrokeGuideType { stroke, dot }

class StrokeGuide {
  final String id;
  final StrokeGuideType type;
  final String label;
  /// Normalized 0..100 coordinates inside the tracing box
  final List<Offset> points;

  const StrokeGuide({
    required this.id,
    required this.type,
    required this.label,
    required this.points,
  });
}

class LetterForms {
  final String isolated;
  final String initial;
  final String medial;
  final String finalForm;
  final bool connectsLeft;

  const LetterForms({
    required this.isolated,
    required this.initial,
    required this.medial,
    required this.finalForm,
    required this.connectsLeft,
  });
}

class ExampleWord {
  final String urdu;
  final String roman;
  final String english;
  final String emoji;

  const ExampleWord({
    required this.urdu,
    required this.roman,
    required this.english,
    required this.emoji,
  });
}

class UrduLetter {
  final String id;
  final int index;
  final String char;
  final String name;
  final String urduName;
  final String family;
  final String phonetic;
  final String pronunciationTip;
  final LetterForms forms;
  final ExampleWord exampleWord;
  final List<StrokeGuide> strokes;

  const UrduLetter({
    required this.id,
    required this.index,
    required this.char,
    required this.name,
    required this.urduName,
    required this.family,
    required this.phonetic,
    required this.pronunciationTip,
    required this.forms,
    required this.exampleWord,
    required this.strokes,
  });
}

class WordVocab {
  final String id;
  final String urdu;
  final String roman;
  final String english;
  final String category;
  final String emoji;
  final List<String> letters;
  final String hint;

  const WordVocab({
    required this.id,
    required this.urdu,
    required this.roman,
    required this.english,
    required this.category,
    required this.emoji,
    required this.letters,
    required this.hint,
  });
}

class StoryWord {
  final String urdu;
  final String roman;
  final String english;

  const StoryWord({
    required this.urdu,
    required this.roman,
    required this.english,
  });
}

class StoryPage {
  final int pageNumber;
  final String urduSentence;
  final String romanSentence;
  final String englishSentence;
  final List<StoryWord> words;

  const StoryPage({
    required this.pageNumber,
    required this.urduSentence,
    required this.romanSentence,
    required this.englishSentence,
    required this.words,
  });
}

class UrduStory {
  final String id;
  final String titleUrdu;
  final String titleRoman;
  final String titleEnglish;
  final String level;
  final int durationMinutes;
  final String summary;
  final Color bannerColor;
  final List<StoryPage> pages;

  const UrduStory({
    required this.id,
    required this.titleUrdu,
    required this.titleRoman,
    required this.titleEnglish,
    required this.level,
    required this.durationMinutes,
    required this.summary,
    required this.bannerColor,
    required this.pages,
  });
}

class LetterProgress {
  final String letterId;
  final int attempts;
  final int bestAccuracy;
  final int stars;
  final bool mastered;
  final DateTime lastPracticedAt;

  const LetterProgress({
    required this.letterId,
    required this.attempts,
    required this.bestAccuracy,
    required this.stars,
    required this.mastered,
    required this.lastPracticedAt,
  });

  Map<String, dynamic> toMap() => {
        'letterId': letterId,
        'attempts': attempts,
        'bestAccuracy': bestAccuracy,
        'stars': stars,
        'mastered': mastered,
        'lastPracticedAt': lastPracticedAt.toIso8601String(),
      };

  factory LetterProgress.fromMap(Map<String, dynamic> map) => LetterProgress(
        letterId: map['letterId'] as String? ?? '',
        attempts: (map['attempts'] as num?)?.toInt() ?? 0,
        bestAccuracy: (map['bestAccuracy'] as num?)?.toInt() ?? 0,
        stars: (map['stars'] as num?)?.toInt() ?? 0,
        mastered: map['mastered'] as bool? ?? false,
        lastPracticedAt: DateTime.tryParse(map['lastPracticedAt'] as String? ?? '') ?? DateTime.now(),
      );
}

class VoiceRecording {
  final String id;
  final String label;
  final String urduText;
  final String context; // 'letter' | 'story'
  final int durationSec;
  final String audioPathOrUrl;
  final DateTime createdAt;

  const VoiceRecording({
    required this.id,
    required this.label,
    required this.urduText,
    required this.context,
    required this.durationSec,
    required this.audioPathOrUrl,
    required this.createdAt,
  });

  Map<String, dynamic> toMap() => {
        'id': id,
        'label': label,
        'urduText': urduText,
        'context': context,
        'durationSec': durationSec,
        'audioPathOrUrl': audioPathOrUrl,
        'createdAt': createdAt.toIso8601String(),
      };

  factory VoiceRecording.fromMap(Map<String, dynamic> map) => VoiceRecording(
        id: map['id'] as String? ?? '',
        label: map['label'] as String? ?? '',
        urduText: map['urduText'] as String? ?? '',
        context: map['context'] as String? ?? 'letter',
        durationSec: (map['durationSec'] as num?)?.toInt() ?? 1,
        audioPathOrUrl: map['audioPathOrUrl'] as String? ?? '',
        createdAt: DateTime.tryParse(map['createdAt'] as String? ?? '') ?? DateTime.now(),
      );
}

class DailyActivity {
  final String dateKey;
  final String dayLabel;
  final int minutes;
  final int starsEarned;

  const DailyActivity({
    required this.dateKey,
    required this.dayLabel,
    required this.minutes,
    required this.starsEarned,
  });

  DailyActivity copyWith({int? minutes, int? starsEarned}) => DailyActivity(
        dateKey: dateKey,
        dayLabel: dayLabel,
        minutes: minutes ?? this.minutes,
        starsEarned: starsEarned ?? this.starsEarned,
      );

  Map<String, dynamic> toMap() => {
        'dateKey': dateKey,
        'dayLabel': dayLabel,
        'minutes': minutes,
        'starsEarned': starsEarned,
      };

  factory DailyActivity.fromMap(Map<String, dynamic> map) => DailyActivity(
        dateKey: map['dateKey'] as String? ?? '',
        dayLabel: map['dayLabel'] as String? ?? '',
        minutes: (map['minutes'] as num?)?.toInt() ?? 0,
        starsEarned: (map['starsEarned'] as num?)?.toInt() ?? 0,
      );
}

class ChildProfile {
  final String id;
  final String name;
  final int age;
  final int dailyGoalMinutes;
  final int streakDays;
  final int totalStars;
  final int gamesPlayed;
  final int gamesCorrect;
  final int gamesTotalQuestions;
  final List<String> completedStoryIds;
  final Map<String, LetterProgress> letterProgress;
  final List<DailyActivity> weeklyLog;
  final List<VoiceRecording> recordings;

  const ChildProfile({
    required this.id,
    required this.name,
    required this.age,
    required this.dailyGoalMinutes,
    required this.streakDays,
    required this.totalStars,
    required this.gamesPlayed,
    required this.gamesCorrect,
    required this.gamesTotalQuestions,
    required this.completedStoryIds,
    required this.letterProgress,
    required this.weeklyLog,
    required this.recordings,
  });

  ChildProfile copyWith({
    String? name,
    int? age,
    int? dailyGoalMinutes,
    int? streakDays,
    int? totalStars,
    int? gamesPlayed,
    int? gamesCorrect,
    int? gamesTotalQuestions,
    List<String>? completedStoryIds,
    Map<String, LetterProgress>? letterProgress,
    List<DailyActivity>? weeklyLog,
    List<VoiceRecording>? recordings,
  }) {
    return ChildProfile(
      id: id,
      name: name ?? this.name,
      age: age ?? this.age,
      dailyGoalMinutes: dailyGoalMinutes ?? this.dailyGoalMinutes,
      streakDays: streakDays ?? this.streakDays,
      totalStars: totalStars ?? this.totalStars,
      gamesPlayed: gamesPlayed ?? this.gamesPlayed,
      gamesCorrect: gamesCorrect ?? this.gamesCorrect,
      gamesTotalQuestions: gamesTotalQuestions ?? this.gamesTotalQuestions,
      completedStoryIds: completedStoryIds ?? this.completedStoryIds,
      letterProgress: letterProgress ?? this.letterProgress,
      weeklyLog: weeklyLog ?? this.weeklyLog,
      recordings: recordings ?? this.recordings,
    );
  }
}
