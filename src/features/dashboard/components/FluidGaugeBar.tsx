"use client";
import { motion } from 'framer-motion';

export function FluidGaugeBar({ name, percentage }: { name: string, percentage: number }) {
  // 프리미엄 네온 컬러셋 결정 (Green, Amber, Red)
  let glowColor = 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.8)]'; // 안정(Neon Green)
  if (percentage <= 70 && percentage >= 30) glowColor = 'bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.8)]'; // 주의(Amber)
  if (percentage < 30) glowColor = 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.8)]'; // 경고(Neon Red)

  return (
    <div className="w-full mb-6">
      <div className="flex justify-between mb-2">
        <span className="text-sm font-semibold tracking-wide text-foreground/80">{name}</span>
        <span className="text-sm font-bold opacity-80">{percentage.toFixed(0)}%</span>
      </div>
      <div className="w-full bg-secondary h-4 rounded-full overflow-hidden shadow-inner">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1.2, ease: "circOut" }}
          className={`h-full rounded-full ${glowColor}`}
        />
      </div>
    </div>
  );
}
