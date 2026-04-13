"use client"

import { useState, useEffect, useRef } from 'react';
import { determinePollingInterval, BiosensorState } from '@/features/nutrition/mathEngine';
import { healthSensorService } from '@/lib/device/healthSensorService';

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
    // 실제 네이티브 앱이라면, 이 타이머 주석 시점에 네이티브로 데이터 요청 이벤트를 던지는 형태로 확장할 수 있습니다.
  };

  useEffect(() => {
    // 1. Native Bridge SDK 구독 연동 (Push 갱신)
    const unsubscribe = healthSensorService.subscribe((payload) => {
      // 네이티브에서 데이터가 넘어오면 즉시 UI 상태를 덮어씁니다.
      if (payload.biometrics) {
         setSensorData(prev => ({
           ...prev,
           heartRate: payload.biometrics!.heart_rate.current,
           edaSpikeDetected: payload.biometrics!.eda.spike_detected,
           wearStatus: payload.wear_status ?? prev.wearStatus
         }));
      }
    });

    // 2. MathEngine을 통한 최적 폴링 간격 결정
    const nextIntervalMin = determinePollingInterval(sensorData);
    setPollingIntervalMin(nextIntervalMin);

    // 3. 웹 환경(fallback)일 경우 폴링 타이머 가동
    const ms = nextIntervalMin * 60 * 1000;
    
    if (timerRef.current) clearInterval(timerRef.current);
    
    if (!healthSensorService.isNative()) {
       timerRef.current = setInterval(fetchMockSDK, ms);
    }

    return () => {
      unsubscribe();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [sensorData]);

  // 디버깅 및 시나리오 검증용 강제 주입 함수
  const injectMockData = (newData: Partial<BiosensorState>) => {
    setSensorData(prev => ({ ...prev, ...newData }));
  };

  return { sensorData, pollingIntervalMin, injectMockData };
}
