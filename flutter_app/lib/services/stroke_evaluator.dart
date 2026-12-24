import 'dart:math';
import 'dart:ui';
import '../models/urdu_models.dart';

class StrokeCheckResult {
  final int accuracy;
  final int coverage;
  final int precision;
  final bool dotsCorrect;
  final bool directionCorrect;
  final int stars;
  final String praiseUrdu;
  final String headline;
  final String tip;

  const StrokeCheckResult({
    required this.accuracy,
    required this.coverage,
    required this.precision,
    required this.dotsCorrect,
    required this.directionCorrect,
    required this.stars,
    required this.praiseUrdu,
    required this.headline,
    required this.tip,
  });
}

class StrokeEvaluator {
  static double _distance(Offset a, Offset b) {
    return (a - b).distance;
  }

  static List<Offset> _samplePolyline(List<Offset> points, {double step = 4.5}) {
    if (points.length <= 1) return points;
    final sampled = <Offset>[];
    for (var i = 0; i < points.length - 1; i++) {
      final p1 = points[i];
      final p2 = points[i + 1];
      final segLen = (p2 - p1).distance;
      final count = max(1, (segLen / step).ceil());
      for (var s = 0; s < count; s++) {
        final t = s / count;
        sampled.add(Offset(
          p1.dx + (p2.dx - p1.dx) * t,
          p1.dy + (p2.dy - p1.dy) * t,
        ));
      }
    }
    sampled.add(points.last);
    return sampled;
  }

  /// Evaluates normalized 0..100 user strokes against the letter's StrokeGuide list.
  static StrokeCheckResult evaluate(
    List<StrokeGuide> guides,
    List<List<Offset>> userStrokes,
  ) {
    final allUserPoints = userStrokes.expand((s) => s).toList();
    if (allUserPoints.length < 4) {
      return const StrokeCheckResult(
        accuracy: 0,
        coverage: 0,
        precision: 0,
        dotsCorrect: false,
        directionCorrect: false,
        stars: 0,
        praiseUrdu: 'کوشش کریں',
        headline: 'Trace the letter first',
        tip: 'Follow the numbered guide strokes on the screen with your finger.',
      );
    }

    final mainStrokeGuides =
        guides.where((g) => g.type == StrokeGuideType.stroke).toList();
    final dotGuides =
        guides.where((g) => g.type == StrokeGuideType.dot).toList();

    final mainCheckpoints = mainStrokeGuides
        .expand((g) => _samplePolyline(g.points))
        .toList();
    final dotCheckpoints = dotGuides.map((g) => g.points.first).toList();
    final allCheckpoints = [...mainCheckpoints, ...dotCheckpoints];

    // 1. Coverage of main stroke body
    const double hitRadius = 14.5;
    int mainHits = 0;
    for (final cp in mainCheckpoints) {
      double minD = double.infinity;
      for (final pt in allUserPoints) {
        final d = _distance(cp, pt);
        if (d < minD) minD = d;
      }
      if (minD <= hitRadius) mainHits++;
    }
    final double mainCoverage =
        mainCheckpoints.isNotEmpty ? mainHits / mainCheckpoints.length : 1.0;

    // 2. Nuqta (dot) placement check
    const double dotRadius = 13.5;
    int dotsHit = 0;
    for (final dp in dotCheckpoints) {
      double minD = double.infinity;
      for (final pt in allUserPoints) {
        final d = _distance(dp, pt);
        if (d < minD) minD = d;
      }
      if (minD <= dotRadius) dotsHit++;
    }
    final bool dotsCorrect =
        dotCheckpoints.isEmpty || dotsHit == dotCheckpoints.length;
    final double dotRatio =
        dotCheckpoints.isNotEmpty ? dotsHit / dotCheckpoints.length : 1.0;

    // 3. Corridor precision
    const double corridorRadius = 16.5;
    int onTrackPoints = 0;
    for (final pt in allUserPoints) {
      double minD = double.infinity;
      for (final cp in allCheckpoints) {
        final d = _distance(cp, pt);
        if (d < minD) minD = d;
      }
      if (minD <= corridorRadius) onTrackPoints++;
    }
    final double precision = onTrackPoints / allUserPoints.length;

    // 4. Right-to-left / top-to-bottom stroke direction
    bool directionCorrect = true;
    if (mainStrokeGuides.isNotEmpty && userStrokes.isNotEmpty) {
      final primaryGuide = mainStrokeGuides.first.points;
      final guideStart = primaryGuide.first;
      final guideEnd = primaryGuide.last;

      final longestStroke = userStrokes.reduce(
        (a, b) => a.length >= b.length ? a : b,
      );
      if (longestStroke.length >= 4) {
        final userStart = longestStroke.first;
        final dStart = _distance(guideStart, userStart);
        final dEnd = _distance(guideEnd, userStart);
        if (dEnd + 8 < dStart) {
          directionCorrect = false;
        }
      }
    }

    double rawAccuracy = mainCoverage * 55 +
        precision * 27 +
        dotRatio * 13 +
        (directionCorrect ? 5 : 0);

    if (!dotsCorrect && dotCheckpoints.isNotEmpty) {
      rawAccuracy = min(rawAccuracy, 76);
    }

    final int accuracy = rawAccuracy.round().clamp(12, 99);
    final int coveragePct = (mainCoverage * 100).round();
    final int precisionPct = (precision * 100).round();

    int stars = 0;
    String praiseUrdu = 'دوبارہ کوشش';
    String headline = 'Let’s try once more together';
    String tip = 'Tap Watch Demo first, then trace gently along the dashed guide line.';

    if (accuracy >= 88 && dotsCorrect) {
      stars = 3;
      praiseUrdu = 'شاباش!';
      headline = 'Shabash! Beautiful Nastaliq shape';
      tip = directionCorrect
          ? 'Smooth direction, steady lines, and crisp dot placement.'
          : 'Great shape! Next time start right on circle 1 for authentic flow.';
    } else if (accuracy >= 72) {
      stars = 2;
      praiseUrdu = 'بہت خوب!';
      headline = 'Bohat Khoob! Very close';
      if (!dotsCorrect) {
        tip = 'Don’t forget the dots (nuqta) — tap gently on the marked dot circles!';
      } else if (!directionCorrect) {
        tip = 'Nice shape! Try starting from circle 1 and gliding right-to-left.';
      } else {
        tip = 'Almost three stars! Trace smoothly all the way to the end of the stroke.';
      }
    } else if (accuracy >= 52) {
      stars = 1;
      praiseUrdu = 'اچھی کوشش';
      headline = 'Good start — let’s refine it';
      tip = !dotsCorrect
          ? 'Trace the full body curve and place every dot in its circle.'
          : 'Try tracing from start to finish without stopping early.';
    }

    return StrokeCheckResult(
      accuracy: accuracy,
      coverage: coveragePct,
      precision: precisionPct,
      dotsCorrect: dotsCorrect,
      directionCorrect: directionCorrect,
      stars: stars,
      praiseUrdu: praiseUrdu,
      headline: headline,
      tip: tip,
    );
  }
}
