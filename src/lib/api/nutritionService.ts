/**
 * Nutri-Ring System Directive (Rule 1 & 2)
 * [Mock-First] 외부 API 연동 시 반드시 Mock(더미) 데이터를 반환하는 함수로 먼저 구현한다.
 * [Isolation] API 호출부는 `src/lib/api/`에 철저히 분리하며, Adapter 패턴을 적용한다.
 */

// nutrients_db 테이블의 스키마와 완벽하게 호환되는 인터페이스
export interface NutrientDBInfo {
  id?: string;
  name: string;
  category: string;
  half_life_hours?: number;
  kdri_recommended?: number;
  kdri_max?: number;
  sensor_mapping?: string[];           // e.g., ["EDA", "HRV"]
  s_burn_trigger?: Record<string, string>; // e.g., { "EDA": "spike" }
  interaction_matrix?: Record<string, any>;
}

export interface NutrientResponse {
  id: string; // 가상의 상품 고유 번호
  productName: string;
  nutrients: Array<{
    info: NutrientDBInfo;
    amount_mg: number;
  }>;
}

/**
 * 1) 식약처 공공데이터 API 연동 대용 Mock 함수
 */
export async function fetchNutritionDataMock(barcode: string): Promise<NutrientResponse> {
  console.log(`[Mock API] 식약처 데이터베이스 조회 중... (바코드: ${barcode})`);
  
  // 실제 네트워크 통신과 유사하게 800ms 지연 발생
  await new Promise((resolve) => setTimeout(resolve, 800));

  return {
    id: "mock-barcode-1234",
    productName: "활력 마그네슘 & 비타민 B 복합체",
    nutrients: [
      {
        info: {
          name: "마그네슘 (Mg)",
          category: "미네랄",
          half_life_hours: 24, // 평균 혈중 반감기
          kdri_recommended: 350,
          kdri_max: 350,
          sensor_mapping: ["EDA", "HRV"],
          s_burn_trigger: { EDA: "spike", HRV: "low_HF" },
        },
        amount_mg: 350,
      },
      {
        info: {
          name: "비타민 B12 (Cobalamin)",
          category: "비타민",
          half_life_hours: 144, // 약 6일
          kdri_recommended: 2.4,
          kdri_max: 1000,
          sensor_mapping: ["HRV", "PPG"],
          s_burn_trigger: { RHR: "high" },
        },
        amount_mg: 2.4,
      }
    ]
  };
}

/**
 * 2) 글로벌 제품 커스텀 등록용 온디바이스 OCR 분석 대용 Mock 함수
 */
export async function analyzeLabelWithOCRMock(imageFile: File): Promise<NutrientResponse> {
  console.log(`[Mock OCR] 온디바이스 AI 텍스트 추출 중... (파일명: ${imageFile.name})`);
  
  // OCR 분석을 모방하여 1500ms 지연 발생
  await new Promise((resolve) => setTimeout(resolve, 1500));

  return {
    id: "mock-ocr-9999",
    productName: "iHerb Custom Gluta-C",
    nutrients: [
      {
        info: {
          name: "L-글루타민",
          category: "아미노산",
          half_life_hours: 1,
          kdri_recommended: 500,
          sensor_mapping: ["BIA", "피부온도"],
          s_burn_trigger: { BIA: "phase_angle_drop" },
          interaction_matrix: { "아미노산": "synergy" }
        },
        amount_mg: 500,
      },
      {
        info: {
          name: "비타민 C",
          category: "비타민",
          half_life_hours: 15,
          kdri_recommended: 100,
          kdri_max: 2000,
          sensor_mapping: ["EDA", "피부온도"],
          s_burn_trigger: { EDA: "sympathetic_dominant", UV_exposure: "high" }
        },
        amount_mg: 1000,
      }
    ]
  };
}
