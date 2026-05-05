import { motion } from "framer-motion";
import { Flame, Calendar, TrendingUp } from "lucide-react";

interface StreakDisplayProps {
  current: number;
  longest: number;
  lastActive: string;
}

export default function StreakDisplay({ current, longest, lastActive }: StreakDisplayProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-card p-6 shadow-sm"
    >
      <div className="flex items-center gap-4 mb-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-red-500 shadow-lg">
          <Flame className="h-7 w-7 text-white" />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Study Streak</p>
          <h3 className="text-3xl font-bold text-foreground">{current} days</h3>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-muted/50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-green-500" />
            <p className="text-sm font-medium text-muted-foreground">Current</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{current}</p>
        </div>
        <div className="rounded-xl bg-muted/50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="h-4 w-4 text-blue-500" />
            <p className="text-sm font-medium text-muted-foreground">Longest</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{longest}</p>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Flame className="h-4 w-4 text-orange-500" />
        <span>Last active: {lastActive || "No tracked day yet"}</span>
      </div>
    </motion.section>
  );
}
