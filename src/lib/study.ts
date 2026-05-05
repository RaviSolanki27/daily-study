import { Crown, RefreshCw, Sparkles, Trophy } from "lucide-react";

export type TaskKey =
  | "quants1"
  | "quants2"
  | "reasoning1"
  | "reasoning2"
  | "english"
  | "ga"
  | "mock"
  | "revision";

export type TaskState = Record<TaskKey, boolean>;

export type PerformanceLabel = "Missed" | "Good" | "Excellent";

export interface DailyLog {
  date: string;
  tasks: TaskState;
  score: number;
  weakArea: string;
  notes: string;
  streak: number;
  performance: PerformanceLabel;
}

export interface StreakState {
  current: number;
  longest: number;
  lastActive: string;
}

export interface AchievementState {
  id: string;
  unlocked: boolean;
  unlockedAt?: string;
  title: string;
  description: string;
  iconName: string;
}

export interface StudyState {
  dailyLogs: Record<string, DailyLog>;
  achievements: Record<string, AchievementState>;
  streak: StreakState;
  totalPoints: number;
  theme: "light" | "dark";
}

export const taskPoints: Record<TaskKey, number> = {
  quants1: 1,
  quants2: 1,
  reasoning1: 1,
  reasoning2: 1,
  english: 1,
  ga: 1,
  mock: 2,
  revision: 1,
};

export const subjectGroups = [
  {
    title: "Quants",
    accent: "from-emerald-500 to-cyan-500",
    items: [
      { key: "quants1" as const, label: "Problem drill", points: 1 },
      { key: "quants2" as const, label: "Speed round", points: 1 },
    ],
  },
  {
    title: "Reasoning",
    accent: "from-sky-500 to-violet-500",
    items: [
      { key: "reasoning1" as const, label: "Puzzle practice", points: 1 },
      { key: "reasoning2" as const, label: "Logic set", points: 1 },
    ],
  },
  {
    title: "English",
    accent: "from-indigo-500 to-fuchsia-500",
    items: [{ key: "english" as const, label: "Reading session", points: 1 }],
  },
  {
    title: "General Awareness",
    accent: "from-amber-500 to-orange-500",
    items: [{ key: "ga" as const, label: "Daily news scan", points: 1 }],
  },
  {
    title: "Bonus",
    accent: "from-rose-500 to-pink-500",
    items: [
      { key: "mock" as const, label: "Mock test", points: 2 },
      { key: "revision" as const, label: "Revision", points: 1 },
    ],
  },
];

const todayString = (date?: Date) =>
  (date ?? new Date()).toISOString().slice(0, 10);

export function formatDate(date: Date | string) {
  if (typeof date === "string") return date;
  return todayString(date);
}

export function createDefaultDay(date: string): DailyLog {
  return {
    date,
    tasks: {
      quants1: false,
      quants2: false,
      reasoning1: false,
      reasoning2: false,
      english: false,
      ga: false,
      mock: false,
      revision: false,
    },
    score: 0,
    weakArea: "",
    notes: "",
    streak: 0,
    performance: "Missed",
  };
}

export function calculateScore(tasks: TaskState) {
  return Object.entries(tasks).reduce((sum, [key, checked]) => {
    if (!checked) return sum;
    return sum + taskPoints[key as TaskKey];
  }, 0);
}

export function getPerformanceLabel(score: number): PerformanceLabel {
  if (score >= 5) return "Excellent";
  if (score >= 3) return "Good";
  return "Missed";
}

export const achievementCatalog = [
  {
    id: "firstStep",
    title: "First Step",
    description: "Complete your first study day.",
    iconName: "Sparkles",
    condition: (dailyLogs: Record<string, DailyLog>) =>
      Object.values(dailyLogs).some((log) => log.score > 0),
  },
  {
    id: "consistencyKing",
    title: "Consistency King",
    description: "Maintain a 5-day streak with 3+ points.",
    iconName: "Crown",
    condition: (dailyLogs: Record<string, DailyLog>, streak: StreakState) =>
      streak.current >= 5,
  },
  {
    id: "focusMaster",
    title: "Focus Master",
    description: "Hit 5+ points for 7 days.",
    iconName: "Trophy",
    condition: (dailyLogs: Record<string, DailyLog>) =>
      Object.values(dailyLogs).filter((log) => log.score >= 5).length >= 7,
  },
  {
    id: "comeback",
    title: "Comeback",
    description: "Return strong after a missed day.",
    iconName: "RefreshCw",
    condition: (dailyLogs: Record<string, DailyLog>) => {
      const dates = Object.keys(dailyLogs).sort();
      let seenMissed = false;
      for (const date of dates) {
        const log = dailyLogs[date];
        if (log.score === 0) {
          seenMissed = true;
          continue;
        }
        if (seenMissed && log.score >= 3) {
          return true;
        }
      }
      return false;
    },
  },
];

