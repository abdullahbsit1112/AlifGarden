import React, { useCallback, useState } from 'react';
import { AppSection } from './types';
import { URDU_ALPHABET } from './data/urduAlphabet';
import { useProgressStore } from './store/useProgressStore';
import { TopNav } from './components/TopNav';
import { OverviewStrip } from './components/OverviewStrip';
import { TracingStudio } from './components/TracingStudio';
import { GamesHub } from './components/GamesHub';
import { StoryReader } from './components/StoryReader';
import { ParentDashboard } from './components/ParentDashboard';

export function App() {
  const {
    activeChild,
    children,
    settings,
    switchChild,
    addChildProfile,
    logLetterTrace,
    logGameRound,
    logStoryComplete,
    saveVoiceRecording,
    deleteRecording,
    updateDailyGoal,
    updateSettings,
    resetDemoData,
  } = useProgressStore();

  const [activeSection, setActiveSection] = useState<AppSection>('trace');
  const [selectedLetterId, setSelectedLetterId] = useState<string>('bay');

  // Jumps straight to the next unmastered letter in the Tracing Studio
  const handleContinueLesson = useCallback(() => {
    const nextUnmastered =
      URDU_ALPHABET.find((letter) => !activeChild.letterProgress[letter.id]?.mastered) ||
      URDU_ALPHABET[0];
    setSelectedLetterId(nextUnmastered.id);
    setActiveSection('trace');
  }, [activeChild.letterProgress]);

  const handlePracticeLetterFromParent = useCallback((letterId: string) => {
    setSelectedLetterId(letterId);
    setActiveSection('trace');
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col pb-16 md:pb-0">
      <TopNav
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onContinueLesson={handleContinueLesson}
      />

      {activeSection !== 'parents' && (
        <OverviewStrip
          activeChild={activeChild}
          childrenList={children}
          onSwitchChild={switchChild}
        />
      )}

      <main className="flex-1">
        {activeSection === 'trace' && (
          <TracingStudio
            selectedLetterId={selectedLetterId}
            onSelectLetter={setSelectedLetterId}
            activeChild={activeChild}
            showRomanHelper={settings.showRomanHelper}
            soundEffectsEnabled={settings.soundEffectsEnabled}
            onLogTrace={logLetterTrace}
            onSaveRecording={saveVoiceRecording}
          />
        )}

        {activeSection === 'games' && (
          <GamesHub
            showRomanHelper={settings.showRomanHelper}
            soundEffectsEnabled={settings.soundEffectsEnabled}
            onLogGameRound={logGameRound}
          />
        )}

        {activeSection === 'stories' && (
          <StoryReader
            activeChild={activeChild}
            showRomanHelper={settings.showRomanHelper}
            soundEffectsEnabled={settings.soundEffectsEnabled}
            onCompleteStory={logStoryComplete}
            onSaveRecording={saveVoiceRecording}
          />
        )}

        {activeSection === 'parents' && (
          <ParentDashboard
            activeChild={activeChild}
            childrenList={children}
            settings={settings}
            onSwitchChild={switchChild}
            onAddChild={addChildProfile}
            onUpdateDailyGoal={updateDailyGoal}
            onUpdateSettings={updateSettings}
            onDeleteRecording={deleteRecording}
            onPracticeLetter={handlePracticeLetterFromParent}
            onResetDemo={resetDemoData}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>AlifBay · Urdu reading &amp; Nastaliq writing companion for families abroad</p>
          <p className="font-urdu-tight text-base text-slate-600">ا ب پ ت ٹ ث</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
