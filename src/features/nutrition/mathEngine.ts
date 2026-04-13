/**
 * Nutri-Ring Core Math Engine
 * 마스터 플랜 4.1 의 실시간 영양소 농도 미분방정식 이산화(Discrete) 및 가변 폴링 주기 임계치 엔진
 */

export interface BiosensorState {
  heartRate: number;
  edaSpikeDetected: boolean;
  wearStatus: boolean; // 반지 착용 여부
}

/**
 * 1) 가변 폴링 주기(Adaptive Sampling Rate) 결정
 * 활동량에 따라 5분 ~ 30분 사이의 폴링 인터벌(분) 반환
 */
export function determinePollingInterval(data: BiosensorState): number {
  if (!data.wearStatus) return 30; // 링 미착용: 안정(Basal) 모드 간주 -> 30분
  
  // (HR >= 100) OR (EDA 스파이크 감지) => High (스트레스/야근) => 5분 폴링
  if (data.heartRate >= 100 || data.edaSpikeDetected) {
    return 5;
  }
  
  // HR 85 미만 => Low (수면/루틴) => 30분 폴링
  if (data.heartRate < 85) {
    return 30;
  }
  
  // Medium (보통) => 15분
  return 15;
}

/**
 * 2) 흡수율 (A_i) 동적 보정
 * 식사 상황(Meal Context)과 영양상호작용(Synergy/Conflict)을 합성하여 실제 흡수 가중치 산출
 */
export function calculateAbsorptionRate(mealContext: 'FASTING' | 'MEAL', interaction: 'SYNERGY' | 'CONFLICT' | 'NONE'): number {
  let a_i = 1.0;
  
  // 공복 투여 시 가중치 하향 (예시: 지용성의 경우)
  if (mealContext === 'FASTING') {
    a_i = 0.5;
  }
  
  if (interaction === 'SYNERGY') {
    a_i *= 1.2; // 시너지 부스팅
  } else if (interaction === 'CONFLICT') {
    a_i *= 0.6; // 흡수 경합 패널티
  }
  
  return a_i;
}

/**
 * 3) 타임스텝 수치 적분 감소 단계 (Depletion Step)
 * C_new = C_old - (S_burn * C_old) * dt
 */
export function calculateDepletionStep(
  currentMg: number, 
  k_base: number, 
  data: BiosensorState, 
  deltaTimeMinutes: number = 1
): number {
  let s_burn = k_base;
  
  // 반지 착용 시에만 S_burn 가중치 적용, 미착용 시엔 k_base 고정
  if (data.wearStatus) {
    if (data.heartRate >= 100 || data.edaSpikeDetected) {
      s_burn = k_base * 4.0; // 강한 대사 항진 / 스트레스 상황
    } else if (data.heartRate >= 85) {
      s_burn = k_base * 1.5; // 보통 활동 상태
    }
  }

  const consumed = s_burn * currentMg * deltaTimeMinutes;
  return Math.max(0, currentMg - consumed);
}