export function buildAchievementMap(): Record<string, AchievementState> {
  return Object.fromEntries(
    achievementCatalog.map((achievement) => [
      achievement.id,
      {
        id: achievement.id,
        unlocked: false,
        title: achievement.title,
        description: achievement.description,
        iconName: achievement.iconName,
      },
    ])
  );
}

function isNextDay(previous: string, next: string) {
  const previousDate = new Date(`${previous}T00:00:00`);
  const nextDate = new Date(`${next}T00:00:00`);
  return nextDate.getTime() - previousDate.getTime() === 24 * 60 * 60 * 1000;
}

export function computeStreak(dailyLogs: Record<string, DailyLog>): StreakState {
  const sortedDates = Object.keys(dailyLogs).sort();
  let current = 0;
  let longest = 0;
  let tempStreak = 0;
  let lastActive = "";
  let previousDate = "";

  for (const date of sortedDates) {
    const log = dailyLogs[date];
    if (log.score >= 3) {
      if (previousDate && isNextDay(previousDate, date)) {
        tempStreak += 1;
      } else {
        tempStreak = 1;
      }
      lastActive = date;
      longest = Math.max(longest, tempStreak);
    } else {
      tempStreak = 0;
    }
    previousDate = date;
  }

  current = tempStreak;
  return { current, longest, lastActive };
}

export function evaluateAchievements(
  dailyLogs: Record<string, DailyLog>,
  streak: StreakState,
  previousAchievements: Record<string, AchievementState>
) {
  const updated = { ...previousAchievements };
  for (const achievement of achievementCatalog) {
    const unlocked = achievement.condition(dailyLogs, streak);
    updated[achievement.id] = {
      ...previousAchievements[achievement.id],
      id: achievement.id,
      unlocked,
      title: achievement.title,
      description: achievement.description,
      iconName: achievement.iconName,
      unlockedAt:
        unlocked && !previousAchievements[achievement.id]?.unlocked
          ? formatDate(new Date())
          : previousAchievements[achievement.id]?.unlockedAt,
    };
  }
  return updated;
}

export function getTotalPoints(dailyLogs: Record<string, DailyLog>) {
  return Object.values(dailyLogs).reduce((sum, log) => sum + log.score, 0);
}

export function getLastSevenDays(dailyLogs: Record<string, DailyLog>) {
  return Array.from({ length: 7 }).map((_, index) => {
    const day = new Date();
    day.setDate(day.getDate() - (6 - index));
    const date = formatDate(day);
    const log = dailyLogs[date] || createDefaultDay(date);
    return { date, score: log.score };
  });
}

export function buildHeatmapDays(dailyLogs: Record<string, DailyLog>): { date: string; score: number; status: "excellent" | "good" | "missed" }[] {
  return Array.from({ length: 30 }).map((_, index) => {
    const day = new Date();
    day.setDate(day.getDate() - (29 - index));
    const date = formatDate(day);
    const log = dailyLogs[date] || createDefaultDay(date);
    const status = log.score >= 5 ? "excellent" : log.score >= 3 ? "good" : "missed";
    return { date, score: log.score, status };
  });
}

export function computeSubjectConsistency(dailyLogs: Record<string, DailyLog>) {
  const categories = [
    { subject: "Quants", keys: ["quants1", "quants2"] as TaskKey[] },
    { subject: "Reasoning", keys: ["reasoning1", "reasoning2"] as TaskKey[] },
    { subject: "English", keys: ["english"] as TaskKey[] },
    { subject: "General Awareness", keys: ["ga"] as TaskKey[] },
  ];

  const logs = Object.values(dailyLogs);
  return categories.map(({ subject, keys }) => {
    const totalTasks = logs.length * keys.length;
    const completedTasks = logs.reduce(
      (count, log) =>
        count + keys.reduce((sum, key) => sum + (log.tasks[key] ? 1 : 0), 0),
      0
    );
    const percent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
    return { subject, percent, completedTasks, totalTasks };
  });
}

export function buildStudyState(): StudyState {
  return {
    dailyLogs: {},
    achievements: buildAchievementMap(),
    streak: { current: 0, longest: 0, lastActive: "" },
    totalPoints: 0,
    theme: "light",
  };
}
