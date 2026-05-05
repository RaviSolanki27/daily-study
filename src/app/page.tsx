"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Sparkles,
  Sun,
  Moon,
  Trophy,
  Upload,
  TrendingUp,
  Target,
  Calendar,
  BarChart3,
  Award,
  Clock,
  Zap,
  BookOpen,
  CheckCircle,
  Star,
} from "lucide-react";
import TaskCard from "../components/TaskCard";
import ProgressBar from "../components/ProgressBar";
import StreakDisplay from "../components/StreakDisplay";
import AchievementBadge from "../components/AchievementBadge";
import DailySummary from "../components/DailySummary";
import ChartComponent from "../components/ChartComponent";
import ImportExportPanel from "../components/ImportExportPanel";
import {
  buildStudyState,
  buildHeatmapDays,
  computeStreak,
  computeSubjectConsistency,
  createDefaultDay,
  evaluateAchievements,
  formatDate,
  getLastSevenDays,
  getPerformanceLabel,
  getTotalPoints,
  subjectGroups,
  StudyState,
  TaskKey,
  calculateScore,
} from "../lib/study";
import { loadStudyState, saveStudyState } from "../lib/storage";
import { exportStudyToCSV, mergeStudyLogs, parseStudyCSV } from "../lib/csv";

const today = formatDate(new Date());

