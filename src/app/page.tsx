"use client";

import { useDashboardState } from '@/features/dashboard/hooks/useDashboardState';
import { MetabolicAgeHeader } from '@/features/dashboard/components/MetabolicAgeHeader';
import { FluidGaugeBar } from '@/features/dashboard/components/FluidGaugeBar';
import { SensorSimulatorPanel } from '@/features/dashboard/components/SensorSimulatorPanel';
import { MetabolicInsightCard } from '@/features/dashboard/components/MetabolicInsightCard';
import { CommerceBottomSheet } from '@/features/commerce/components/CommerceBottomSheet';
import { OcrScanner } from '@/features/dashboard/components/OcrScanner';
import { SocialLounge } from '@/features/dashboard/components/SocialLounge';
import { motion, AnimatePresence } from 'framer-motion';

export default function DashboardPage() {
  const state = useDashboardState();

  return (
    <main className="container max-w-lg mx-auto py-10 px-4 h-full relative min-h-screen pb-32">
      
      {/* 탭 네비게이션 */}
      <div className="flex bg-card p-1 rounded-2xl border shadow-inner mb-8">
         <button 
           id="tab-dashboard"
           onClick={() => state.setActiveTab('DASHBOARD')}
           className={`flex-1 py-3 text-sm font-black rounded-xl transition-all ${state.activeTab === 'DASHBOARD' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground'}`}
         >
            내 대시보드
         </button>
         <button 
           id="tab-lounge"
           onClick={() => state.setActiveTab('LOUNGE')}
           className={`flex-1 py-3 text-sm font-black rounded-xl transition-all ${state.activeTab === 'LOUNGE' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground'}`}
         >
            라운지 피드 🕵️
         </button>
      </div>

      <AnimatePresence mode="wait">
        {state.activeTab === 'DASHBOARD' ? (
          <motion.div 
            key="dashboard-view"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="flex flex-col"
          >
            <MetabolicAgeHeader 
              chrono={state.chronologicalAge} 
              metabolic={state.metabolicAge} 
              onSecretTap={state.handleSecretTap} 
            />
            
            <div className="bg-card p-6 rounded-2xl border shadow-sm mb-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold tracking-tight">영양 대사 충족도</h2>
                <button id="btn-open-scanner" onClick={() => state.setShowScanner(true)} className="text-xs bg-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-full font-bold shadow-sm hover:bg-emerald-500/30 transition-colors">
                  📷 영문 라벨 AI 스캔
                </button>
              </div>
              
              {state.nutrients.map(nut => (
                <FluidGaugeBar key={nut.id} name={nut.name} percentage={nut.percentage} />
              ))}
            </div>

            {/* 실시간 인사이트 엔진 카드 */}
            <AnimatePresence mode="wait">
              {state.insight && state.uiState !== 'SICK_WARNING' && (
                <MetabolicInsightCard 
                  insight={state.insight} 
                  onActionClick={() => state.handleInsightAction(state.insight!)} 
                />
              )}
            </AnimatePresence>

            {/* 테스트 모의 주입 (Verification Buttons) */}
            <div className="flex flex-wrap gap-2 justify-center mb-10 opacity-80">
              <button id="btn-alert" onClick={state.triggerNutrientAlert} className="text-xs font-semibold bg-secondary hover:bg-secondary/80 px-3 py-2 rounded-lg transition">Test: 농도 30% 이하 폭락</button>
              <button id="btn-sick" onClick={state.triggerSickMode} className="text-xs font-semibold bg-rose-950/40 text-rose-400 hover:bg-rose-900/50 px-3 py-2 rounded-lg transition">Test: 고열/스트레스 발생</button>
              <button onClick={state.resolveModals} className="text-xs font-semibold bg-emerald-950/40 text-emerald-400 hover:bg-emerald-900/50 px-3 py-2 rounded-lg transition">Test: 상태 정상화</button>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="lounge-view"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
          >
            <div className="mb-6 px-2">
               <h2 className="text-2xl font-black mb-2">Social Stack Lounge</h2>
               <p className="text-muted-foreground text-sm">극강의 생산성, 다른 치열한 프로들의 영양 루틴 조합을 원터치로 훔쳐오세요.</p>
            </div>
            <SocialLounge onCopyStack={state.importSocialStack} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1우선순위: Condition Filter Modal (감기/몸살 엣지케이스 차단 우선) */}
      <AnimatePresence>
        {state.uiState === 'SICK_WARNING' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-md p-4" id="modal-sick">
            <motion.div 
              initial={{ scale: 0.85, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 30 }}
              className="bg-card p-8 rounded-3xl border border-destructive/20 shadow-2xl max-w-[340px] w-full text-center"
            >
              <div className="text-6xl mb-5">🤒</div>
              <h3 className="text-2xl font-black mb-3 text-rose-500 tracking-tighter">안전 경고</h3>
              <p className="text-muted-foreground mb-8 text-sm leading-relaxed">
                오늘 체온 및 맥박 변동폭이 평소와 많이 다릅니다. 혹시 감기 몸살 기운이나 극심한 근육통이 있으신가요? 영양제 섭취 관련 알림을 임시로 차단합니다.
              </p>
              <button 
                id="btn-close-sick"
                onClick={state.resolveModals} 
                className="w-full bg-secondary hover:bg-secondary/80 text-foreground py-3.5 rounded-xl text-sm font-bold transition-colors"
              >
                네, 충분히 쉴게요
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2우선순위: Actionable Notification Toast (영양 결핍 알림 - SICK 상태일 때 자동 숨겨짐) */}
      <AnimatePresence>
        {state.uiState === 'NUTRIENT_ALERT' && (
          <motion.div 
            initial={{ y: 150, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 150, opacity: 0 }}
            transition={{ type: "spring", bounce: 0.4, duration: 0.6 }}
            className="fixed bottom-6 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:max-w-[400px] bg-card p-5 rounded-3xl border shadow-[0_20px_40px_rgba(0,0,0,0.4)] z-40"
            id="toast-nutrient"
          >
            <div className="flex gap-4 items-start">
              <div className="text-3xl mt-1 drop-shadow-md">💊</div>
              <div className="flex-1">
                <h4 className="font-bold text-amber-500 mb-1 text-lg">영양소 고갈 경고</h4>
                <p className="text-sm text-foreground/70 mb-5 leading-snug">
                  스트레스 지수 급증으로 타겟 영양소의 잔류량이 30% 미만으로 떨어졌습니다. 보충이 필요합니다.
                </p>
                <div className="flex gap-2">
                  <button onClick={state.resolveModals} className="flex-1 bg-primary text-primary-foreground py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-primary/20 transition-transform active:scale-95">
                    지금 먹음
                  </button>
                  <button onClick={state.resolveModals} className="flex-1 bg-secondary text-foreground py-2.5 rounded-xl text-sm font-semibold transition-transform active:scale-95">
                    건너뜀
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DevTools Simulator (Easter Egg) */}
      <AnimatePresence>
        {state.showSimulator && (
           <SensorSimulatorPanel 
             onClose={() => state.setShowSimulator(false)} 
             sensorData={state.sensorData} 
             overrideSensorData={state.overrideSensorData} 
             timeContext={state.timeContext}
             setTimeContext={state.setTimeContext}
           />
        )}
      </AnimatePresence>

      {/* Commerce Bottom Sheet (Phase 7 수익화 데모) */}
      <AnimatePresence>
        {state.showCommerce && (
           <CommerceBottomSheet 
             onClose={() => state.setShowCommerce(false)} 
             nutrientContext={state.commerceContext}
           />
        )}
      </AnimatePresence>

      {/* AI OCR Scanner 모달 */}
      <AnimatePresence>
        {state.showScanner && (
           <OcrScanner 
             onClose={() => state.setShowScanner(false)} 
             onApply={state.applyScannedData}
           />
        )}
      </AnimatePresence>
    </main>
  );
}
