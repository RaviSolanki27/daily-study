import {
  createDefaultDay,
  DailyLog,
  formatDate,
  TaskKey,
  buildStudyState,
  calculateScore,
  getPerformanceLabel,
} from "./study";

const taskKeys: TaskKey[] = [
  "quants1",
  "quants2",
  "reasoning1",
  "reasoning2",
  "english",
  "ga",
  "mock",
  "revision",
];

const headers = [
  "Date",
  "Quants1",
  "Quants2",
  "Reasoning1",
  "Reasoning2",
  "English",
  "GA",
  "Mock",
  "Revision",
  "Score",
  "WeakArea",
  "Notes",
  "Streak",
  "Performance",
];

function parseBoolean(value: string | null | undefined) {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  return ["1", "true", "yes", "y", "x"].includes(normalized);
}

export function exportStudyToCSV(dailyLogs: Record<string, DailyLog>) {
  const rows = [headers.join(",")];
  const sortedDates = Object.keys(dailyLogs).sort();

  for (const date of sortedDates) {
    const log = dailyLogs[date];
    const row = [
      date,
      String(log.tasks.quants1),
      String(log.tasks.quants2),
      String(log.tasks.reasoning1),
      String(log.tasks.reasoning2),
      String(log.tasks.english),
      String(log.tasks.ga),
      String(log.tasks.mock),
      String(log.tasks.revision),
      String(log.score),
      `"${log.weakArea.replace(/"/g, '""')}"`,
      `"${log.notes.replace(/"/g, '""')}"`,
      String(log.streak),
      log.performance,
    ];
    rows.push(row.join(","));
  }

  const csvContent = rows.join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `study-quest-export-${formatDate(new Date())}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function parseStudyCSV(file: File): Promise<DailyLog[]> {
  const text = await file.text();
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];
  const dataLines = lines.slice(1);

  return dataLines.map((line) => {
    const cells = line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((cell) => cell.replace(/^"|"$/g, ""));
    const date = cells[0] || formatDate(new Date());
    const tasks: Record<TaskKey, boolean> = {
      quants1: parseBoolean(cells[1]),
      quants2: parseBoolean(cells[2]),
      reasoning1: parseBoolean(cells[3]),
      reasoning2: parseBoolean(cells[4]),
      english: parseBoolean(cells[5]),
      ga: parseBoolean(cells[6]),
      mock: parseBoolean(cells[7]),
      revision: parseBoolean(cells[8]),
    };
    const score = calculateScore(tasks);
    return {
      ...createDefaultDay(date),
      date,
      tasks,
      score,
      weakArea: cells[10] || "",
      notes: cells[11] || "",
      streak: Number(cells[12]) || 0,
      performance: getPerformanceLabel(score),
    };
  });
}

export function mergeStudyLogs(
  currentLogs: Record<string, DailyLog>,
  importedLogs: DailyLog[],
  overwrite: boolean
) {
  if (overwrite) {
    return Object.fromEntries(importedLogs.map((log) => [log.date, log]));
  }
  const next = { ...currentLogs };
  for (const log of importedLogs) {
    next[log.date] = { ...next[log.date], ...log, tasks: { ...next[log.date]?.tasks, ...log.tasks } };
  }
  return next;
}
