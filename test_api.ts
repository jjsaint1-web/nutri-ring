import { fetchRealNutritionData } from './src/lib/api/nutritionService';

async function verifySafeFallback() {
  console.log("=== Phase 8: 식약처 Safe Fallback 렌더링 검증 ===\n");
  
  // 현재 .env 상태 상 NEXT_PUBLIC_FOOD_API_KEY 가 설정되지 않은 상태이므로
  // Fallback 로직이 정상 작동하여 콘솔 크래시 없이 Mock 데이터를 내려주어야 합니다.

  try {
    const result = await fetchRealNutritionData("얼라이브 멀티비타민");
    
    console.log("\n[최종 반환된 데이터 (Crash-Free)]");
    console.log(JSON.stringify(result, null, 2));

    if (result.id.startsWith('mock')) {
      console.log("\n✅ 검증 완료: API_KEY 누락 상태에서 앱 충돌을 완벽히 방어하고 기존 Mock 데이터를 성공적으로 반환했습니다.");
    } else {
      console.log("\n❌ 검증 실패: 예상과 달리 외부 통신이 시도되었습니다.");
    }
  } catch (error) {
    console.error("\n❌ 검증 실패: 시스템 크래시(Crash)가 발생했습니다!", error);
  }
}

verifySafeFallback();