export default function Home() {
  const [studyState, setStudyState] = useState<StudyState>(buildStudyState());
  const [selectedDate, setSelectedDate] = useState(today);
  const [mounted, setMounted] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const [overwriteMode, setOverwriteMode] = useState(false);
  const [unlockPopup, setUnlockPopup] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    const loaded = loadStudyState();
    if (loaded) {
      setStudyState(loaded);
      setSelectedDate(formatDate(new Date()));
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    root.classList.toggle("dark", studyState.theme === "dark");
    saveStudyState(studyState);
  }, [studyState, mounted]);

  const knownDates = useMemo(() => {
    const dates = new Set(Object.keys(studyState.dailyLogs));
    dates.add(today);
    return Array.from(dates).sort((a, b) => b.localeCompare(a));
  }, [studyState.dailyLogs]);

  const selectedLog = useMemo(
    () => studyState.dailyLogs[selectedDate] ?? createDefaultDay(selectedDate),
    [selectedDate, studyState.dailyLogs]
  );

  const level = Math.floor(studyState.totalPoints / 20) + 1;
  const progressToNext = 20 - (studyState.totalPoints % 20);

  const weeklyScores = useMemo(() => getLastSevenDays(studyState.dailyLogs), [studyState.dailyLogs]);
  const heatmap = useMemo(() => buildHeatmapDays(studyState.dailyLogs), [studyState.dailyLogs]);
  const subjectConsistency = useMemo(() => computeSubjectConsistency(studyState.dailyLogs), [studyState.dailyLogs]);

  // Calculate insights
  const insights = useMemo(() => {
    const totalDays = knownDates.length;
    const completedDays = Object.values(studyState.dailyLogs).filter(log => log.score > 0).length;
    const avgScore = totalDays > 0 ? Object.values(studyState.dailyLogs).reduce((sum, log) => sum + log.score, 0) / totalDays : 0;
    const bestScore = Math.max(...Object.values(studyState.dailyLogs).map(log => log.score), 0);
    const consistency = totalDays > 0 ? (completedDays / totalDays) * 100 : 0;

    return {
      totalDays,
      completedDays,
      avgScore: Math.round(avgScore * 10) / 10,
      bestScore,
      consistency: Math.round(consistency),
      streakRecord: studyState.streak.longest,
    };
  }, [studyState.dailyLogs, studyState.streak.longest, knownDates.length]);

  const handleThemeToggle = () => {
    setStudyState((prev) => ({ ...prev, theme: prev.theme === "light" ? "dark" : "light" }));
  };

  const updateLog = (updatedLog: typeof selectedLog) => {
    const score = calculateScore(updatedLog.tasks);
    const logWithScore = {
      ...updatedLog,
      score,
      performance: getPerformanceLabel(score),
    };

    const nextLogs = { ...studyState.dailyLogs, [updatedLog.date]: logWithScore };
    const nextStreak = computeStreak(nextLogs);
    const nextAchievements = evaluateAchievements(nextLogs, nextStreak, studyState.achievements);
    const newUnlock = Object.values(nextAchievements).find(
      (item) => item.unlocked && !studyState.achievements[item.id]?.unlocked
    );

    setStudyState((prev) => ({
      ...prev,
      dailyLogs: nextLogs,
      streak: nextStreak,
      achievements: nextAchievements,
      totalPoints: getTotalPoints(nextLogs),
    }));

    if (newUnlock) {
      setUnlockPopup(newUnlock.title);
      window.setTimeout(() => setUnlockPopup(null), 3200);
    }
  };

  const handleTaskToggle = (taskKey: TaskKey) => {
    updateLog({
      ...selectedLog,
      tasks: { ...selectedLog.tasks, [taskKey]: !selectedLog.tasks[taskKey] },
    });
  };

  const handleFieldChange = (field: "weakArea" | "notes", value: string) => {
    updateLog({ ...selectedLog, [field]: value });
  };

  const handleNavigate = (direction: "previous" | "next") => {
    const index = knownDates.indexOf(selectedDate);
    if (index === -1) return;
    const target = direction === "previous" ? knownDates[index + 1] : knownDates[index - 1];
    if (target) setSelectedDate(target);
  };

  const handleExport = () => {
    exportStudyToCSV(studyState.dailyLogs);
  };

  const handleImport = async (file: File, overwrite: boolean) => {
    setImportMessage("");
    try {
      const imported = await parseStudyCSV(file);
      if (!imported.length) {
        setImportMessage("Could not parse any rows from the CSV file.");
        return;
      }
      const mergedLogs = mergeStudyLogs(studyState.dailyLogs, imported, overwrite);
      const nextStreak = computeStreak(mergedLogs);
      const nextAchievements = evaluateAchievements(mergedLogs, nextStreak, studyState.achievements);
      setStudyState((prev) => ({
        ...prev,
        dailyLogs: mergedLogs,
        streak: nextStreak,
        achievements: nextAchievements,
        totalPoints: getTotalPoints(mergedLogs),
      }));
      setImportMessage(`Successfully imported ${imported.length} rows.`);
      if (imported.length) setSelectedDate(imported[0].date);
    } catch {
      setImportMessage("Import failed. Please upload a valid CSV with study logs.");
    }
  };

  const recentHistory = knownDates.slice(0, 4).map((date) => ({
    date,
    log: studyState.dailyLogs[date] ?? createDefaultDay(date),
  }));

  return (
    <div className="min-h-screen">
      {/* Header Section */}
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-6 py-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">StudyQuest</h1>
                <p className="text-sm text-muted-foreground">Premium Bank Exam Tracker</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleThemeToggle}
              className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-card text-foreground shadow-sm transition-all hover:bg-accent hover:shadow-md"
            >
              {studyState.theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
        {/* Hero Section */}
        <section className="mb-12 rounded-3xl bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 p-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-3xl"
          >
            <h2 className="text-4xl font-bold text-foreground sm:text-5xl">
              Transform Your Study Journey
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Track progress, build streaks, unlock achievements, and gain deep insights into your bank exam preparation.
              Every session counts toward your success.
            </p>
          </motion.div>
        </section>

        {/* Key Metrics Dashboard */}
        <section className="mb-12">
          <div className="mb-8 flex items-center gap-3">
            <BarChart3 className="h-6 w-6 text-blue-500" />
            <h3 className="text-2xl font-semibold text-foreground">Performance Overview</h3>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-500/10">
                  <Target className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Current Streak</p>
                  <p className="text-3xl font-bold text-foreground">{studyState.streak.current}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10">
                  <Award className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Points</p>
                  <p className="text-3xl font-bold text-foreground">{studyState.totalPoints}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Avg Score</p>
                  <p className="text-3xl font-bold text-foreground">{insights.avgScore}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500/10">
                  <Star className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Consistency</p>
                  <p className="text-3xl font-bold text-foreground">{insights.consistency}%</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Daily Mission Section */}
        <section className="mb-12">
          <div className="mb-8 flex items-center gap-3">
            <Calendar className="h-6 w-6 text-green-500" />
            <h3 className="text-2xl font-semibold text-foreground">Daily Mission</h3>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Today's Focus</p>
                    <h4 className="text-2xl font-bold text-foreground">{selectedDate}</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                      selectedLog.performance === 'Excellent' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                      selectedLog.performance === 'Good' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                      'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}>
                      {selectedLog.performance}
                    </span>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl bg-muted/50 p-4">
                    <p className="text-sm font-medium text-muted-foreground">Score</p>
                    <p className="text-3xl font-bold text-foreground">{selectedLog.score}</p>
                  </div>
                  <div className="rounded-xl bg-muted/50 p-4">
                    <p className="text-sm font-medium text-muted-foreground">Tasks Completed</p>
                    <p className="text-3xl font-bold text-foreground">{Object.values(selectedLog.tasks).filter(Boolean).length}</p>
                  </div>
                </div>
              </motion.div>

              <div className="grid gap-6 md:grid-cols-2">
                {subjectGroups.slice(0, 2).map((group) => (
                  <TaskCard
                    key={group.title}
                    title={group.title}
                    accent={group.accent}
                    tasks={selectedLog.tasks}
                    items={group.items}
                    onToggle={handleTaskToggle}
                  />
                ))}
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {subjectGroups.slice(2, 4).map((group) => (
                  <TaskCard
                    key={group.title}
                    title={group.title}
                    accent={group.accent}
                    tasks={selectedLog.tasks}
                    items={group.items}
                    onToggle={handleTaskToggle}
                  />
                ))}
              </div>

              <TaskCard
                title="Bonus Challenges"
                accent="from-rose-500 to-pink-500"
                tasks={selectedLog.tasks}
                items={subjectGroups[4].items}
                onToggle={handleTaskToggle}
              />
            </div>

            <div className="space-y-6">
              <DailySummary log={selectedLog} level={level} progressToNext={progressToNext} />
              <StreakDisplay current={studyState.streak.current} longest={studyState.streak.longest} lastActive={studyState.streak.lastActive} />
            </div>
          </div>
        </section>

        {/* Reflection & Notes Section */}
        <section className="mb-12">
          <div className="mb-8 flex items-center gap-3">
            <BookOpen className="h-6 w-6 text-indigo-500" />
            <h3 className="text-2xl font-semibold text-foreground">Reflection & Notes</h3>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Areas for Improvement</label>
                <input
                  value={selectedLog.weakArea}
                  onChange={(event) => handleFieldChange("weakArea", event.target.value)}
                  placeholder="e.g. Data Interpretation, Reasoning..."
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Session Notes</label>
                <textarea
                  value={selectedLog.notes}
                  onChange={(event) => handleFieldChange("notes", event.target.value)}
                  rows={4}
                  placeholder="Reflect on your study session..."
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
          </motion.div>
        </section>

        {/* Achievements Section */}
        <section className="mb-12">
          <div className="mb-8 flex items-center gap-3">
            <Trophy className="h-6 w-6 text-yellow-500" />
            <h3 className="text-2xl font-semibold text-foreground">Achievements</h3>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Object.values(studyState.achievements).map((achievement) => (
                <AchievementBadge
                  key={achievement.id}
                  title={achievement.title}
                  description={achievement.description}
                  unlocked={achievement.unlocked}
                  iconName={achievement.iconName}
                />
              ))}
            </div>
          </motion.div>
        </section>

        {/* Analytics Section */}
        <section className="mb-12">
          <div className="mb-8 flex items-center gap-3">
            <TrendingUp className="h-6 w-6 text-blue-500" />
            <h3 className="text-2xl font-semibold text-foreground">Analytics & Insights</h3>
          </div>
          <ChartComponent weeklyScores={weeklyScores} heatmap={heatmap} subjectConsistency={subjectConsistency} totalPoints={studyState.totalPoints} />
        </section>

        {/* Data Management Section */}
        <section className="mb-12">
          <div className="mb-8 flex items-center gap-3">
            <Zap className="h-6 w-6 text-purple-500" />
            <h3 className="text-2xl font-semibold text-foreground">Data Management</h3>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <ImportExportPanel
              onExport={handleExport}
              onImport={handleImport}
              importMessage={importMessage}
              overwriteMode={overwriteMode}
              setOverwriteMode={setOverwriteMode}
            />

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-4">
                <Clock className="h-5 w-5 text-muted-foreground" />
                <h4 className="text-lg font-semibold text-foreground">Recent Sessions</h4>
              </div>
              <div className="space-y-3">
                {recentHistory.map(({ date, log }) => (
                  <button
                    key={date}
                    type="button"
                    onClick={() => setSelectedDate(date)}
                    className={`w-full rounded-xl border p-4 text-left transition-all hover:shadow-md ${
                      date === selectedDate
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
                        : "border-border bg-card hover:border-border/80"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-foreground">{date}</p>
                        <p className="text-sm text-muted-foreground">{log.performance} • {log.score} points</p>
                      </div>
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Navigation Section */}
        <section className="mb-12">
          <div className="mb-8 flex items-center gap-3">
            <Calendar className="h-6 w-6 text-green-500" />
            <h3 className="text-2xl font-semibold text-foreground">Session Navigation</h3>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Navigate through your study history</p>
                <p className="text-2xl font-bold text-foreground">{knownDates.length} sessions recorded</p>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => handleNavigate("previous")}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-sm transition-all hover:bg-accent hover:shadow-md disabled:opacity-50"
                  disabled={knownDates.indexOf(selectedDate) >= knownDates.length - 1}
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate("next")}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-sm transition-all hover:bg-accent hover:shadow-md disabled:opacity-50"
                  disabled={knownDates.indexOf(selectedDate) <= 0}
                >
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Achievement Unlock Toast */}
      <AnimatePresence>
        {unlockPopup ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-6 right-6 z-50 w-[clamp(300px,30vw,400px)] rounded-2xl border border-green-200 bg-green-50 p-6 shadow-xl dark:border-green-800 dark:bg-green-950"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-500">
                <Trophy className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-green-800 dark:text-green-200">Achievement Unlocked!</p>
                <p className="text-lg font-bold text-green-900 dark:text-green-100">{unlockPopup}</p>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}