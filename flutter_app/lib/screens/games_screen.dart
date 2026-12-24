import 'dart:math';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../data/urdu_curriculum.dart';
import '../models/urdu_models.dart';
import '../services/audio_service.dart';
import '../services/firebase_progress_service.dart';

enum _GameMode { pictureMatch, soundDetective, wordBuilder }

class _GameQuestion {
  final WordVocab target;
  final List<WordVocab> options;
  final List<String> letterPool;

  const _GameQuestion({
    required this.target,
    required this.options,
    required this.letterPool,
  });
}

class GamesScreen extends StatefulWidget {
  const GamesScreen({super.key});

  @override
  State<GamesScreen> createState() => _GamesScreenState();
}

class _GamesScreenState extends State<GamesScreen> {
  static const int _roundLength = 6;
  final _rng = Random();

  _GameMode _mode = _GameMode.pictureMatch;
  late List<_GameQuestion> _questions;
  int _qIdx = 0;
  int _score = 0;
  String? _selectedOptId;
  bool? _isCorrect;
  bool _roundDone = false;
  final List<int> _chosenTileIndices = [];

  @override
  void initState() {
    super.initState();
    _startMode(_GameMode.pictureMatch);
  }

  void _startMode(_GameMode mode) {
    final pool = mode == _GameMode.wordBuilder
        ? urduVocabList.where((w) => w.letters.length <= 4).toList()
        : List<WordVocab>.from(urduVocabList);
    pool.shuffle(_rng);
    final targets = pool.take(_roundLength).toList();

    final built = targets.map((target) {
      final others = urduVocabList.where((w) => w.id != target.id).toList()
        ..shuffle(_rng);
      final opts = [target, ...others.take(3)]..shuffle(_rng);

      final extraChars = urduAlphabet
          .map((l) => l.char)
          .where((c) => !target.letters.contains(c))
          .toList()
        ..shuffle(_rng);
      final tiles = [...target.letters, ...extraChars.take(2)]..shuffle(_rng);

      return _GameQuestion(target: target, options: opts, letterPool: tiles);
    }).toList();

    setState(() {
      _mode = mode;
      _questions = built;
      _qIdx = 0;
      _score = 0;
      _selectedOptId = null;
      _isCorrect = null;
      _roundDone = false;
      _chosenTileIndices.clear();
    });
  }

  void _handleOptionTap(WordVocab opt) {
    if (_isCorrect != null) return;
    final current = _questions[_qIdx];
    final correct = opt.id == current.target.id;

    setState(() {
      _selectedOptId = opt.id;
      _isCorrect = correct;
      if (correct) _score++;
    });

    if (correct) {
      context.read<AudioService>().speakUrdu(current.target.urdu);
    }
  }

  void _handleTileTap(int tileIdx) {
    if (_isCorrect != null || _chosenTileIndices.contains(tileIdx)) return;
    final current = _questions[_qIdx];

    setState(() {
      _chosenTileIndices.add(tileIdx);
      if (_chosenTileIndices.length == current.target.letters.length) {
        final built =
            _chosenTileIndices.map((i) => current.letterPool[i]).join();
        final expected = current.target.letters.join();
        _isCorrect = built == expected;
        if (_isCorrect == true) {
          _score++;
          context.read<AudioService>().speakUrdu(current.target.urdu);
        }
      }
    });
  }

