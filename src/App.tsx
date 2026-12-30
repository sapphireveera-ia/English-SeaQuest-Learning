import React, { useState, useEffect, useMemo } from 'react';
import { GameMode, Team, StudentProfile } from './types/game';
import { GamePackage } from './types/gamePackage';
import { DEFAULT_BUILTIN_PACKAGE } from './data/defaultPackage';
import { GAME_STATIONS } from './data/questions';
import { soundManager } from './utils/audio';
import { adaptPackageForGames } from './utils/packageAdapter';

// Components
import { TeacherDashboard } from './components/dashboard/TeacherDashboard';
import { CreatePackageWizard } from './components/wizard/CreatePackageWizard';
import { SettingsModal } from './components/settings/SettingsModal';
import { HelpModal } from './components/help/HelpModal';
import { Navbar } from './components/Navbar';
import { AdventureMap } from './components/AdventureMap';
import { SessionTimer } from './components/SessionTimer';
import { TeamScoreboard } from './components/TeamScoreboard';
import { CertificateModal } from './components/CertificateModal';
import { StudentModal } from './components/StudentModal';
import { GameModalWrapper } from './components/games/GameModalWrapper';

// 8 Games
import { Game1Quiz } from './components/games/Game1Quiz';
import { Game2Memory } from './components/games/Game2Memory';
import { Game3Speaking } from './components/games/Game3Speaking';
import { Game4WordScramble } from './components/games/Game4WordScramble';
import { Game5SentenceTrain } from './components/games/Game5SentenceTrain';
import { Game6Listening } from './components/games/Game6Listening';
import { Game7FillInBlank } from './components/games/Game7FillInBlank';
import { Game8Detective } from './components/games/Game8Detective';

import { validateAndRepairGameQuestions } from './services/geminiService';

type AppView = 'dashboard' | 'wizard' | 'player';

function repairPackageIfIncomplete(pkg: GamePackage): GamePackage {
  if (!pkg) return pkg;
  const mb = pkg.materialBank || {
    title: pkg.title || 'Materi Belajar',
    gradeLevel: pkg.gradeLevel || 'Kelas 3 SD',
    difficulty: pkg.difficulty || 'Sedang',
    explanationLanguage: 'Bahasa Indonesia',
    vocabulary: [],
    sentencePatterns: [],
    sampleSentences: [],
    dialogues: [],
    grammarNotes: [],
  };
  const g = pkg.games || ({} as any);
  return {
    ...pkg,
    materialBank: mb,
    games: {
      mcq: Array.isArray(g.mcq) && g.mcq.length > 0 ? g.mcq : validateAndRepairGameQuestions('mcq', [], mb),
      memory: Array.isArray(g.memory?.pairs) && g.memory.pairs.length > 0
        ? g.memory
        : Array.isArray(g.memory) && g.memory.length > 0
        ? { pairs: g.memory }
        : validateAndRepairGameQuestions('memory', [], mb),
      speaking: Array.isArray(g.speaking) && g.speaking.length > 0 ? g.speaking : validateAndRepairGameQuestions('speaking', [], mb),
      wordScramble: Array.isArray(g.wordScramble) && g.wordScramble.length > 0 ? g.wordScramble : validateAndRepairGameQuestions('wordScramble', [], mb),
      sentenceBuilder: Array.isArray(g.sentenceBuilder) && g.sentenceBuilder.length > 0 ? g.sentenceBuilder : validateAndRepairGameQuestions('sentenceBuilder', [], mb),
      listening: Array.isArray(g.listening) && g.listening.length > 0 ? g.listening : validateAndRepairGameQuestions('listening', [], mb),
      fillBlank: Array.isArray(g.fillBlank) && g.fillBlank.length > 0 ? g.fillBlank : validateAndRepairGameQuestions('fillBlank', [], mb),
      spotError: Array.isArray(g.spotError) && g.spotError.length > 0 ? g.spotError : validateAndRepairGameQuestions('spotError', [], mb),
    },
  };
}

