import { ReactNode } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Lock, Sparkles, Trophy, Crown, RefreshCw } from "lucide-react";

const iconMap: Record<string, ReactNode> = {
  Sparkles: <Sparkles className="h-5 w-5" />,
  Trophy: <Trophy className="h-5 w-5" />,
  Crown: <Crown className="h-5 w-5" />,
  RefreshCw: <RefreshCw className="h-5 w-5" />,
};

interface AchievementBadgeProps {
  title: string;
  description: string;
  unlocked: boolean;
  iconName: string;
}

export default function AchievementBadge({ title, description, unlocked, iconName }: AchievementBadgeProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border p-5 shadow-sm transition-all hover:shadow-md ${
        unlocked
          ? "border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-950/50"
          : "border-border bg-card text-muted-foreground"
      }`}
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${
          unlocked
            ? "bg-green-500 text-white"
            : "bg-muted text-muted-foreground"
        }`}>
          {iconMap[iconName] || <ShieldCheck className="h-5 w-5" />}
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wide ${
          unlocked
            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
            : "bg-muted text-muted-foreground"
        }`}>
          {unlocked ? "Unlocked" : "Locked"}
        </span>
      </div>
      <div className="space-y-2">
        <h3 className={`text-lg font-semibold ${unlocked ? 'text-foreground' : 'text-muted-foreground'}`}>
          {title}
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </motion.div>
  );
}
