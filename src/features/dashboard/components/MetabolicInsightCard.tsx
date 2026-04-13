import { InsightResult } from '@/features/nutrition/insightEngine';
import { motion } from 'framer-motion';

export function MetabolicInsightCard({ insight, onActionClick }: { insight: InsightResult, onActionClick?: () => void }) {
  
  // Theme styling based on category
  let bgClass = "bg-card border-border";
  let titleColor = "text-primary";
  let icon = "💡";
  let btnClass = "bg-primary text-primary-foreground";

  switch (insight.category) {
    case 'URGENT':
      bgClass = "bg-rose-950/30 border-rose-900/50";
      titleColor = "text-rose-400";
      icon = "🚨";
      btnClass = "bg-rose-600 text-white hover:bg-rose-700";
      break;
    case 'SICK_CARE':
      bgClass = "bg-card border-rose-900/50";
      titleColor = "text-rose-500";
      icon = "🤒";
      btnClass = "bg-secondary text-foreground";
      break;
    case 'OPTIMIZATION':
      bgClass = "bg-indigo-950/30 border-indigo-900/50";
      titleColor = "text-indigo-400";
      icon = "⚙️";
      btnClass = "bg-indigo-600 text-white hover:bg-indigo-700";
      break;
    case 'MAINTENANCE':
      bgClass = "bg-emerald-950/20 border-emerald-900/50";
      titleColor = "text-emerald-400";
      icon = "🌿";
      btnClass = "bg-emerald-600 text-white hover:bg-emerald-700";
      break;
  }

  return (
    <motion.div 
      key={insight.category + insight.title}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-6 rounded-2xl border shadow-lg ${bgClass} transition-colors duration-500 mb-8 w-full`}
    >
      <div className="flex gap-3 mb-3 items-center">
        <span className="text-2xl drop-shadow-md">{icon}</span>
        <h3 className={`text-lg font-bold tracking-tight ${titleColor}`}>{insight.title}</h3>
      </div>
      
      <p className="text-foreground/80 text-sm leading-relaxed mb-5">
        {insight.message}
      </p>

      <button onClick={onActionClick} className={`w-full py-3 rounded-xl text-sm font-bold shadow-md transition-all active:scale-95 ${btnClass}`}>
        {insight.actionText} &rarr;
      </button>
    </motion.div>
  );
}
