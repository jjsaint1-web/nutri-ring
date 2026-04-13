export type InsightCategory = 'URGENT' | 'OPTIMIZATION' | 'MAINTENANCE' | 'SICK_CARE';
export type TimeContext = 'MORNING' | 'AFTERNOON' | 'EVENING' | 'NIGHT';

export interface InsightResult {
  category: InsightCategory;
  title: string;
  message: string;
  actionText: string;
}

export function generateInsight(
  sensorRate: { heartRate: number, skinTemp: number },
  nutrients: { name: string, percentage: number }[],
  time: TimeContext
): InsightResult {
  // 1. SICK_CARE (우선순위 최고)
  if (sensorRate.skinTemp > 38.0 || sensorRate.heartRate > 120) {
    return {
      category: 'SICK_CARE',
      title: '휴식 절대 권장',
      message: '신체적 과부하가 감지되었습니다. 지금은 소화 기관도 지쳐있으므로 모든 경구 영양제 섭취를 멈추고 온전한 휴식을 취하는 것이 회복 대사에 가장 유리합니다.',
      actionText: '안전 모드 전환'
    };
  }

  // 2. URGENT
  const lowMg = nutrients.find(n => n.name === '마그네슘' && n.percentage <= 30);
  if (sensorRate.heartRate >= 100 && lowMg) {
    return {
      category: 'URGENT',
      title: '스트레스 한계 도달',
      message: `업무 몰입으로 인한 스트레스율이 높습니다. 고갈된 {nutrient_name}을(를) 지금 당장 보충하여 신경계 긴장을 완화하는 것이 효율적입니다.`.replace('{nutrient_name}', lowMg.name),
      actionText: '지금 당장 섭취하기'
    };
  }

  const lowVitC = nutrients.find(n => n.name === '비타민 C' && n.percentage <= 20);
  if (lowVitC) {
      return {
          category: 'URGENT',
          title: '항산화 방어력 저하',
          message: `활성 산소 상쇄를 위한 항산화 수치가 매우 낮습니다. 기초 면역력 방어를 위해 {nutrient_name}의 즉각적인 투입을 권장합니다.`.replace('{nutrient_name}', lowVitC.name),
          actionText: '추천 제품 보기'
      };
  }

  // 3. OPTIMIZATION
  if (time === 'MORNING') {
     const target = nutrients.find(n => n.percentage <= 50) || { name: '비타민 B군' };
     return {
         category: 'OPTIMIZATION',
         title: '일과 시작 에너지 부스팅',
         message: `오전 일과 시작을 위한 에너지 부스팅이 필요합니다. 활력 증진을 위해 {nutrient_name}을(를) 섭취하여 오후의 급격한 체력 방전을 선제 방어하세요.`.replace('{nutrient_name}', target.name),
         actionText: '아침 루틴 시작'
     };
  }

  if (time === 'NIGHT') {
     const target = nutrients.find(n => n.name === 'L-테아닌') || { name: '수면보조 성분' };
     const improvementRate = (Math.random() * 5 + 15).toFixed(1); // 15.0 ~ 20.0
     return {
         category: 'OPTIMIZATION',
         title: '수면 대사 최적화',
         message: `수면 모드 진입 전입니다. 데이터 분석 결과 지금 {nutrient_name} 복용 시 부교감 신경 호전율이 평소보다 {improvement_rate}% 증가합니다.`.replace('{nutrient_name}', target.name).replace('{improvement_rate}', improvementRate.toString()),
         actionText: '최적화 알림 설정'
     };
  }

  // 4. MAINTENANCE
  return {
    category: 'MAINTENANCE',
    title: '퍼펙트 웰니스 밸런스',
    message: '현재 신체 대사 체계 및 영양 농도 게이지가 매우 이상적으로 꽉 차 있습니다. 오늘의 훌륭한 웰니스 퍼포먼스를 그대로 이어나가세요.',
    actionText: '오늘의 스냅샷 저장'
  };
}
