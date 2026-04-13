"use client";
import { motion } from 'framer-motion';

export interface SocialPersona {
  id: string;
  jobTitle: string;
  ageImprovement: number;
  stressLevel: number;
  coreStack: string[];
}

const PERSONA_DATA: SocialPersona[] = [
  {
    id: 'p1',
    jobTitle: '판교 10년 차 B2B 서버 개발자',
    ageImprovement: 4.2,
    stressLevel: 98,
    coreStack: ['마그네슘', 'L-테아닌', '가바(GABA)']
  },
  {
    id: 'p2',
    jobTitle: '여의도 5년 차 증권사 애널리스트',
    ageImprovement: 6.1,
    stressLevel: 120,
    coreStack: ['비타민 C', '비타민 B군', '글루타치온']
  },
  {
    id: 'p3',
    jobTitle: '강남 시리즈 B 스타트업 대표',
    ageImprovement: 2.5,
    stressLevel: 85,
    coreStack: ['L-아르기닌', '카페인', '마카']
  }
];

export function SocialLounge({ onCopyStack }: { onCopyStack: (persona: SocialPersona) => void }) {
  return (
    <div className="flex flex-col gap-6 py-2">
      {PERSONA_DATA.map((p, i) => (
        <motion.div 
          key={p.id}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1, duration: 0.5, ease: "easeOut" }}
          className="bg-card p-6 rounded-2xl border border-secondary shadow-lg relative overflow-hidden group"
        >
          {/* Stress level indicating line */}
          <div className="absolute top-0 left-0 h-1.5 bg-gradient-to-r from-indigo-500 via-rose-500 to-amber-500 opacity-90" style={{ width: `${p.stressLevel}%` }} />
          
          <div className="flex justify-between items-start mb-5 mt-1">
             <div>
                <h3 className="font-black text-lg mb-1 tracking-tight text-foreground/90">{p.jobTitle}</h3>
                <p className="text-xs font-mono text-muted-foreground flex items-center gap-2">
                   <span className="text-rose-400 font-bold bg-rose-500/10 px-1.5 py-0.5 rounded">스트레스 {p.stressLevel}%</span> 
                   <span className="text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded">대사 나이 -{p.ageImprovement}년</span>
                </p>
             </div>
             <div className="text-3xl opacity-20 filter grayscale">👤</div>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
             {p.coreStack.map(tag => (
                <span key={tag} className="bg-secondary/80 text-foreground px-2 py-1.5 rounded-lg text-xs font-semibold border border-white/5 shadow-sm">
                  #{tag}
                </span>
             ))}
          </div>

          <button 
             id={`btn-copy-${p.id}`}
             onClick={() => onCopyStack(p)}
             className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 font-black text-white shadow-[0_5px_20px_rgba(99,102,241,0.3)] active:scale-95 transition-all outline-none"
          >
             ✨ 이 조합 그대로 내 루틴으로 훔쳐오기
          </button>
        </motion.div>
      ))}
    </div>
  );
}
