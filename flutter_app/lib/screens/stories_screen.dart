import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../data/urdu_curriculum.dart';
import '../models/urdu_models.dart';
import '../services/audio_service.dart';
import '../services/firebase_progress_service.dart';

class StoriesScreen extends StatefulWidget {
  const StoriesScreen({super.key});

  @override
  State<StoriesScreen> createState() => _StoriesScreenState();
}

class _StoriesScreenState extends State<StoriesScreen> {
  UrduStory? _activeStory;
  int _pageIdx = 0;
  StoryWord? _tappedWord;
  bool _showEnglish = true;
  bool _savedClip = false;

  @override
  Widget build(BuildContext context) {
    final progress = context.watch<FirebaseProgressService>();
    final audio = context.watch<AudioService>();
    final child = progress.activeChild;

    if (_activeStory == null) {
      return ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: urduStoriesList.length + 1,
        separatorBuilder: (_, __) => const SizedBox(height: 12),
        itemBuilder: (context, idx) {
          if (idx == 0) {
            return Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Bilingual Read-Along Library',
                  style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: Color(0xFF047857)),
                ),
                const SizedBox(height: 4),
                Text(
                  'Short Urdu Stories',
                  style: GoogleFonts.bricolageGrotesque(
                    fontSize: 24,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ],
            );
          }

          final story = urduStoriesList[idx - 1];
          final completed = child.completedStoryIds.contains(story.id);
          return Container(
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: const Color(0xFFE2E8F0)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    color: story.bannerColor,
                    borderRadius: const BorderRadius.vertical(
                      top: Radius.circular(17),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(
                        story.titleUrdu,
                        style: GoogleFonts.notoNastaliqUrdu(
                          fontSize: 26,
                          fontWeight: FontWeight.w700,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Align(
                        alignment: Alignment.centerLeft,
                        child: Text(
                          story.titleEnglish,
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w700,
                            color: Colors.white,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${story.level} · ${story.pages.length} pages · ${story.durationMinutes} min'
                        '${completed ? " · Completed" : ""}',
                        style: const TextStyle(
                            fontSize: 12, color: Color(0xFF64748B)),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        story.summary,
                        style: const TextStyle(
                            fontSize: 13, color: Color(0xFF334155)),
                      ),
                      const SizedBox(height: 12),
                      Align(
                        alignment: Alignment.centerRight,
                        child: FilledButton.icon(
                          onPressed: () {
                            audio.clearCurrentRecording();
                            setState(() {
                              _activeStory = story;
                              _pageIdx = 0;
                              _tappedWord = null;
                              _savedClip = false;
                            });
                          },
                          icon: const Icon(Icons.menu_book_rounded, size: 18),
                          label: Text(completed ? 'Read Again' : 'Start Story'),
                          style: FilledButton.styleFrom(
                            backgroundColor: const Color(0xFF047857),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          );
        },
      );
    }

    final story = _activeStory!;
    final page = story.pages[_pageIdx];
    final isLast = _pageIdx == story.pages.length - 1;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              TextButton.icon(
                onPressed: () => setState(() => _activeStory = null),
                icon: const Icon(Icons.arrow_back_rounded),
                label: const Text('Stories'),
              ),
              Text(
                'Page ${page.pageNumber} of ${story.pages.length}',
                style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                    color: Color(0xFF475569)),
              ),
              TextButton(
                onPressed: () => setState(() => _showEnglish = !_showEnglish),
                child: Text(_showEnglish ? 'Hide English' : 'Show English'),
              ),
            ],
          ),
          const SizedBox(height: 8),

          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: const Color(0xFFE2E8F0)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  story.titleUrdu,
                  textAlign: TextAlign.right,
                  style: GoogleFonts.notoNastaliqUrdu(
                    fontSize: 24,
                    fontWeight: FontWeight.w700,
                    color: story.bannerColor,
                  ),
                ),
                const SizedBox(height: 12),
                const Text(
                  'Tap any Urdu word to hear it',
                  style: TextStyle(fontSize: 12, color: Color(0xFF64748B)),
                ),
                const SizedBox(height: 8),

                // Interactive word chips
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF8FAFC),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: const Color(0xFFE2E8F0)),
                  ),
                  child: Directionality(
                    textDirection: TextDirection.rtl,
                    child: Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: page.words.map((w) {
                        final selected = _tappedWord == w;
                        return InkWell(
                          onTap: () {
                            setState(() => _tappedWord = w);
                            audio.speakUrdu(w.urdu, rate: 0.42);
                          },
                          borderRadius: BorderRadius.circular(8),
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 8, vertical: 2),
                            decoration: BoxDecoration(
                              color: selected
                                  ? const Color(0xFFFEF3C7)
                                  : Colors.transparent,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              w.urdu,
                              style: GoogleFonts.notoNastaliqUrdu(
                                fontSize: 28,
                                color: const Color(0xFF0F172A),
                              ),
                            ),
                          ),
                        );
                      }).toList(),
                    ),
                  ),
                ),

                if (_tappedWord != null) ...[
                  const SizedBox(height: 10),
                  Container(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 14, vertical: 10),
                    decoration: BoxDecoration(
                      color: const Color(0xFFECFDF5),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Text(
                      '${_tappedWord!.urdu} · ${_tappedWord!.roman} · ${_tappedWord!.english}',
                      style: const TextStyle(
                          fontWeight: FontWeight.w600, fontSize: 13),
                    ),
                  ),
                ],

                if (_showEnglish) ...[
                  const SizedBox(height: 14),
                  Text(
                    page.romanSentence,
                    style: const TextStyle(
                        fontSize: 15, fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    page.englishSentence,
                    style:
                        const TextStyle(fontSize: 13, color: Color(0xFF64748B)),
                  ),
                ],

                const Divider(height: 28),

                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    FilledButton.icon(
                      onPressed: () =>
                          audio.speakUrdu(page.urduSentence, rate: 0.42),
                      icon: const Icon(Icons.volume_up_rounded, size: 18),
                      label: const Text('Read Page Aloud'),
                      style: FilledButton.styleFrom(
                        backgroundColor: const Color(0xFF047857),
                      ),
                    ),
                    if (!audio.isRecording)
                      OutlinedButton.icon(
                        onPressed: () => audio.startRecording(story.id),
                        icon: const Icon(Icons.mic_rounded, size: 18),
                        label: const Text('Read & Record'),
                      )
                    else
                      FilledButton.icon(
                        onPressed: audio.stopRecording,
                        icon: const Icon(Icons.stop_rounded, size: 18),
                        label: const Text('Stop'),
                        style: FilledButton.styleFrom(
                          backgroundColor: const Color(0xFFE11D48),
                        ),
                      ),
                    if (audio.currentRecordingPath != null &&
                        !audio.isRecording)
                      OutlinedButton.icon(
                        onPressed: () => audio.playRecording(),
                        icon: const Icon(Icons.play_arrow_rounded, size: 18),
                        label: const Text('Listen Back'),
                      ),
                    if (audio.currentRecordingPath != null &&
                        !audio.isRecording &&
                        !_savedClip)
                      OutlinedButton(
                        onPressed: () async {
                          await progress.saveVoiceRecording(
                            label:
                                '${story.titleEnglish} · Page ${page.pageNumber}',
                            urduText: page.urduSentence,
                            context: 'story',
                            durationSec: audio.lastDurationSec,
                            localFilePath: audio.currentRecordingPath!,
                          );
                          setState(() => _savedClip = true);
                        },
                        child: const Text('Save Clip'),
                      ),
                  ],
                ),
                const SizedBox(height: 16),

                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    OutlinedButton(
                      onPressed: _pageIdx == 0
                          ? null
                          : () {
                              audio.clearCurrentRecording();
                              setState(() {
                                _pageIdx--;
                                _tappedWord = null;
                                _savedClip = false;
                              });
                            },
                      child: const Text('Previous'),
                    ),
                    FilledButton(
                      onPressed: () async {
                        if (!isLast) {
                          audio.clearCurrentRecording();
                          setState(() {
                            _pageIdx++;
                            _tappedWord = null;
                            _savedClip = false;
                          });
                        } else {
                          await progress.logStoryComplete(story.id);
                          if (context.mounted) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text(
                                    'Shabash! Finished "${story.titleEnglish}" (+4 stars)'),
                              ),
                            );
                            setState(() => _activeStory = null);
                          }
                        }
                      },
                      style: FilledButton.styleFrom(
                        backgroundColor: const Color(0xFF0F172A),
                      ),
                      child: Text(isLast ? 'Finish Story' : 'Next Page'),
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
