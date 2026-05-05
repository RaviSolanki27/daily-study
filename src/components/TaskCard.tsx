import { motion } from "framer-motion";
import { CheckCircle, Circle } from "lucide-react";
import type { TaskKey, TaskState } from "../lib/study";

interface TaskItem {
  key: TaskKey;
  label: string;
  points: number;
}

interface TaskCardProps {
  title: string;
  accent: string;
  tasks: TaskState;
  items: TaskItem[];
  onToggle: (taskKey: TaskKey) => void;
}

export default function TaskCard({ title, accent, tasks, items, onToggle }: TaskCardProps) {
  const completedCount = items.filter(item => tasks[item.key]).length;
  const totalCount = items.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className={`mb-6 flex items-center justify-between rounded-xl bg-gradient-to-r ${accent} p-4 text-white shadow-lg`}>
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-sm opacity-90">{completedCount} of {totalCount} completed</p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
          <span className="text-sm font-bold">{completedCount}/{totalCount}</span>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
          <span>Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${accent} transition-all duration-500`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => onToggle(item.key)}
            className="flex w-full items-center justify-between gap-4 rounded-xl border border-border bg-background p-4 text-left transition-all hover:border-accent hover:bg-accent/50 hover:shadow-sm"
          >
            <div className="flex items-center gap-3">
              {tasks[item.key] ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <Circle className="h-5 w-5 text-muted-foreground" />
              )}
              <div>
                <p className={`font-medium ${tasks[item.key] ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {item.label}
                </p>
                <p className="text-sm text-muted-foreground">+{item.points} points</p>
              </div>
            </div>
            {tasks[item.key] && (
              <div className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800 dark:bg-green-900 dark:text-green-200">
                Done
              </div>
            )}
          </button>
        ))}
      </div>
    </motion.section>
  );
}
