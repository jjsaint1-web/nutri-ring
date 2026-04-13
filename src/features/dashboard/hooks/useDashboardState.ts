"use client"
import { useState, useEffect } from 'react';

import { useHealthDataPolling } from '@/hooks/useHealthDataPolling';
import { generateInsight, InsightResult, TimeContext } from '@/features/nutrition/insightEngine';

export type AppUiState = 'NORMAL' | 'SICK_WARNING' | 'NUTRIENT_ALERT';

export function useDashboardState() {
  const [chronologicalAge] = useState(35);
  const [metabolicAge, setMetabolicAge] = useState(32.4);
  
  // 연동: Phase 3 실제 훅에서 센서 상태 구독
  const { sensorData, injectMockData: overrideSensorData } = useHealthDataPolling();
  
  const [skinTemp, setSkinTemp] = useState(36.5);
  
  const [nutrients, setNutrients] = useState([
    { id: '1', name: '마그네슘', percentage: 85 },
    { id: '2', name: '비타민 C', percentage: 65 },
    { id: '3', name: 'L-테아닌', percentage: 90 },
  ]);

  const [uiState, setUiState] = useState<AppUiState>('NORMAL');
  const [insight, setInsight] = useState<InsightResult | null>(null);

  // Time Mock
  const [timeContext, setTimeContext] = useState<TimeContext>('MORNING');
  
  // DevTools Simulator State
  const [showSimulator, setShowSimulator] = useState(false);
  const [tapCount, setTapCount] = useState(0);

  // Commerce Modal State
  const [showCommerce, setShowCommerce] = useState(false);
  const [commerceContext, setCommerceContext] = useState('필수 영양소');

  const handleInsightAction = (currentInsight: InsightResult) => {
    let target = '마그네슘';
    if (currentInsight.message.includes('비타민 C')) target = '비타민 C';
    if (currentInsight.message.includes('테아닌')) target = 'L-테아닌';
    if (currentInsight.message.includes('비타민 B군')) target = '비타민 B군';
    
    setCommerceContext(target);
    setShowCommerce(true);
  };

  useEffect(() => {
    if (tapCount >= 5) {
      setShowSimulator(true);
      setTapCount(0);
    }
  }, [tapCount]);

  const handleSecretTap = () => setTapCount(prev => prev + 1);

  // Condition Filtering Evaluation Rule
  useEffect(() => {
    // 1순위: 극심한 온도 변화 혹은 빈맥(HR 120 이상) 혹은 EDA 스파이크 시
    if (skinTemp >= 38.0 || sensorData.heartRate >= 120 || sensorData.edaSpikeDetected) {
      setUiState('SICK_WARNING');
    } else {
      // 2순위: 성분 농도 부족 알림
      const isAnyLow = nutrients.some(n => n.percentage < 30);
      if (isAnyLow) {
        setUiState('NUTRIENT_ALERT');
      } else {
        setUiState('NORMAL');
      }
    }
    
    // 3. Insight Generator
    const updatedInsight = generateInsight(
       { heartRate: sensorData.heartRate, skinTemp: skinTemp },
       nutrients,
       timeContext
    );
    setInsight(updatedInsight);

  }, [skinTemp, sensorData, nutrients, timeContext]);

  // Mock Injection functions for debug (브라우저 테스트 버튼용)
  const triggerSickMode = () => { setSkinTemp(38.5); overrideSensorData({ heartRate: 125, edaSpikeDetected: true }); };
  const triggerNutrientAlert = () => setNutrients(prev => prev.map((n, i) => i === 0 ? { ...n, percentage: 25 } : n));
  const resolveModals = () => { 
    setSkinTemp(36.5); 
    overrideSensorData({ heartRate: 75, edaSpikeDetected: false }); 
    setNutrients(prev => prev.map(n => ({...n, percentage: 80})));
  };

  return {
    chronologicalAge,
    metabolicAge,
    nutrients,
    uiState,
    insight,
    timeContext,
    setTimeContext,
    sensorData,
    overrideSensorData,
    triggerSickMode,
    triggerNutrientAlert,
    resolveModals,
    showSimulator,
    setShowSimulator,
    handleSecretTap,
    showCommerce,
    setShowCommerce,
    commerceContext,
    handleInsightAction
  };
}
