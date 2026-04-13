/**
 * Phase 4: 이원화 게이미피케이션 및 Anti-Gaming 필터 로직
 */

export interface DailyIntakeLog {
  date: string;
  totalAmountMg: number;
  maxKdriAllowed: number;
}

export interface BioDataPoint {
  date: string;
  minutesSinceIntake: number;
  lfHfRatio: number; // 낮을수록 스트레스 감소(부교감신경 우위) 및 호전 상태
}

export type BadgeStatus = 'approved' | 'rejected' | 'pending_verification';

export interface VerificationResult {
  badgeType: 'SOFT' | 'HARD' | 'ANTI_GAMING';
  status: BadgeStatus;
  message: string;
}

// 1) 조작 방지 룰 (Anti-Gaming Filter)
export function runAntiGamingFilter(
  intakeLogsToday: DailyIntakeLog, 
  recentBioData: BioDataPoint[],
  baselineLfHf: number
): VerificationResult | null {
  
  // Rule A: Spam Intake (강제 기록 채우기 방어: 권장 상한선의 3배 초과)
  if (intakeLogsToday.totalAmountMg > intakeLogsToday.maxKdriAllowed * 3) {
    return {
      badgeType: 'ANTI_GAMING',
      status: 'rejected',
      message: '일일 권장 상한선을 크게 초과하였습니다. 건강을 위해 섭취량을 조절해주세요.'
    };
  }

  // Rule B: Time Fraud (생물학적 시간 한계 위배: 30분 이내에 30% 넘게 급호전)
  // baseline * 0.7 이하면 30% 호전을 의미.
  const impossibleJump = recentBioData.find(data => {
    return data.minutesSinceIntake < 30 && data.lfHfRatio <= (baselineLfHf * 0.7);
  });

  if (impossibleJump) {
    return {
      badgeType: 'ANTI_GAMING',
      status: 'pending_verification',
      message: '신체 신호의 변동성이 너무 커서 재검증이 필요합니다.'
    };
  }

  // 필터 통과
  return null;
}

// 2) 일반 습관 형성 뱃지 (Soft Badge)
export function verifySoftBadge(consecutiveDays: number): VerificationResult {
  if (consecutiveDays >= 3) {
    return { badgeType: 'SOFT', status: 'approved', message: '습관 형성 완료! 3일 연속 섭취 뱃지를 획득하셨습니다.' };
  }
  return { badgeType: 'SOFT', status: 'rejected', message: '아직 3일 연속 기준을 달성하지 못했습니다.' };
}

// 3) 생체 데이터 오라클 권위 뱃지 (Hard Badge)
export function verifyHardBadge(
  baselineLfHf: number, 
  verificationWindowData: BioDataPoint[] // Day 5, 6, 7 의 야간 평균 데이터
): VerificationResult {
  
  if (verificationWindowData.length < 3) {
    return { badgeType: 'HARD', status: 'rejected', message: '통계적 검증을 위한 3일치 데이터가 부족합니다.' };
  }

  // 15% 개선 기준 (baseline 대비 85% 이하 수치)
  const threshold = baselineLfHf * 0.85;

  // Stability Check: 3일간 모두 15% 개선 기준치 이하로 안정적으로 유지되었는지 검증
  const isStable = verificationWindowData.every(data => data.lfHfRatio <= threshold);

  if (isStable) {
    return { badgeType: 'HARD', status: 'approved', message: '섭취 후 통계적으로 유의미한 생리적 호전이 3일간 유지되었습니다! 최상급 권위 뱃지를 발급합니다.' };
  } else {
    return { badgeType: 'HARD', status: 'rejected', message: '데이터가 15% 호전 기준선 안에 지속적으로 유지되지 않았습니다.' };
  }
}

// 4) Insight Engine: 복용 최적화 알고리즘
export interface IntakeSession {
  timeSlot: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'BEFORE_SLEEP';
  improvementPct: number; // 호전 퍼센트 (높을수록 좋음)
}

export function calculateOptimalTiming(history: IntakeSession[]): string {
  const slotData: Record<string, { sum: number, count: number }> = {
    MORNING: { sum: 0, count: 0 },
    AFTERNOON: { sum: 0, count: 0 },
    EVENING: { sum: 0, count: 0 },
    BEFORE_SLEEP: { sum: 0, count: 0 }
  };

  history.forEach(log => {
    slotData[log.timeSlot].sum += log.improvementPct;
    slotData[log.timeSlot].count += 1;
  });

  let bestSlot = 'MORNING';
  let highestAverage = -999;

  for (const [slot, data] of Object.entries(slotData)) {
    if (data.count > 0) {
      const avg = data.sum / data.count;
      if (avg > highestAverage) {
        highestAverage = avg;
        bestSlot = slot;
      }
    }
  }

  const humanReadableSlot: Record<string, string> = {
    MORNING: '아침 식후',
    AFTERNOON: '오후 일과 중',
    EVENING: '저녁 시간에',
    BEFORE_SLEEP: '수면 1~2시간 전'
  };

  return `최근 데이터를 분석한 결과, 사용자님은 [${humanReadableSlot[bestSlot]}] 섭취했을 때 스트레스 회복(LF/HF 개선)율이 무려 ${highestAverage.toFixed(1)}%로 가장 효율이 좋았습니다. 해당 시간에 최적화 알림을 설정할까요?`;
}
