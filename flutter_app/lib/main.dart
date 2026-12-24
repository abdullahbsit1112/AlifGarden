import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import 'data/urdu_curriculum.dart';
import 'screens/games_screen.dart';
import 'screens/parent_dashboard_screen.dart';
import 'screens/stories_screen.dart';
import 'screens/tracing_screen.dart';
import 'services/audio_service.dart';
import 'services/firebase_progress_service.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  try {
    await Firebase.initializeApp();
  } catch (_) {
    // Firebase options can be generated with `flutterfire configure`.
    // FirebaseProgressService automatically falls back to local state if not yet configured.
  }

  final progressService = FirebaseProgressService();
  await progressService.initialize();

  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider.value(value: progressService),
        ChangeNotifierProvider(create: (_) => AudioService()),
      ],
      child: const AlifBayApp(),
    ),
  );
}

class AlifBayApp extends StatelessWidget {
  const AlifBayApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'AlifBay — Urdu for Kids',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        scaffoldBackgroundColor: const Color(0xFFF8FAFC),
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF047857),
          primary: const Color(0xFF047857),
        ),
        textTheme: GoogleFonts.plusJakartaSansTextTheme(),
      ),
      home: const AlifBayShell(),
    );
  }
}

class AlifBayShell extends StatefulWidget {
  const AlifBayShell({super.key});

  @override
  State<AlifBayShell> createState() => _AlifBayShellState();
}

class _AlifBayShellState extends State<AlifBayShell> {
  int _tabIndex = 0;
  String _selectedLetterId = 'bay';

  void _jumpToNextUnmastered(FirebaseProgressService progress) {
    final child = progress.activeChild;
    final nextLetter = urduAlphabet.firstWhere(
      (l) => !(child.letterProgress[l.id]?.mastered ?? false),
      orElse: () => urduAlphabet.first,
    );
    setState(() {
      _selectedLetterId = nextLetter.id;
      _tabIndex = 0;
    });
  }

  @override
  Widget build(BuildContext context) {
    final progress = context.watch<FirebaseProgressService>();
    final child = progress.activeChild;

    final screens = [
      TracingScreen(
        selectedLetterId: _selectedLetterId,
        onSelectLetter: (id) => setState(() => _selectedLetterId = id),
      ),
      const GamesScreen(),
      const StoriesScreen(),
      ParentDashboardScreen(
        onPracticeLetter: (id) => setState(() {
          _selectedLetterId = id;
          _tabIndex = 0;
        }),
      ),
    ];

    return Scaffold(
      appBar: AppBar(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        elevation: 0,
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(1),
          child: Container(height: 1, color: const Color(0xFFE2E8F0)),
        ),
        title: Row(
          children: [
            Text(
              'AlifBay',
              style: GoogleFonts.bricolageGrotesque(
                fontWeight: FontWeight.w700,
                fontSize: 20,
                color: const Color(0xFF0F172A),
              ),
            ),
            const SizedBox(width: 10),
            Text(
              '· ${child.name} · ${child.streakDays}d streak · ${child.totalStars}★',
              style: const TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w500,
                color: Color(0xFF64748B),
              ),
            ),
          ],
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 12),
            child: FilledButton(
              onPressed: () => _jumpToNextUnmastered(progress),
              style: FilledButton.styleFrom(
                backgroundColor: const Color(0xFF047857),
                padding: const EdgeInsets.symmetric(horizontal: 14),
              ),
              child: const Text('Next Letter', style: TextStyle(fontSize: 12)),
            ),
          ),
        ],
      ),
      body: SafeArea(child: screens[_tabIndex]),
      bottomNavigationBar: NavigationBar(
        backgroundColor: Colors.white,
        selectedIndex: _tabIndex,
        onDestinationSelected: (idx) => setState(() => _tabIndex = idx),
        indicatorColor: const Color(0xFFD1FAE5),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.edit_outlined),
            selectedIcon: Icon(Icons.edit_rounded, color: Color(0xFF047857)),
            label: 'Trace',
          ),
          NavigationDestination(
            icon: Icon(Icons.sports_esports_outlined),
            selectedIcon: Icon(Icons.sports_esports_rounded, color: Color(0xFF047857)),
            label: 'Games',
          ),
          NavigationDestination(
            icon: Icon(Icons.menu_book_outlined),
            selectedIcon: Icon(Icons.menu_book_rounded, color: Color(0xFF047857)),
            label: 'Stories',
          ),
          NavigationDestination(
            icon: Icon(Icons.bar_chart_outlined),
            selectedIcon: Icon(Icons.bar_chart_rounded, color: Color(0xFF047857)),
            label: 'Parents',
          ),
        ],
      ),
    );
  }
}