export default function App() {
  // Navigation views: dashboard (teacher home) | wizard (create/edit package) | player (adventure map & games)
  const [view, setView] = useState<AppView>('dashboard');

  // Packages Management State
  const [packages, setPackages] = useState<GamePackage[]>(() => {
    try {
      const saved = localStorage.getItem('seaquest_game_packages') || localStorage.getItem('owly_game_packages');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(repairPackageIfIncomplete);
        }
      }
    } catch (e) {
      console.error('Error loading packages from localStorage:', e);
    }
    return [repairPackageIfIncomplete(DEFAULT_BUILTIN_PACKAGE)];
  });

  const [activePackage, setActivePackage] = useState<GamePackage>(
    () => repairPackageIfIncomplete(packages[0] || DEFAULT_BUILTIN_PACKAGE)
  );

  const [editingPackage, setEditingPackage] = useState<GamePackage | null>(null);

  // Modals state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);

  // Student & Game Session States
  const [playerName, setPlayerName] = useState<string>(() => {
    return localStorage.getItem('seaquest_player_name') || localStorage.getItem('owly_player_name') || 'Budi';
  });
  const [gameMode, setGameMode] = useState<GameMode>('session60');
  const [activeGameId, setActiveGameId] = useState<number | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return soundManager.isSoundEnabled();
  });
  const [sessionTimerKey, setSessionTimerKey] = useState(0);

  // Saved Students Profile History
  const [savedStudents, setSavedStudents] = useState<StudentProfile[]>(() => {
    try {
      const saved = localStorage.getItem('seaquest_saved_students') || localStorage.getItem('owly_saved_students');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Star & Score Tracking per package in localStorage
  const starsStorageKey = `seaquest_stars_${activePackage.id}`;
  const scoresStorageKey = `seaquest_scores_${activePackage.id}`;

  const [gameStars, setGameStars] = useState<Record<number, number>>(() => {
    try {
      const saved = localStorage.getItem(starsStorageKey) || localStorage.getItem(`owly_stars_${activePackage.id}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [gameScores, setGameScores] = useState<Record<number, number>>(() => {
    try {
      const saved = localStorage.getItem(scoresStorageKey) || localStorage.getItem(`owly_scores_${activePackage.id}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // When active package changes, load its stars & scores
  useEffect(() => {
    try {
      const savedStars = localStorage.getItem(`seaquest_stars_${activePackage.id}`) || localStorage.getItem(`owly_stars_${activePackage.id}`);
      setGameStars(savedStars ? JSON.parse(savedStars) : {});
      const savedScores = localStorage.getItem(`seaquest_scores_${activePackage.id}`) || localStorage.getItem(`owly_scores_${activePackage.id}`);
      setGameScores(savedScores ? JSON.parse(savedScores) : {});
    } catch {
      setGameStars({});
      setGameScores({});
    }
  }, [activePackage.id]);

  // Persist packages to localStorage
  useEffect(() => {
    localStorage.setItem('seaquest_game_packages', JSON.stringify(packages));
  }, [packages]);

  // Sync current student state to localStorage
  useEffect(() => {
    localStorage.setItem('seaquest_player_name', playerName);
  }, [playerName]);

  useEffect(() => {
    localStorage.setItem(`seaquest_stars_${activePackage.id}`, JSON.stringify(gameStars));
  }, [gameStars, activePackage.id]);

  useEffect(() => {
    localStorage.setItem(`seaquest_scores_${activePackage.id}`, JSON.stringify(gameScores));
  }, [gameScores, activePackage.id]);

  useEffect(() => {
    localStorage.setItem('seaquest_saved_students', JSON.stringify(savedStudents));
  }, [savedStudents]);

  // Classroom Teams
  const [teams, setTeams] = useState<Team[]>([
    {
      id: 'team1',
      name: 'Tim Singa',
      color: 'red',
      bgColor: 'bg-rose-50',
      borderColor: 'border-rose-300',
      textColor: 'text-rose-900',
      avatar: '🦁',
      score: 0,
    },
    {
      id: 'team2',
      name: 'Tim Lumba',
      color: 'blue',
      bgColor: 'bg-sky-50',
      borderColor: 'border-sky-300',
      textColor: 'text-sky-900',
      avatar: '🐬',
      score: 0,
    },
    {
      id: 'team3',
      name: 'Tim Harimau',
      color: 'amber',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-300',
      textColor: 'text-amber-900',
      avatar: '🐯',
      score: 0,
    },
    {
      id: 'team4',
      name: 'Tim Panda',
      color: 'emerald',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-300',
      textColor: 'text-emerald-900',
      avatar: '🐼',
      score: 0,
    },
  ]);
  const [activeTeamIndex, setActiveTeamIndex] = useState(0);

  // Active game play metrics
  const [activeGameScore, setActiveGameScore] = useState(0);
  const [activeGameCorrectCount, setActiveGameCorrectCount] = useState(0);
  const [activeGameCompleted, setActiveGameCompleted] = useState(false);
  const [gameSessionKey, setGameSessionKey] = useState(0);

  // Convert active package games into adaptable question structures for the 8 game components
  const adaptedGames = useMemo(() => {
    return adaptPackageForGames(activePackage);
  }, [activePackage]);

  // Compute total stars & points
  const totalStars = Object.values(gameStars).reduce((acc, curr) => acc + curr, 0);
  const totalPoints = Object.values(gameScores).reduce((acc, curr) => acc + curr, 0);

  // Helper: Persist current student to history
  const saveCurrentStudentToHistory = (
    nameToSave: string,
    starsToSave: Record<number, number>,
    scoresToSave: Record<number, number>
  ) => {
    if (!nameToSave.trim()) return;
    const pts = Object.values(scoresToSave).reduce((a, b) => a + b, 0);
    setSavedStudents((prev) => {
      const existingIdx = prev.findIndex(
        (s) => s.name.toLowerCase() === nameToSave.toLowerCase()
      );
      const updatedProfile: StudentProfile = {
        id: existingIdx >= 0 ? prev[existingIdx].id : `st_${Date.now()}`,
        name: nameToSave,
        gameStars: starsToSave,
        gameScores: scoresToSave,
        totalPoints: pts,
        lastPlayedAt: new Date().toISOString(),
      };

      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = updatedProfile;
        return copy;
      }
      return [updatedProfile, ...prev];
    });
  };

  // Sound toggle
  const handleToggleSound = () => {
    const newState = soundManager.toggleSound();
    setSoundEnabled(newState);
  };

  // Select package from dashboard to play
  const handleSelectPackageToPlay = (pkg: GamePackage) => {
    soundManager.playClick();
    const repaired = repairPackageIfIncomplete(pkg);
    setActivePackage(repaired);
    setActiveGameId(null);
    setView('player');
  };

  // Create new package wizard
  const handleCreateNewPackage = () => {
    soundManager.playClick();
    setEditingPackage(null);
    setView('wizard');
  };

  // Edit package wizard
  const handleEditPackage = (pkg: GamePackage) => {
    soundManager.playClick();
    const repaired = repairPackageIfIncomplete(pkg);
    setEditingPackage(repaired);
    setView('wizard');
  };

  // Delete package
  const handleDeletePackage = (id: string) => {
    soundManager.playClick();
    setPackages((prev) => prev.filter((p) => p.id !== id));
  };

  // Import package
  const handleImportPackage = (pkg: GamePackage) => {
    const repaired = repairPackageIfIncomplete(pkg);
    setPackages((prev) => [repaired, ...prev]);
  };

  // Save package from wizard
  const handleSavePackageFromWizard = (pkg: GamePackage, andPlay: boolean) => {
    const repaired = repairPackageIfIncomplete(pkg);
    setPackages((prev) => {
      const existingIdx = prev.findIndex((p) => p.id === repaired.id);
      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = repaired;
        return copy;
      }
      return [repaired, ...prev];
    });

    if (andPlay) {
      setActivePackage(repaired);
      setActiveGameId(null);
      setView('player');
    } else {
      setView('dashboard');
    }
  };

  // Reset local packages to defaults
  const handleResetPackages = () => {
    setPackages([DEFAULT_BUILTIN_PACKAGE]);
    setActivePackage(DEFAULT_BUILTIN_PACKAGE);
    localStorage.removeItem('seaquest_game_packages');
    localStorage.removeItem('owly_game_packages');
  };

  // Reset students history
  const handleResetStudents = () => {
    setSavedStudents([]);
    localStorage.removeItem('seaquest_saved_students');
    localStorage.removeItem('owly_saved_students');
  };

  // Station select
  const handleSelectStation = (stationId: number) => {
    setActiveGameId(stationId);
    setActiveGameScore(0);
    setActiveGameCorrectCount(0);
    setActiveGameCompleted(false);
    setGameSessionKey((prev) => prev + 1);
  };

  const handleBackToMap = () => {
    soundManager.playClick();
    setActiveGameId(null);
  };

  // Switch to completely NEW student (reset session to beginning)
  const handleStartNewStudent = (newStudentName: string, mode: GameMode) => {
    saveCurrentStudentToHistory(playerName, gameStars, gameScores);

    setPlayerName(newStudentName);
    setGameMode(mode);
    setGameStars({});
    setGameScores({});
    setActiveGameId(null);
    setActiveGameScore(0);
    setActiveGameCorrectCount(0);
    setActiveGameCompleted(false);
    setSessionTimerKey((prev) => prev + 1);

    saveCurrentStudentToHistory(newStudentName, {}, {});
  };

  // Switch to an existing saved student profile (supports startFresh from the beginning)
  const handleSwitchStudent = (student: StudentProfile, startFresh?: boolean) => {
    saveCurrentStudentToHistory(playerName, gameStars, gameScores);

    setPlayerName(student.name);
    if (startFresh) {
      setGameStars({});
      setGameScores({});
      saveCurrentStudentToHistory(student.name, {}, {});
    } else {
      setGameStars(student.gameStars || {});
      setGameScores(student.gameScores || {});
    }
    setActiveGameId(null);
    setActiveGameScore(0);
    setActiveGameCorrectCount(0);
    setActiveGameCompleted(false);
    setSessionTimerKey((prev) => prev + 1);
  };

  // Reset the current student's progress to 0 stars from beginning
  const handleResetCurrentStudent = () => {
    setGameStars({});
    setGameScores({});
    setActiveGameId(null);
    setActiveGameScore(0);
    setActiveGameCorrectCount(0);
    setActiveGameCompleted(false);
    setSessionTimerKey((prev) => prev + 1);
    saveCurrentStudentToHistory(playerName, {}, {});
  };

  // Delete a student from saved history
  const handleDeleteStudent = (id: string) => {
    setSavedStudents((prev) => prev.filter((s) => s.id !== id));
  };

  const handleUpdateActiveGameScore = (delta: number) => {
    setActiveGameScore((prev) => prev + delta);
    if (gameMode === 'team') {
      setTeams((prev) =>
        prev.map((t, idx) =>
          idx === activeTeamIndex ? { ...t, score: t.score + delta } : t
        )
      );
    }
  };

  const handleCompleteActiveGame = (finalScore: number, correctCount: number) => {
    if (!activeGameId) return;

    let earnedStars = 1;
    if (correctCount >= 9) earnedStars = 3;
    else if (correctCount >= 6) earnedStars = 2;

    const newStars = {
      ...gameStars,
      [activeGameId]: Math.max(gameStars[activeGameId] || 0, earnedStars),
    };
    const newScores = {
      ...gameScores,
      [activeGameId]: Math.max(gameScores[activeGameId] || 0, finalScore),
    };

    setGameStars(newStars);
    setGameScores(newScores);
    setActiveGameCompleted(true);
    setActiveGameCorrectCount(correctCount);

    saveCurrentStudentToHistory(playerName, newStars, newScores);

    if (gameMode === 'session60' && activeGameId === 8) {
      setTimeout(() => {
        setShowCertificate(true);
      }, 1500);
    }
  };

  const handleRestartActiveGame = () => {
    setActiveGameScore(0);
    setActiveGameCorrectCount(0);
    setActiveGameCompleted(false);
    setGameSessionKey((prev) => prev + 1);
  };

  const handleNextGameSequential = () => {
    if (activeGameId && activeGameId < 8) {
      handleSelectStation(activeGameId + 1);
    } else {
      setActiveGameId(null);
      setShowCertificate(true);
    }
  };

  const handleAddTeamScore = (teamIndex: number, delta: number) => {
    soundManager.playClick();
    setTeams((prev) =>
      prev.map((t, idx) => (idx === teamIndex ? { ...t, score: t.score + delta } : t))
    );
  };

  const handleNextTeamTurn = () => {
    soundManager.playClick();
    setActiveTeamIndex((prev) => (prev + 1) % teams.length);
  };

  // 1. Dashboard View (Guru Home)
  if (view === 'dashboard') {
    return (
      <>
        <TeacherDashboard
          packages={packages}
          onSelectPackageToPlay={handleSelectPackageToPlay}
          onCreateNewPackage={handleCreateNewPackage}
          onEditPackage={handleEditPackage}
          onDeletePackage={handleDeletePackage}
          onImportPackage={handleImportPackage}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenHelp={() => setIsHelpOpen(true)}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />

        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          onResetPackages={handleResetPackages}
          onResetStudents={handleResetStudents}
        />

        <HelpModal
          isOpen={isHelpOpen}
          onClose={() => setIsHelpOpen(false)}
        />
      </>
    );
  }

  // 2. Wizard View (Create / Edit Package)
  if (view === 'wizard') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
        <CreatePackageWizard
          initialPackage={editingPackage}
          onCancel={() => setView('dashboard')}
          onSavePackage={handleSavePackageFromWizard}
        />
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          onResetPackages={handleResetPackages}
          onResetStudents={handleResetStudents}
        />
        <HelpModal
          isOpen={isHelpOpen}
          onClose={() => setIsHelpOpen(false)}
        />
      </div>
    );
  }

  // 3. Player View (Interactive Adventure Map & 8 Games)
  const activeStation = activeGameId
    ? GAME_STATIONS.find((s) => s.id === activeGameId) || GAME_STATIONS[0]
    : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Top Navbar with Ganti Murid button & Back to Teacher Dashboard */}
      <Navbar
        playerName={playerName}
        packageTitle={activePackage.title}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        activeGameId={activeGameId}
        onBackToMap={handleBackToMap}
        onOpenCertificate={() => setShowCertificate(true)}
        onBackToDashboard={() => {
          soundManager.playClick();
          setActiveGameId(null);
          setView('dashboard');
        }}
        gameMode={gameMode}
        onChangeMode={(m) => setGameMode(m)}
        teams={teams}
        activeTeamIndex={activeTeamIndex}
        totalStars={totalStars}
        onOpenStudentModal={() => setIsStudentModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-12">
        {/* Session Timer & Classroom Scoreboard bar */}
        <div className="max-w-6xl mx-auto px-4 pt-3 flex flex-col gap-3">
          {gameMode === 'session60' && (
            <SessionTimer key={sessionTimerKey} activeGameId={activeGameId} />
          )}

          {gameMode === 'team' && (
            <TeamScoreboard
              teams={teams}
              activeTeamIndex={activeTeamIndex}
              onSelectTeam={(idx) => setActiveTeamIndex(idx)}
              onAddScore={handleAddTeamScore}
              onNextTurn={handleNextTeamTurn}
            />
          )}
        </div>

        {/* View Routing: Adventure Map OR Active Game */}
        {!activeGameId ? (
          <AdventureMap
            gameMode={gameMode}
            gameStars={gameStars}
            gameScores={gameScores}
            onSelectStation={handleSelectStation}
            onOpenCertificate={() => setShowCertificate(true)}
            playerName={playerName}
            packageTitle={activePackage.title}
            onChangePlayerName={(name) => {
              setPlayerName(name);
              saveCurrentStudentToHistory(name, gameStars, gameScores);
            }}
            onOpenStudentModal={() => setIsStudentModalOpen(true)}
            onResetCurrentStudent={handleResetCurrentStudent}
            onBackToDashboard={() => setView('dashboard')}
          />
        ) : (
          activeStation && (
            <GameModalWrapper
              key={`${activeGameId}_${gameSessionKey}`}
              station={activeStation}
              currentQuestionIndex={0}
              totalQuestions={10}
              score={activeGameScore}
              onExit={handleBackToMap}
              onRestart={handleRestartActiveGame}
              onNextGame={handleNextGameSequential}
              hasNextGame={activeGameId < 8}
              isCompleted={activeGameCompleted}
              correctAnswersCount={activeGameCorrectCount}
              onOpenStudentModal={() => setIsStudentModalOpen(true)}
            >
              {activeGameId === 1 && (
                <Game1Quiz
                  questions={adaptedGames.mcq}
                  onComplete={handleCompleteActiveGame}
                  onUpdateScore={handleUpdateActiveGameScore}
                />
              )}
              {activeGameId === 2 && (
                <Game2Memory
                  pairs={adaptedGames.memory}
                  allPairs={adaptedGames.memory}
                  onComplete={handleCompleteActiveGame}
                  onUpdateScore={handleUpdateActiveGameScore}
                />
              )}
              {activeGameId === 3 && (
                <Game3Speaking
                  questions={adaptedGames.speaking}
                  onComplete={handleCompleteActiveGame}
                  onUpdateScore={handleUpdateActiveGameScore}
                />
              )}
              {activeGameId === 4 && (
                <Game4WordScramble
                  questions={adaptedGames.wordScramble}
                  onComplete={handleCompleteActiveGame}
                  onUpdateScore={handleUpdateActiveGameScore}
                />
              )}
              {activeGameId === 5 && (
                <Game5SentenceTrain
                  questions={adaptedGames.sentenceTrain}
                  onComplete={handleCompleteActiveGame}
                  onUpdateScore={handleUpdateActiveGameScore}
                />
              )}
              {activeGameId === 6 && (
                <Game6Listening
                  questions={adaptedGames.listening}
                  onComplete={handleCompleteActiveGame}
                  onUpdateScore={handleUpdateActiveGameScore}
                />
              )}
              {activeGameId === 7 && (
                <Game7FillInBlank
                  questions={adaptedGames.fillBlank}
                  onComplete={handleCompleteActiveGame}
                  onUpdateScore={handleUpdateActiveGameScore}
                />
              )}
              {activeGameId === 8 && (
                <Game8Detective
                  questions={adaptedGames.detective}
                  onComplete={handleCompleteActiveGame}
                  onUpdateScore={handleUpdateActiveGameScore}
                />
              )}
            </GameModalWrapper>
          )
        )}
      </main>

      {/* Completion Certificate Modal */}
      <CertificateModal
        isOpen={showCertificate}
        onClose={() => setShowCertificate(false)}
        playerName={playerName}
        totalStars={totalStars}
        totalPoints={totalPoints}
        packageTitle={activePackage.title}
        onOpenStudentModal={() => setIsStudentModalOpen(true)}
      />

      {/* Student Switcher & New Session Modal */}
      <StudentModal
        isOpen={isStudentModalOpen}
        onClose={() => setIsStudentModalOpen(false)}
        currentStudentName={playerName}
        savedStudents={savedStudents}
        onStartNewStudent={handleStartNewStudent}
        onSwitchStudent={handleSwitchStudent}
        onResetCurrentStudent={handleResetCurrentStudent}
        onDeleteStudent={handleDeleteStudent}
        currentMode={gameMode}
      />

      {/* Global Settings & Help Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onResetPackages={handleResetPackages}
        onResetStudents={handleResetStudents}
      />

      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />
    </div>
  );
}
