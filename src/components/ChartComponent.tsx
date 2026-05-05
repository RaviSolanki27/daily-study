import { motion } from "framer-motion";
import { TrendingUp, BarChart3, Calendar, Target } from "lucide-react";
import type { DailyLog } from "../lib/study";

interface WeeklyScore {
  date: string;
  score: number;
}

interface HeatmapDay {
  date: string;
  score: number;
  status: "missed" | "good" | "excellent";
}

interface SubjectConsistency {
  subject: string;
  percent: number;
}

interface ChartComponentProps {
  weeklyScores: WeeklyScore[];
  heatmap: HeatmapDay[];
  subjectConsistency: SubjectConsistency[];
  totalPoints: number;
}

export default function ChartComponent({ weeklyScores, heatmap, subjectConsistency, totalPoints }: ChartComponentProps) {
  const maxScore = Math.max(...weeklyScores.map(s => s.score), 8);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-card p-6 shadow-sm"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="h-5 w-5 text-blue-500" />
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Performance Analytics</p>
          </div>
          <h3 className="text-3xl font-bold text-foreground">Weekly Momentum</h3>
          <p className="text-muted-foreground mt-1">Track your progress and identify patterns</p>
        </div>
        <div className="rounded-xl bg-muted/50 px-4 py-3">
          <p className="text-sm font-medium text-muted-foreground">Total Points</p>
          <p className="text-2xl font-bold text-foreground">{totalPoints}</p>
        </div>
      </div>

      <div className="grid gap-8 xl:grid-cols-[1.4fr_0.95fr]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="h-5 w-5 text-green-500" />
              <h4 className="text-lg font-semibold text-foreground">Last 7 Days Performance</h4>
            </div>
            <div className="space-y-4">
              {weeklyScores.map((point) => (
                <div key={point.date} className="flex items-center gap-4">
                  <div className="min-w-[4rem] text-sm font-medium text-muted-foreground">
                    {point.date.slice(5)}
                  </div>
                  <div className="flex-1">
                    <div className="h-4 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                        style={{ width: `${Math.min(100, (point.score / maxScore) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="min-w-[3rem] text-right">
                    <span className="text-lg font-bold text-foreground">{point.score}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-2 mb-6">
              <Target className="h-5 w-5 text-orange-500" />
              <h4 className="text-lg font-semibold text-foreground">Subject Consistency</h4>
            </div>
            <div className="space-y-4">
              {subjectConsistency.map((item) => (
                <div key={item.subject} className="rounded-xl bg-muted/30 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-medium text-foreground">{item.subject}</span>
                    <span className="text-lg font-bold text-foreground">{item.percent}%</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-green-500 to-blue-500 transition-all duration-500"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-2 mb-6">
              <Calendar className="h-5 w-5 text-purple-500" />
              <h4 className="text-lg font-semibold text-foreground">Focus Heatmap</h4>
            </div>
            <div className="grid grid-cols-10 gap-2">
              {heatmap.map((day) => {
                // Calculate intensity based on score (0-8 scale, similar to GitHub)
                const intensity = Math.min(day.score / 8, 1);
                const opacity = day.score === 0 ? 0.1 : Math.max(0.2, intensity * 0.9);

                return (
                  <motion.div
                    key={day.date}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: Math.random() * 0.5 }}
                    title={`${day.date}: ${day.score} points`}
                    className="h-8 w-8 rounded-lg border-2 border-border/60 bg-muted/20 transition-all hover:scale-110"
                    style={{
                      backgroundColor: day.score === 0
                        ? undefined // use the bg-muted/20 class
                        : `rgba(34, 197, 94, ${opacity})`, // green with varying opacity
                      boxShadow: day.score > 0 ? `0 0 8px rgba(34, 197, 94, ${opacity * 0.3})` : 'none'
                    }}
                  />
                );
              })}
            </div>
            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>Less</span>
              <div className="flex gap-1">
                {[0, 1, 2, 4, 8].map((score) => {
                  const intensity = Math.min(score / 8, 1);
                  const opacity = score === 0 ? 0.1 : Math.max(0.2, intensity * 0.9);
                  return (
                    <div
                      key={score}
                      className={`h-3 w-3 rounded-sm border-2 border-border/60 ${
                        score === 0 ? 'bg-muted/20' : ''
                      }`}
                      style={{
                        backgroundColor: score === 0
                          ? undefined
                          : `rgba(34, 197, 94, ${opacity})`
                      }}
                      title={`${score} points`}
                    />
                  );
                })}
              </div>
              <span>More</span>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-gradient-to-br from-blue-50/50 to-purple-50/50 dark:from-blue-950/50 dark:to-purple-950/50 p-6">
            <h4 className="text-lg font-semibold text-foreground mb-4">Insights</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <div className="h-2 w-2 rounded-full bg-green-500 mt-2"></div>
                <p className="text-muted-foreground">
                  Your best performing day scored <span className="font-semibold text-foreground">
                    {Math.max(...weeklyScores.map(s => s.score), 0)} points
                  </span>
                </p>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-2 w-2 rounded-full bg-blue-500 mt-2"></div>
                <p className="text-muted-foreground">
                  Most consistent subject: <span className="font-semibold text-foreground">
                    {subjectConsistency.reduce((prev, current) => prev.percent > current.percent ? prev : current).subject}
                  </span>
                </p>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-2 w-2 rounded-full bg-purple-500 mt-2"></div>
                <p className="text-muted-foreground">
                  Keep up the momentum! You're building great study habits.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
