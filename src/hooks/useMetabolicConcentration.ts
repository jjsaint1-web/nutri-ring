"use client"

import { useState, useEffect } from 'react';
import { calculateDepletionStep, calculateAbsorptionRate, BiosensorState } from '@/features/nutrition/mathEngine';

export interface NutrientState {
  id: string;
  name: string;
  currentMg: number;
  k_base: number; // 1분당 감소 기본 비율
}

export function useMetabolicConcentration(
  sensorData: BiosensorState, 
  initialNutrients: NutrientState[]
) {
  const [concentrations, setConcentrations] = useState<NutrientState[]>(initialNutrients);

  // 1분(실제) 단위의 이산화 타임스텝
  useEffect(() => {
    // 시연/디버깅을 위해 1분 -> 1초 수준으로 타임스텝을 압축 구동할 수도 있지만, 우선 실시간 스케일 유지.
    const stepInterval = setInterval(() => {
      setConcentrations(prev => prev.map(nut => {
        // Delta time is 1 minute
        const newMg = calculateDepletionStep(nut.currentMg, nut.k_base, sensorData, 1);
        return { ...nut, currentMg: newMg };
      }));
    }, 60000); // 1 minute

    return () => clearInterval(stepInterval);
  }, [sensorData]);

  // Intake Action: 상호작용 및 Context를 계산해 흡수율을 먹인 후 State에 가산
  const ingest = (
    targetNutrientId: string, 
    rawAmountMg: number, 
    mealContext: 'FASTING' | 'MEAL', 
    interaction: 'SYNERGY' | 'CONFLICT' | 'NONE'
  ) => {
    const a_i = calculateAbsorptionRate(mealContext, interaction);
    const effectiveAmount = rawAmountMg * a_i;

    setConcentrations(prev => prev.map(nut => {
      if (nut.id === targetNutrientId) {
        return { ...nut, currentMg: nut.currentMg + effectiveAmount };
      }
      return nut;
    }));

    return effectiveAmount;
  };

  return { concentrations, ingest };
}
