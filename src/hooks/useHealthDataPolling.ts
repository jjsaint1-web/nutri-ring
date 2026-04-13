"use client"

import { useState, useEffect, useRef } from 'react';
import { determinePollingInterval, BiosensorState } from '@/features/nutrition/mathEngine';

export function useHealthDataPolling() {
  const [sensorData, setSensorData] = useState<BiosensorState>({
    heartRate: 75,
    edaSpikeDetected: false,
    wearStatus: true,
  });
  
  const [pollingIntervalMin, setPollingIntervalMin] = useState<number>(15);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // 폴링 로직 (Simulate SDK fetch)
  const fetchMockSDK = () => {
    // console.log('[useHealthDataPolling] Polling wearable sensors...');
    // Real App: Samsung SDK 호출 부
  };

  useEffect(() => {
    // 1. MathEngine을 통한 최적 폴링 간격 결정
    const nextIntervalMin = determinePollingInterval(sensorData);
    setPollingIntervalMin(nextIntervalMin);

    // 2. 동적 타이머 갱신 (분 -> 밀리초 변환)
    const ms = nextIntervalMin * 60 * 1000;
    
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(fetchMockSDK, ms);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [sensorData]);

  // 디버깅 및 시나리오 검증용 강제 주입 함수
  const injectMockData = (newData: Partial<BiosensorState>) => {
    setSensorData(prev => ({ ...prev, ...newData }));
  };

  return { sensorData, pollingIntervalMin, injectMockData };
}
