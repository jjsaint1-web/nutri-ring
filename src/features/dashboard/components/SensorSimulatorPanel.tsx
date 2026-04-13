"use client";
import { BiosensorState } from '@/features/nutrition/mathEngine';
import { TimeContext } from '@/features/nutrition/insightEngine';

interface SensorSimulatorPanelProps {
  onClose: () => void;
  sensorData: BiosensorState;
  overrideSensorData: (data: Partial<BiosensorState>) => void;
  timeContext: TimeContext;
  setTimeContext: (t: TimeContext) => void;
}

export function SensorSimulatorPanel({ onClose, sensorData, overrideSensorData, timeContext, setTimeContext }: SensorSimulatorPanelProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-card border-t border-border shadow-[0_-20px_50px_rgba(0,0,0,0.5)] p-6 z-50 rounded-t-3xl backdrop-blur-xl bg-opacity-95" id="devtool-panel">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-black text-primary bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent">🛠️ DevTools Simulator</h3>
        <button onClick={onClose} id="btn-close-devtool" className="text-muted-foreground hover:text-foreground text-sm font-semibold bg-secondary px-3 py-1 rounded-full">닫기</button>
      </div>
      
      <div className="space-y-6">
        
        {/* Time Selector */}
        <div>
          <label className="block text-sm font-medium mb-3 opacity-80">가상 시간 (Time Context)</label>
          <div className="flex gap-2">
            {['MORNING', 'AFTERNOON', 'EVENING', 'NIGHT'].map(t => (
               <button 
                 key={t}
                 id={`time-${t.toLowerCase()}`}
                 onClick={() => setTimeContext(t as TimeContext)}
                 className={`flex-1 py-1.5 rounded-md text-xs font-bold transition-all ${timeContext === t ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}
               >
                 {t}
               </button>
            ))}
          </div>
        </div>

        {/* HR Slider */}
        <div>
          <label className="flex justify-between text-sm font-medium mb-3">
            <span>심박수 (HR)</span>
            <span className="text-amber-500 font-bold">{sensorData.heartRate} bpm</span>
          </label>
          <input 
            type="range" 
            min="60" max="150" 
            value={sensorData.heartRate}
            id="hr-slider"
            onChange={(e) => overrideSensorData({ heartRate: parseInt(e.target.value) })}
            className="w-full accent-amber-500 h-2 bg-secondary rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-2">
            <span>안정 60</span>
            <span>주의 100</span>
            <span>경고 150</span>
          </div>
        </div>

        <div className="flex gap-4">
          {/* EDA Trigger */}
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2 opacity-80">EDA 스파이크</label>
            <button 
              id="btn-eda-trigger"
              onClick={() => overrideSensorData({ edaSpikeDetected: !sensorData.edaSpikeDetected })}
              className={`w-full py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm active:scale-95 ${sensorData.edaSpikeDetected ? 'bg-rose-500 text-white shadow-rose-500/20' : 'bg-secondary text-foreground'}`}
            >
              {sensorData.edaSpikeDetected ? '🔥 활성화 해제' : '⚡ 강제 발생'}
            </button>
          </div>

          {/* Wear Status */}
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2 opacity-80">반지 장착 상태</label>
            <button 
              id="btn-wear-toggle"
              onClick={() => overrideSensorData({ wearStatus: !sensorData.wearStatus })}
              className={`w-full py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm active:scale-95 ${sensorData.wearStatus ? 'bg-emerald-500 text-white shadow-emerald-500/20' : 'bg-secondary text-foreground'}`}
            >
              {sensorData.wearStatus ? '💍 착용 중' : '❌ 미착용'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
