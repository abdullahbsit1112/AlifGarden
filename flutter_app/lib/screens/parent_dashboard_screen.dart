import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../data/urdu_curriculum.dart';
import '../services/audio_service.dart';
import '../services/firebase_progress_service.dart';

class ParentDashboardScreen extends StatefulWidget {
  final ValueChanged<String> onPracticeLetter;

  const ParentDashboardScreen({
    super.key,
    required this.onPracticeLetter,
  });

  @override
  State<ParentDashboardScreen> createState() => _ParentDashboardScreenState();
}

class _ParentDashboardScreenState extends State<ParentDashboardScreen> {
  bool _unlocked = true;
  final _gateController = TextEditingController();

  @override
  void initState() {
    super.initState();
    final requireGate =
        context.read<FirebaseProgressService>().requireParentGate;
    _unlocked = !requireGate;
  }

  @override
  void dispose() {
    _gateController.dispose();
    super.dispose();
  }

  void _showAddChildDialog(FirebaseProgressService progress) {
    final nameCtrl = TextEditingController();
    int age = 6;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => AlertDialog(
          title: const Text('Add Child Profile'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: nameCtrl,
                decoration: const InputDecoration(labelText: 'Child Name'),
              ),
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Age'),
                  DropdownButton<int>(
                    value: age,
                    items: List.generate(
                      12,
                      (i) => DropdownMenuItem(value: i + 3, child: Text('${i + 3}')),
                    ),
                    onChanged: (v) {
                      if (v != null) setModalState(() => age = v);
                    },
                  ),
                ],
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () {
                if (nameCtrl.text.trim().isNotEmpty) {
                  progress.addChild(nameCtrl.text, age);
                  Navigator.pop(ctx);
                }
              },
              child: const Text('Save'),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final progress = context.watch<FirebaseProgressService>();
    final audio = context.watch<AudioService>();
    final child = progress.activeChild;

    if (progress.requireParentGate && !_unlocked) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: const Color(0xFFE2E8F0)),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.lock_outline_rounded, size: 36),
                const SizedBox(height: 10),
                const Text(
                  'Parent Access Check',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 6),
                const Text('What is 8 + 6?'),
                const SizedBox(height: 12),
                TextField(
                  controller: _gateController,
                  keyboardType: TextInputType.number,
                  textAlign: TextAlign.center,
                  decoration: const InputDecoration(
                    border: OutlineInputBorder(),
                    hintText: 'Answer',
                  ),
                ),
                const SizedBox(height: 12),
                FilledButton(
                  onPressed: () {
                    if (_gateController.text.trim() == '14') {
                      setState(() => _unlocked = true);
                    }
                  },
                  child: const Text('Unlock'),
                ),
              ],
            ),
          ),
        ),
      );
    }

    final masteredCount =
        child.letterProgress.values.where((l) => l.mastered).length;
    final avgAccuracy = child.letterProgress.isEmpty
        ? 0
        : (child.letterProgress.values
                    .map((e) => e.bestAccuracy)
                    .reduce((a, b) => a + b) /
                child.letterProgress.length)
            .round();
    final weeklyMinutes =
        child.weeklyLog.fold<int>(0, (sum, d) => sum + d.minutes);
    final gamePct = child.gamesTotalQuestions == 0
        ? 0
        : ((child.gamesCorrect / child.gamesTotalQuestions) * 100).round();

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      progress.firebaseEnabled
                          ? 'Parent Dashboard · Cloud Synced'
                          : 'Parent Dashboard · Local Preview',
                      style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: Color(0xFF047857)),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      "${child.name}'s Progress",
                      style: GoogleFonts.bricolageGrotesque(
                        fontSize: 24,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ],
                ),
              ),
              OutlinedButton.icon(
                onPressed: () => _showAddChildDialog(progress),
                icon: const Icon(Icons.person_add_alt_1_rounded, size: 18),
                label: const Text('Add Child'),
              ),
            ],
          ),
          const SizedBox(height: 12),

          // Child Switcher
          Wrap(
            spacing: 8,
            children: progress.children.map((c) {
              final selected = c.id == child.id;
              return ChoiceChip(
                label: Text('${c.name} (${c.age}y)'),
                selected: selected,
                onSelected: (_) => progress.switchChild(c.id),
                selectedColor: const Color(0xFF047857),
                labelStyle: TextStyle(
                  color: selected ? Colors.white : const Color(0xFF334155),
                  fontWeight: FontWeight.w600,
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 16),

          // 4 KPI Cards
          GridView.count(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            crossAxisCount: 2,
            mainAxisSpacing: 10,
            crossAxisSpacing: 10,
            childAspectRatio: 1.75,
            children: [
              _kpiCard('Streak', '${child.streakDays} days',
                  '${child.totalStars} stars'),
              _kpiCard('7-Day Practice', '$weeklyMinutes min',
                  'Goal ${child.dailyGoalMinutes}m/day'),
              _kpiCard('Letters Mastered', '$masteredCount/${urduAlphabet.length}',
                  'Avg $avgAccuracy%'),
              _kpiCard('Reading Games', '$gamePct%',
                  '${child.completedStoryIds.length}/${urduStoriesList.length} stories'),
            ],
          ),
          const SizedBox(height: 16),

          // 7-Day Streak Chart & Daily Goal Slider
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
                const Text(
                  'Weekly Practice Rhythm',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 14),
                SizedBox(
                  height: 130,
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: child.weeklyLog.map((d) {
                      final h = (d.minutes / 30 * 90).clamp(6.0, 90.0);
                      final met = d.minutes >= child.dailyGoalMinutes;
                      return Column(
                        mainAxisAlignment: MainAxisAlignment.end,
                        children: [
                          Text('${d.minutes}m',
                              style: const TextStyle(fontSize: 10)),
                          const SizedBox(height: 4),
                          Container(
                            width: 24,
                            height: h,
                            decoration: BoxDecoration(
                              color: met
                                  ? const Color(0xFF047857)
                                  : d.minutes > 0
                                      ? const Color(0xFF6EE7B7)
                                      : const Color(0xFFE2E8F0),
                              borderRadius: const BorderRadius.vertical(
                                top: Radius.circular(6),
                              ),
                            ),
                          ),
                          const SizedBox(height: 6),
                          Text(d.dayLabel,
                              style: const TextStyle(
                                  fontSize: 11, color: Color(0xFF64748B))),
                        ],
                      );
                    }).toList(),
                  ),
                ),
                const SizedBox(height: 12),
                Text(
                  'Daily Practice Goal: ${child.dailyGoalMinutes} minutes',
                  style: const TextStyle(
                      fontSize: 13, fontWeight: FontWeight.w600),
                ),
                Slider(
                  min: 5,
                  max: 30,
                  divisions: 5,
                  value: child.dailyGoalMinutes.toDouble(),
                  activeColor: const Color(0xFF047857),
                  onChanged: (v) => progress.updateDailyGoal(v.round()),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),

          // Voice Recordings List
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
                Text(
                  "${child.name}'s Voice Recordings (${child.recordings.length})",
                  style: const TextStyle(
                      fontSize: 16, fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 8),
                if (child.recordings.isEmpty)
                  const Text(
                    'No voice clips saved yet. Record pronunciation in Trace or Stories and tap Save for Parents.',
                    style: TextStyle(fontSize: 13, color: Color(0xFF64748B)),
                  )
                else
                  ...child.recordings.map((rec) => ListTile(
                        contentPadding: EdgeInsets.zero,
                        title: Text(rec.label,
                            style: const TextStyle(
                                fontWeight: FontWeight.w600, fontSize: 14)),
                        subtitle: Text('${rec.durationSec}s · ${rec.context}'),
                        trailing: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            IconButton(
                              onPressed: () =>
                                  audio.playRecording(rec.audioPathOrUrl),
                              icon: const Icon(Icons.play_arrow_rounded,
                                  color: Color(0xFF047857)),
                            ),
                            IconButton(
                              onPressed: () => progress.deleteRecording(rec.id),
                              icon: const Icon(Icons.delete_outline_rounded,
                                  color: Color(0xFF94A3B8)),
                            ),
                          ],
                        ),
                      )),
              ],
            ),
          ),
          const SizedBox(height: 16),

          // Preferences
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: const Color(0xFFE2E8F0)),
            ),
            child: Column(
              children: [
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  title: const Text('Show Roman Urdu & English hints'),
                  value: progress.showRomanHelper,
                  activeColor: const Color(0xFF047857),
                  onChanged: progress.toggleRomanHelper,
                ),
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  title: const Text('Require parent math gate'),
                  value: progress.requireParentGate,
                  activeColor: const Color(0xFF047857),
                  onChanged: (v) {
                    progress.toggleParentGate(v);
                    setState(() => _unlocked = true);
                  },
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),

          // 36-Letter Mastery Grid
          const Text(
            'Urdu Alphabet Mastery (Tap to Practice)',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
          ),
          const SizedBox(height: 10),
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 3,
              mainAxisSpacing: 8,
              crossAxisSpacing: 8,
              childAspectRatio: 1.1,
            ),
            itemCount: urduAlphabet.length,
            itemBuilder: (context, idx) {
              final letter = urduAlphabet[idx];
              final prog = child.letterProgress[letter.id];
              final mastered = prog?.mastered ?? false;
              return InkWell(
                onTap: () => widget.onPracticeLetter(letter.id),
                borderRadius: BorderRadius.circular(12),
                child: Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: mastered ? const Color(0xFFECFDF5) : Colors.white,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: mastered
                          ? const Color(0xFFA7F3D0)
                          : const Color(0xFFE2E8F0),
                    ),
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        letter.char,
                        style: GoogleFonts.notoNastaliqUrdu(
                          fontSize: 22,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      Text(
                        letter.name,
                        style: const TextStyle(
                            fontSize: 11, fontWeight: FontWeight.w600),
                      ),
                      Text(
                        prog != null ? '${prog.bestAccuracy}%' : 'New',
                        style: const TextStyle(
                            fontSize: 10, color: Color(0xFF64748B)),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _kpiCard(String title, String value, String subtitle) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: const Color(0xFFE2E8F0)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(title,
              style: const TextStyle(fontSize: 12, color: Color(0xFF64748B))),
          Text(value,
              style:
                  const TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
          Text(subtitle,
              style: const TextStyle(fontSize: 11, color: Color(0xFF64748B))),
        ],
      ),
    );
  }
}
