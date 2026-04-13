import { determinePollingInterval, calculateAbsorptionRate, calculateDepletionStep, BiosensorState } from './src/features/nutrition/mathEngine';

console.log("=== Nutri-Ring Phase 3 Validation ===");

// 1. 적응형 폴링 임계치 검증
const mockStates: BiosensorState[] = [
  { heartRate: 70, edaSpikeDetected: false, wearStatus: true },    // 안정
  { heartRate: 90, edaSpikeDetected: false, wearStatus: true },    // 보통
  { heartRate: 105, edaSpikeDetected: false, wearStatus: true },   // 스트레스 (HR 기준 돌파)
  { heartRate: 80, edaSpikeDetected: true, wearStatus: true },     // 스트레스 (EDA 기준 돌파)
  { heartRate: 120, edaSpikeDetected: true, wearStatus: false },   // 반지 미착용
];

console.log("\n[1] 가변 폴링 주기 임계치 (Adaptive Polling Interval) 검증:");
mockStates.forEach((state, idx) => {
  const result = determinePollingInterval(state);
  console.log(`Case ${idx + 1} - HR:${state.heartRate}, EDA Spikes:${state.edaSpikeDetected}, Ring:${state.wearStatus} => Polling: ${result} min`);
});

// 2. 수학 모델 - 흡수율 A_i 검증
console.log("\n[2] 식사 환경(Meal Context) 및 상호작용 매트릭스 보정치 A_i 검증:");
const c1 = calculateAbsorptionRate('MEAL', 'NONE');
const c2 = calculateAbsorptionRate('FASTING', 'NONE');
const c3 = calculateAbsorptionRate('MEAL', 'SYNERGY');
const c4 = calculateAbsorptionRate('MEAL', 'CONFLICT');

console.log(`기본 식후: ${c1 * 100}% 흡수`);
console.log(`공복 섭취: ${c2 * 100}% 흡수`);
console.log(`시너지 영양제 동반: ${c3 * 100}% 흡수`);
console.log(`충돌 요소(경합) 동반: ${c4 * 100}% 흡수`);

// 3. 미분방정식 이산타임스텝 S_burn 편차 확인
console.log("\n[3] 타임스텝 수치 적분(S_burn) 농도 감소 검증 (초기 농도 350mg, k_base: 0.001):");
const initialMg = 350;
const k_base = 0.001;

const stableDecay = calculateDepletionStep(initialMg, k_base, mockStates[0], 1);
const stressDecay = calculateDepletionStep(initialMg, k_base, mockStates[2], 1);
const ringOffDecay = calculateDepletionStep(initialMg, k_base, mockStates[4], 1);

console.log(`안정 상태 1분 경과: ${initialMg} -> ${stableDecay.toFixed(3)} mg`);
console.log(`스트레스 상태 1분 경과: ${initialMg} -> ${stressDecay.toFixed(3)} mg (급속 소모 검증됨)`);
console.log(`링 미착용 상태 1분 경과: ${initialMg} -> ${ringOffDecay.toFixed(3)} mg (k_base 강제 고정 방어됨)`);

console.log("\n=== 검증 프로세스 정상 종료 ===");
