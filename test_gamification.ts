import { 
  runAntiGamingFilter, 
  verifySoftBadge, 
  verifyHardBadge, 
  calculateOptimalTiming,
  DailyIntakeLog,
  BioDataPoint,
  IntakeSession
} from './src/features/gamification/badgeVerification';

console.log("=== Phase 4: 게이미피케이션 & 조작 방지 로직 검증 ===");

// 1. Anti-Gaming Filter 로직 테스트
console.log("\n[1] Anti-Gaming 필터 테스트");
const baselineHRV = 2.0;

// 1-1. 스팸 기록 (KDRIs 3배수 초과)
const spamIntake: DailyIntakeLog = { date: '2026-04-13', totalAmountMg: 1500, maxKdriAllowed: 350 };
let fraudCheck = runAntiGamingFilter(spamIntake, [], baselineHRV);
console.log(`- 스팸 시도 감지: ${fraudCheck?.status} / 메시지: ${fraudCheck?.message}`);

// 1-2. 타임어택 기적 반응 조작 (<30분, >30% 호전)
const normalIntake: DailyIntakeLog = { date: '2026-04-13', totalAmountMg: 300, maxKdriAllowed: 350 };
const impossibleBioData: BioDataPoint[] = [{ date: '2026-04-13', minutesSinceIntake: 14, lfHfRatio: 1.2 }]; // 2.0 -> 1.2 = 40% 하락 (불가능)
fraudCheck = runAntiGamingFilter(normalIntake, impossibleBioData, baselineHRV);
console.log(`- 장비 조작(기적 호전) 감지: ${fraudCheck?.status} / 메시지: ${fraudCheck?.message}`);

// 1-3. 정상적인 유입
const normalBioData: BioDataPoint[] = [{ date: '2026-04-13', minutesSinceIntake: 45, lfHfRatio: 1.8 }];
fraudCheck = runAntiGamingFilter(normalIntake, normalBioData, baselineHRV);
console.log(`- 정상 기록 입력 시: ${fraudCheck === null ? "Pass (필터 통과 및 뱃지 심사대기)" : "Fail"}`);

// 2. Soft & Hard Badge 검증 통과 례
console.log("\n[2] 뱃지 심사 테스트");
console.log(`- Soft Badge (접속 2일차): ${verifySoftBadge(2).message}`);
console.log(`- Soft Badge (접속 3일차): ${verifySoftBadge(3).message}`);

const unstableData: BioDataPoint[] = [
  { date: 'Day5', minutesSinceIntake: 1440, lfHfRatio: 1.6 }, // 20% 개선 (통과)
  { date: 'Day6', minutesSinceIntake: 1440, lfHfRatio: 1.8 }, // 10% 개선 (실패) - 불안정
  { date: 'Day7', minutesSinceIntake: 1440, lfHfRatio: 1.5 }, // 통과
];
console.log(`- Hard Badge (불안정 데이터): ${verifyHardBadge(baselineHRV, unstableData).message}`);

const stableData: BioDataPoint[] = [
  { date: 'Day5', minutesSinceIntake: 1440, lfHfRatio: 1.6 }, // 20% 개선
  { date: 'Day6', minutesSinceIntake: 1440, lfHfRatio: 1.5 }, // 25% 개선
  { date: 'Day7', minutesSinceIntake: 1440, lfHfRatio: 1.4 }, // 30% 개선
];
console.log(`- Hard Badge (연속 3일 안정 데이터): ${verifyHardBadge(baselineHRV, stableData).message}`);

// 3. Insight Engine 분석
console.log("\n[3] Insight Engine 최적 복용 시간 도출 (calculateOptimalTiming)");
const intakeHistory: IntakeSession[] = [
  { timeSlot: 'MORNING', improvementPct: 5 },
  { timeSlot: 'AFTERNOON', improvementPct: 8 },
  { timeSlot: 'BEFORE_SLEEP', improvementPct: 18 },
  { timeSlot: 'BEFORE_SLEEP', improvementPct: 22 },
];
console.log(`- 엔진 제안 메시지: ${calculateOptimalTiming(intakeHistory)}`);

console.log("\n=== 검증 프로세스 정상 종료 ===");