  void _nextQuestion() {
    if (_qIdx + 1 >= _questions.length) {
      setState(() => _roundDone = true);
      context
          .read<FirebaseProgressService>()
          .logGameRound(_score, _questions.length);
    } else {
      setState(() {
        _qIdx++;
        _selectedOptId = null;
        _isCorrect = null;
        _chosenTileIndices.clear();
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final progress = context.watch<FirebaseProgressService>();
    final audio = context.watch<AudioService>();

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Interactive Reading Games · $_roundLength questions per round',
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: Color(0xFF047857),
            ),
          ),
          const SizedBox(height: 4),
          Text(
            'Play & Read Urdu Words',
            style: GoogleFonts.bricolageGrotesque(
              fontSize: 24,
              fontWeight: FontWeight.w700,
            ),
          ),
          const SizedBox(height: 12),

          SegmentedButton<_GameMode>(
            segments: const [
              ButtonSegment(
                value: _GameMode.pictureMatch,
                label: Text('Picture Match'),
              ),
              ButtonSegment(
                value: _GameMode.soundDetective,
                label: Text('Sound Detective'),
              ),
              ButtonSegment(
                value: _GameMode.wordBuilder,
                label: Text('Word Builder'),
              ),
            ],
            selected: {_mode},
            onSelectionChanged: (sel) => _startMode(sel.first),
          ),
          const SizedBox(height: 16),

          if (_roundDone)
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: const Color(0xFFE2E8F0)),
              ),
              child: Column(
                children: [
                  Text(
                    'شاباش!',
                    style: GoogleFonts.notoNastaliqUrdu(
                      fontSize: 34,
                      fontWeight: FontWeight.w700,
                      color: const Color(0xFF047857),
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Round Complete: $_score / $_roundLength',
                    style: const TextStyle(
                        fontSize: 20, fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(height: 16),
                  FilledButton.icon(
                    onPressed: () => _startMode(_mode),
                    icon: const Icon(Icons.replay_rounded),
                    label: const Text('Play Again'),
                    style: FilledButton.styleFrom(
                      backgroundColor: const Color(0xFF047857),
                    ),
                  ),
                ],
              ),
            )
          else ...[
            _buildQuestionCard(
              _questions[_qIdx],
              progress.showRomanHelper,
              audio,
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildQuestionCard(
    _GameQuestion q,
    bool showRoman,
    AudioService audio,
  ) {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: const Color(0xFFE2E8F0)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Question ${_qIdx + 1} of $_roundLength',
                style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
              ),
              Text(
                'Score: $_score',
                style: const TextStyle(color: Color(0xFF64748B), fontSize: 13),
              ),
            ],
          ),
          const SizedBox(height: 14),

          if (_mode == _GameMode.pictureMatch)
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFFF8FAFC),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: const Color(0xFFE2E8F0)),
              ),
              child: Row(
                children: [
                  Text(q.target.emoji, style: const TextStyle(fontSize: 44)),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          q.target.english,
                          style: const TextStyle(
                              fontSize: 20, fontWeight: FontWeight.w700),
                        ),
                        Text(
                          q.target.hint,
                          style: const TextStyle(
                              fontSize: 12, color: Color(0xFF64748B)),
                        ),
                      ],
                    ),
                  ),
                  IconButton.filledTonal(
                    onPressed: () => audio.speakUrdu(q.target.urdu),
                    icon: const Icon(Icons.volume_up_rounded),
                  ),
                ],
              ),
            ),

          if (_mode == _GameMode.soundDetective)
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: const Color(0xFFF8FAFC),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: const Color(0xFFE2E8F0)),
              ),
              child: Column(
                children: [
                  const Text(
                    'Listen and choose the matching Urdu word',
                    style: TextStyle(fontSize: 13, color: Color(0xFF64748B)),
                  ),
                  const SizedBox(height: 10),
                  FilledButton.icon(
                    onPressed: () => audio.speakUrdu(q.target.urdu),
                    icon: const Icon(Icons.volume_up_rounded),
                    label: const Text('Play Urdu Word'),
                    style: FilledButton.styleFrom(
                      backgroundColor: const Color(0xFF047857),
                    ),
                  ),
                  if (showRoman) ...[
                    const SizedBox(height: 8),
                    Text('Clue: ${q.target.english}',
                        style: const TextStyle(fontSize: 13)),
                  ],
                ],
              ),
            ),

          if (_mode == _GameMode.wordBuilder) ...[
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFFF8FAFC),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: const Color(0xFFE2E8F0)),
              ),
              child: Row(
                children: [
                  Text(q.target.emoji, style: const TextStyle(fontSize: 40)),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      showRoman
                          ? '${q.target.english} (${q.target.roman})'
                          : q.target.english,
                      style: const TextStyle(
                          fontSize: 19, fontWeight: FontWeight.w700),
                    ),
                  ),
                  IconButton.filledTonal(
                    onPressed: () => audio.speakUrdu(q.target.urdu),
                    icon: const Icon(Icons.volume_up_rounded),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),
            Container(
              height: 92,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(14),
                border: Border.all(
                  color: const Color(0xFFCBD5E1),
                  width: 1.5,
                ),
              ),
              child: Text(
                _chosenTileIndices.isEmpty
                    ? 'Tap Urdu letters below'
                    : _chosenTileIndices.map((i) => q.letterPool[i]).join(),
                style: _chosenTileIndices.isEmpty
                    ? const TextStyle(color: Color(0xFF94A3B8))
                    : GoogleFonts.notoNastaliqUrdu(
                        fontSize: 36,
                        fontWeight: FontWeight.w700,
                      ),
              ),
            ),
            const SizedBox(height: 14),
            Directionality(
              textDirection: TextDirection.rtl,
              child: Wrap(
                alignment: WrapAlignment.center,
                spacing: 10,
                runSpacing: 10,
                children: List.generate(q.letterPool.length, (idx) {
                  final used = _chosenTileIndices.contains(idx);
                  return SizedBox(
                    width: 64,
                    height: 64,
                    child: OutlinedButton(
                      onPressed: used ? null : () => _handleTileTap(idx),
                      style: OutlinedButton.styleFrom(
                        padding: EdgeInsets.zero,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      child: Text(
                        q.letterPool[idx],
                        style: GoogleFonts.notoNastaliqUrdu(
                          fontSize: 26,
                          fontWeight: FontWeight.w700,
                          color: used
                              ? const Color(0xFFCBD5E1)
                              : const Color(0xFF0F172A),
                        ),
                      ),
                    ),
                  );
                }),
              ),
            ),
          ] else ...[
            const SizedBox(height: 14),
            Directionality(
              textDirection: TextDirection.rtl,
              child: GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2,
                  mainAxisSpacing: 10,
                  crossAxisSpacing: 10,
                  childAspectRatio: 1.5,
                ),
                itemCount: q.options.length,
                itemBuilder: (context, idx) {
                  final opt = q.options[idx];
                  final isTarget = opt.id == q.target.id;
                  final isSelected = opt.id == _selectedOptId;

                  Color bg = Colors.white;
                  Color border = const Color(0xFFE2E8F0);
                  if (_isCorrect != null) {
                    if (isTarget) {
                      bg = const Color(0xFFECFDF5);
                      border = const Color(0xFF047857);
                    } else if (isSelected) {
                      bg = const Color(0xFFFFF1F2);
                      border = const Color(0xFFE11D48);
                    }
                  }

                  return InkWell(
                    onTap: () => _handleOptionTap(opt),
                    borderRadius: BorderRadius.circular(14),
                    child: Container(
                      decoration: BoxDecoration(
                        color: bg,
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: border, width: 1.8),
                      ),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(
                            opt.urdu,
                            style: GoogleFonts.notoNastaliqUrdu(
                              fontSize: 28,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          if (showRoman)
                            Text(
                              opt.roman,
                              style: const TextStyle(
                                  fontSize: 12, color: Color(0xFF64748B)),
                            ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
          ],

          if (_isCorrect != null) ...[
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: _isCorrect!
                    ? const Color(0xFFECFDF5)
                    : const Color(0xFFFFFBEB),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Text(
                      _isCorrect!
                          ? 'Shabash! ${q.target.roman} means ${q.target.english}.'
                          : 'The word for ${q.target.english} is ${q.target.roman} (${q.target.urdu}).',
                      style: const TextStyle(
                          fontWeight: FontWeight.w600, fontSize: 13),
                    ),
                  ),
                  FilledButton(
                    onPressed: _nextQuestion,
                    style: FilledButton.styleFrom(
                      backgroundColor: const Color(0xFF047857),
                    ),
                    child: Text(
                        _qIdx + 1 >= _roundLength ? 'Finish' : 'Next'),
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }
}
