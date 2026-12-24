import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../data/urdu_curriculum.dart';
import '../models/urdu_models.dart';
import '../services/audio_service.dart';
import '../services/firebase_progress_service.dart';
import '../services/stroke_evaluator.dart';

class TracingScreen extends StatefulWidget {
  final String selectedLetterId;
  final ValueChanged<String> onSelectLetter;

  const TracingScreen({
    super.key,
    required this.selectedLetterId,
    required this.onSelectLetter,
  });

  @override
  State<TracingScreen> createState() => _TracingScreenState();
}

class _TracingScreenState extends State<TracingScreen>
    with SingleTickerProviderStateMixin {
  String _selectedFamily = 'All';
  Color _inkColor = const Color(0xFF047857);
  bool _showGuide = true;
  bool _savedClip = false;
  List<List<Offset>> _strokes = [];
  List<Offset> _currentStroke = [];
  StrokeCheckResult? _result;

  late final AnimationController _demoController;

  static const _inkPalette = [
    Color(0xFF047857),
    Color(0xFF0F172A),
    Color(0xFF1D4ED8),
    Color(0xFFB45309),
  ];

  @override
  void initState() {
    super.initState();
    _demoController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2200),
    )..addStatusListener((status) {
        if (status == AnimationStatus.completed) {
          setState(() {});
        }
      });
  }

  @override
  void didUpdateWidget(covariant TracingScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.selectedLetterId != widget.selectedLetterId) {
      _resetCanvasForNewLetter();
    }
  }

  void _resetCanvasForNewLetter() {
    _demoController.stop();
    _demoController.reset();
    setState(() {
      _strokes = [];
      _currentStroke = [];
      _result = null;
      _savedClip = false;
    });
    context.read<AudioService>().clearCurrentRecording();
  }

  @override
  void dispose() {
    _demoController.dispose();
    super.dispose();
  }

  UrduLetter get _letter => urduAlphabet.firstWhere(
        (l) => l.id == widget.selectedLetterId,
        orElse: () => urduAlphabet.first,
      );

  Offset _toNormalized(Offset localPos, Size size) {
    final x = (localPos.dx / size.width * 100).clamp(0.0, 100.0);
    final y = (localPos.dy / size.height * 100).clamp(0.0, 100.0);
    return Offset(x, y);
  }

  Offset? _computeDemoCursor() {
    if (!_demoController.isAnimating) return null;
    final tGlobal = _demoController.value;
    final guides = _letter.strokes;
    if (guides.isEmpty) return null;

    final segments = <({Offset from, Offset to})>[];
    for (final g in guides) {
      if (g.type == StrokeGuideType.dot) {
        segments.add((from: g.points.first, to: g.points.first));
      } else {
        for (var i = 0; i < g.points.length - 1; i++) {
          segments.add((from: g.points[i], to: g.points[i + 1]));
        }
      }
    }
    if (segments.isEmpty) return null;

    final scaled = tGlobal * segments.length;
    final idx = scaled.floor().clamp(0, segments.length - 1);
    final localT = scaled - idx;
    final seg = segments[idx];
    return Offset(
      seg.from.dx + (seg.to.dx - seg.from.dx) * localT,
      seg.from.dy + (seg.to.dy - seg.from.dy) * localT,
    );
  }

  void _checkStroke() {
    final evaluation = StrokeEvaluator.evaluate(_letter.strokes, _strokes);
    setState(() => _result = evaluation);
    if (_strokes.isNotEmpty) {
      context
          .read<FirebaseProgressService>()
          .logLetterTrace(_letter.id, evaluation.accuracy, evaluation.stars);
    }
  }

  @override
  Widget build(BuildContext context) {
    final progress = context.watch<FirebaseProgressService>();
    final audio = context.watch<AudioService>();
    final child = progress.activeChild;
    final letter = _letter;
    final filteredLetters = _selectedFamily == 'All'
        ? urduAlphabet
        : urduAlphabet.where((l) => l.family == _selectedFamily).toList();
    final letterProg = child.letterProgress[letter.id];

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header
          Text(
            'Letter ${letter.index} of ${urduAlphabet.length} · ${letter.family}',
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: Color(0xFF047857),
            ),
          ),
          const SizedBox(height: 4),
          Text(
            'Trace & Speak: ${letter.name}',
            style: GoogleFonts.bricolageGrotesque(
              fontSize: 24,
              fontWeight: FontWeight.w700,
              color: const Color(0xFF0F172A),
            ),
          ),
          const SizedBox(height: 12),

          // Family filter bar
          SizedBox(
            height: 38,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: urduFamilies.length,
              separatorBuilder: (_, __) => const SizedBox(width: 6),
              itemBuilder: (context, idx) {
                final fam = urduFamilies[idx];
                final selected = fam == _selectedFamily;
                return ChoiceChip(
                  label: Text(fam),
                  selected: selected,
                  onSelected: (_) => setState(() => _selectedFamily = fam),
                  selectedColor: const Color(0xFF047857),
                  labelStyle: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: selected ? Colors.white : const Color(0xFF334155),
                  ),
                );
              },
            ),
          ),
          const SizedBox(height: 12),

          // RTL Alphabet Ribbon
          Container(
            height: 86,
            padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 8),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: const Color(0xFFE2E8F0)),
            ),
            child: Directionality(
              textDirection: TextDirection.rtl,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                itemCount: filteredLetters.length,
                separatorBuilder: (_, __) => const SizedBox(width: 8),
                itemBuilder: (context, idx) {
                  final item = filteredLetters[idx];
                  final isSelected = item.id == letter.id;
                  final mastered =
                      child.letterProgress[item.id]?.mastered ?? false;
                  return InkWell(
                    onTap: () => widget.onSelectLetter(item.id),
                    borderRadius: BorderRadius.circular(12),
                    child: Container(
                      width: 64,
                      padding: const EdgeInsets.symmetric(vertical: 6),
                      decoration: BoxDecoration(
                        color: isSelected
                            ? const Color(0xFF047857)
                            : mastered
                                ? const Color(0xFFECFDF5)
                                : const Color(0xFFF8FAFC),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: isSelected
                              ? const Color(0xFF047857)
                              : mastered
                                  ? const Color(0xFFA7F3D0)
                                  : const Color(0xFFE2E8F0),
                        ),
                      ),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(
                            item.char,
                            style: GoogleFonts.notoNastaliqUrdu(
                              fontSize: 22,
                              fontWeight: FontWeight.w700,
                              color: isSelected
                                  ? Colors.white
                                  : const Color(0xFF0F172A),
                            ),
                          ),
                          Text(
                            item.name,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                              fontSize: 10,
                              color: isSelected
                                  ? const Color(0xFFD1FAE5)
                                  : const Color(0xFF64748B),
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
          ),
          const SizedBox(height: 16),

          // Tracing Canvas Card
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: const Color(0xFFE2E8F0)),
            ),
            child: Column(
              children: [
                // Canvas controls
                Row(
                  children: [
                    OutlinedButton.icon(
                      onPressed: () => _demoController.forward(from: 0),
                      icon: const Icon(Icons.play_arrow_rounded, size: 18),
                      label: const Text('Watch Demo'),
                      style: OutlinedButton.styleFrom(
                        foregroundColor: const Color(0xFF047857),
                        side: const BorderSide(color: Color(0xFFA7F3D0)),
                        backgroundColor: const Color(0xFFECFDF5),
                      ),
                    ),
                    const SizedBox(width: 8),
                    IconButton(
                      tooltip: _showGuide ? 'Hide Guide' : 'Show Guide',
                      onPressed: () => setState(() => _showGuide = !_showGuide),
                      icon: Icon(
                        _showGuide ? Icons.visibility : Icons.visibility_off,
                        color: const Color(0xFF475569),
                      ),
                    ),
                    const Spacer(),
                    ..._inkPalette.map((color) {
                      final active = _inkColor == color;
                      return GestureDetector(
                        onTap: () => setState(() => _inkColor = color),
                        child: Container(
                          width: 24,
                          height: 24,
                          margin: const EdgeInsets.only(left: 6),
                          decoration: BoxDecoration(
                            color: color,
                            shape: BoxShape.circle,
                            border: active
                                ? Border.all(
                                    color: const Color(0xFF0F172A), width: 2.5)
                                : null,
                          ),
                        ),
                      );
                    }),
                    IconButton(
                      tooltip: 'Undo',
                      onPressed: _strokes.isEmpty
                          ? null
                          : () => setState(() {
                                _strokes = _strokes.sublist(0, _strokes.length - 1);
                                _result = null;
                              }),
                      icon: const Icon(Icons.undo_rounded),
                    ),
                    IconButton(
                      tooltip: 'Clear',
                      onPressed: _strokes.isEmpty
                          ? null
                          : () => setState(() {
                                _strokes = [];
                                _result = null;
                              }),
                      icon: const Icon(Icons.refresh_rounded),
                    ),
                  ],
                ),
                const SizedBox(height: 12),

                // Interactive Touch Drawing Box
                AspectRatio(
                  aspectRatio: 4 / 3,
                  child: LayoutBuilder(
                    builder: (context, constraints) {
                      final boxSize = Size(
                        constraints.maxWidth,
                        constraints.maxHeight,
                      );
                      return Container(
                        decoration: BoxDecoration(
                          color: const Color(0xFFF8FAFC),
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(color: const Color(0xFFE2E8F0)),
                        ),
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(14),
                          child: GestureDetector(
                            onPanStart: (details) {
                              final pt = _toNormalized(
                                  details.localPosition, boxSize);
                              setState(() {
                                _result = null;
                                _currentStroke = [pt];
                              });
                            },
                            onPanUpdate: (details) {
                              final pt = _toNormalized(
                                  details.localPosition, boxSize);
                              setState(() {
                                _currentStroke = [..._currentStroke, pt];
                              });
                            },
                            onPanEnd: (_) {
                              if (_currentStroke.isNotEmpty) {
                                setState(() {
                                  _strokes = [..._strokes, _currentStroke];
                                  _currentStroke = [];
                                });
                              }
                            },
                            child: AnimatedBuilder(
                              animation: _demoController,
                              builder: (context, _) {
                                return Stack(
                                  children: [
                                    if (_showGuide)
                                      Center(
                                        child: Text(
                                          letter.char,
                                          style: GoogleFonts.notoNastaliqUrdu(
                                            fontSize: 132,
                                            color: const Color(0xFFE2E8F0),
                                            height: 1.4,
                                          ),
                                        ),
                                      ),
                                    CustomPaint(
                                      size: boxSize,
                                      painter: _TracingCanvasPainter(
                                        guides: letter.strokes,
                                        showGuide: _showGuide,
                                        strokes: _strokes,
                                        activeStroke: _currentStroke,
                                        inkColor: _inkColor,
                                        demoCursor: _computeDemoCursor(),
                                      ),
                                    ),
                                  ],
                                );
                              },
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                ),
                const SizedBox(height: 14),

                // Primary Check Action
                SizedBox(
                  width: double.infinity,
                  height: 48,
                  child: FilledButton.icon(
                    onPressed: _checkStroke,
                    icon: const Icon(Icons.check_circle_outline_rounded),
                    label: const Text('Check My Stroke'),
                    style: FilledButton.styleFrom(
                      backgroundColor: const Color(0xFF047857),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                  ),
                ),

                if (_result != null) ...[
                  const SizedBox(height: 12),
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: _result!.stars >= 2
                          ? const Color(0xFFECFDF5)
                          : const Color(0xFFFFFBEB),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: _result!.stars >= 2
                            ? const Color(0xFFA7F3D0)
                            : const Color(0xFFFDE68A),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Text(
                              _result!.praiseUrdu,
                              style: GoogleFonts.notoNastaliqUrdu(
                                fontSize: 22,
                                fontWeight: FontWeight.w700,
                                color: const Color(0xFF065F46),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    _result!.headline,
                                    style: const TextStyle(
                                      fontWeight: FontWeight.w700,
                                      fontSize: 14,
                                    ),
                                  ),
                                  Text(
                                    _result!.tip,
                                    style: const TextStyle(
                                      fontSize: 12,
                                      color: Color(0xFF475569),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            Text(
                              '${_result!.accuracy}%',
                              style: const TextStyle(
                                fontSize: 18,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        Row(
                          children: [
                            for (var s = 1; s <= 3; s++)
                              Icon(
                                Icons.star_rounded,
                                size: 22,
                                color: s <= _result!.stars
                                    ? const Color(0xFFF59E0B)
                                    : const Color(0xFFCBD5E1),
                              ),
                            const SizedBox(width: 12),
                            Text(
                              'Coverage ${_result!.coverage}% · '
                              '${_result!.dotsCorrect ? "Dots OK" : "Check dots"}',
                              style: const TextStyle(
                                fontSize: 12,
                                color: Color(0xFF475569),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 16),

          // Audio Lesson + Voice Recording Card
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: const Color(0xFFE2E8F0)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Audio Lesson · Best: ${letterProg?.bestAccuracy ?? 0}%',
                          style: const TextStyle(
                              fontSize: 12, color: Color(0xFF64748B)),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          '${letter.name} (${letter.urduName})',
                          style: const TextStyle(
                              fontSize: 18, fontWeight: FontWeight.w700),
                        ),
                      ],
                    ),
                    Text(
                      '${letter.exampleWord.emoji}  ${letter.exampleWord.urdu}',
                      style: GoogleFonts.notoNastaliqUrdu(
                        fontSize: 22,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                Text(
                  letter.phonetic,
                  style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: Color(0xFF047857)),
                ),
                const SizedBox(height: 4),
                Text(
                  letter.pronunciationTip,
                  style:
                      const TextStyle(fontSize: 13, color: Color(0xFF475569)),
                ),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    FilledButton.icon(
                      onPressed: () =>
                          audio.speakUrdu(letter.urduName, rate: 0.45),
                      icon: const Icon(Icons.volume_up_rounded, size: 18),
                      label: const Text('Hear Letter'),
                      style: FilledButton.styleFrom(
                        backgroundColor: const Color(0xFF047857),
                      ),
                    ),
                    OutlinedButton(
                      onPressed: () =>
                          audio.speakUrdu(letter.urduName, rate: 0.28),
                      child: const Text('Slow'),
                    ),
                    OutlinedButton.icon(
                      onPressed: () => audio.speakUrdu(
                          '${letter.urduName}، ${letter.exampleWord.urdu}'),
                      icon: const Icon(Icons.record_voice_over_rounded, size: 18),
                      label: Text('Hear ${letter.exampleWord.roman}'),
                    ),
                  ],
                ),
                const Divider(height: 24),

                // Microphone Recorder
                const Text(
                  'Practice Your Voice',
                  style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 6),
                if (audio.errorMessage != null)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: Text(
                      audio.errorMessage!,
                      style: const TextStyle(
                          fontSize: 12, color: Color(0xFFB45309)),
                    ),
                  ),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    if (!audio.isRecording)
                      FilledButton.icon(
                        onPressed: () => audio.startRecording(letter.id),
                        icon: const Icon(Icons.mic_rounded, size: 18),
                        label: Text(audio.currentRecordingPath != null
                            ? 'Record Again'
                            : 'Record Voice'),
                        style: FilledButton.styleFrom(
                          backgroundColor: const Color(0xFF0F172A),
                        ),
                      )
                    else
                      FilledButton.icon(
                        onPressed: audio.stopRecording,
                        icon: const Icon(Icons.stop_rounded, size: 18),
                        label: const Text('Stop Recording'),
                        style: FilledButton.styleFrom(
                          backgroundColor: const Color(0xFFE11D48),
                        ),
                      ),
                    if (audio.currentRecordingPath != null && !audio.isRecording)
                      OutlinedButton.icon(
                        onPressed: () => audio.playRecording(),
                        icon: const Icon(Icons.play_arrow_rounded, size: 18),
                        label: Text(audio.isPlayingClip
                            ? 'Playing...'
                            : 'Play (${audio.lastDurationSec}s)'),
                      ),
                    if (audio.currentRecordingPath != null &&
                        !audio.isRecording &&
                        !_savedClip)
                      OutlinedButton.icon(
                        onPressed: () async {
                          await progress.saveVoiceRecording(
                            label:
                                '${letter.name} (${letter.exampleWord.roman})',
                            urduText:
                                '${letter.char} — ${letter.exampleWord.urdu}',
                            context: 'letter',
                            durationSec: math.max(1, audio.lastDurationSec),
                            localFilePath: audio.currentRecordingPath!,
                          );
                          setState(() => _savedClip = true);
                        },
                        icon: const Icon(Icons.bookmark_add_outlined, size: 18),
                        label: const Text('Save for Parents'),
                      ),
                    if (_savedClip)
                      const Chip(
                        label: Text('Saved to Parent Dashboard'),
                        backgroundColor: Color(0xFFECFDF5),
                      ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _TracingCanvasPainter extends CustomPainter {
  final List<StrokeGuide> guides;
  final bool showGuide;
  final List<List<Offset>> strokes;
  final List<Offset> activeStroke;
  final Color inkColor;
  final Offset? demoCursor;

  _TracingCanvasPainter({
    required this.guides,
    required this.showGuide,
    required this.strokes,
    required this.activeStroke,
    required this.inkColor,
    this.demoCursor,
  });

  Offset _scale(Offset norm, Size size) =>
      Offset(norm.dx / 100 * size.width, norm.dy / 100 * size.height);

  @override
  void paint(Canvas canvas, Size size) {
    // Baseline guide lines
    final rulePaint = Paint()
      ..color = const Color(0xFFCBD5E1)
      ..strokeWidth = 1;
    canvas.drawLine(
      Offset(0, size.height * 0.74),
      Offset(size.width, size.height * 0.74),
      rulePaint,
    );

    // Stroke guide paths & start badges
    if (showGuide) {
      final guidePaint = Paint()
        ..color = const Color(0xFF047857).withValues(alpha: 0.45)
        ..strokeWidth = 3.0
        ..style = PaintingStyle.stroke
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round;

      final dotPaint = Paint()
        ..color = const Color(0xFF047857).withValues(alpha: 0.25)
        ..style = PaintingStyle.fill;

      for (var i = 0; i < guides.length; i++) {
        final g = guides[i];
        if (g.type == StrokeGuideType.dot) {
          final center = _scale(g.points.first, size);
          canvas.drawCircle(center, 11, dotPaint);
          _drawBadge(canvas, center, '${i + 1}');
        } else {
          final path = Path();
          final first = _scale(g.points.first, size);
          path.moveTo(first.dx, first.dy);
          for (var p = 1; p < g.points.length; p++) {
            final pt = _scale(g.points[p], size);
            path.lineTo(pt.dx, pt.dy);
          }
          canvas.drawPath(path, guidePaint);
          _drawBadge(canvas, first, '${i + 1}');
        }
      }
    }

    // User strokes
    final inkPaint = Paint()
      ..color = inkColor
      ..strokeWidth = math.max(10.0, size.width * 0.036)
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    final inkDotPaint = Paint()
      ..color = inkColor
      ..style = PaintingStyle.fill;

    for (final stroke in [...strokes, if (activeStroke.isNotEmpty) activeStroke]) {
      if (stroke.length == 1) {
        canvas.drawCircle(
          _scale(stroke.first, size),
          inkPaint.strokeWidth * 0.55,
          inkDotPaint,
        );
        continue;
      }
      final path = Path();
      final p0 = _scale(stroke.first, size);
      path.moveTo(p0.dx, p0.dy);
      for (var i = 1; i < stroke.length; i++) {
        final p = _scale(stroke[i], size);
        path.lineTo(p.dx, p.dy);
      }
      canvas.drawPath(path, inkPaint);
    }

    // Demo animation cursor
    if (demoCursor != null) {
      final pos = _scale(demoCursor!, size);
      canvas.drawCircle(
        pos,
        15,
        Paint()..color = const Color(0xFFF59E0B).withValues(alpha: 0.35),
      );
      canvas.drawCircle(
        pos,
        9,
        Paint()..color = const Color(0xFFF59E0B),
      );
    }
  }

  void _drawBadge(Canvas canvas, Offset center, String label) {
    canvas.drawCircle(
      center,
      10,
      Paint()..color = const Color(0xFF047857),
    );
    final tp = TextPainter(
      text: TextSpan(
        text: label,
        style: const TextStyle(
          color: Colors.white,
          fontSize: 11,
          fontWeight: FontWeight.w700,
        ),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    tp.paint(canvas, center - Offset(tp.width / 2, tp.height / 2));
  }

  @override
  bool shouldRepaint(covariant _TracingCanvasPainter oldDelegate) => true;
}
