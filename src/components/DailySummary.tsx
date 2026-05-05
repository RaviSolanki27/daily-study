import { motion } from "framer-motion";
import { TrendingUp, Award, Target } from "lucide-react";
import type { DailyLog, PerformanceLabel } from "../lib/study";

interface DailySummaryProps {
  log: DailyLog;
  level: number;
  progressToNext: number;
}

const performanceStyles: Record<PerformanceLabel, string> = {
  Missed: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  Good: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  Excellent: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

export default function DailySummary({ log, level, progressToNext }: DailySummaryProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-card p-6 shadow-sm"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Daily Summary</p>
          <h3 className="text-2xl font-bold text-foreground">{log.date}</h3>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${performanceStyles[log.performance]}`}>
          {log.performance}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 mb-6">
        <div className="rounded-xl bg-muted/50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="h-4 w-4 text-blue-500" />
            <p className="text-sm font-medium text-muted-foreground">Score</p>
          </div>
          <p className="text-3xl font-bold text-foreground">{log.score}</p>
          <p className="text-sm text-muted-foreground mt-1">
            {Object.values(log.tasks).filter(Boolean).length} tasks completed
          </p>
        </div>
        <div className="rounded-xl bg-muted/50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Award className="h-4 w-4 text-purple-500" />
            <p className="text-sm font-medium text-muted-foreground">Level</p>
          </div>
          <p className="text-3xl font-bold text-foreground">{level}</p>
          <p className="text-sm text-muted-foreground mt-1">
            {progressToNext} points to next level
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-muted/30 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-green-500" />
            <span className="text-sm font-medium text-muted-foreground">Level Progress</span>
          </div>
          <span className="text-sm font-medium text-foreground">{progressToNext}/20</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
            style={{ width: `${Math.min(100, (progressToNext / 20) * 100)}%` }}
          />
        </div>
      </div>
    </motion.section>
  );
}
