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

/**
 * 3) 식약처 공공데이터 API 실제 연동 (Hybrid Mapping & Safe Fallback 적용)
 */
export async function fetchRealNutritionData(searchQuery: string): Promise<NutrientResponse> {
  const API_KEY = process.env.NEXT_PUBLIC_FOOD_API_KEY;

  // 1. API 키 검증 방어 (없으면 즉시 Mock 반환)
  if (!API_KEY) {
    console.warn(`[Safe Fallback] NEXT_PUBLIC_FOOD_API_KEY가 존재하지 않습니다. '${searchQuery}' 검색을 Mock 데이터로 브릿징합니다.`);
    return fetchNutritionDataMock(searchQuery);
  }

  try {
    // 식약처 건강기능식품 (C003) API 시뮬레이터 포맷
    const url = `http://openapi.foodsafetykorea.go.kr/api/${API_KEY}/C003/json/1/1/PRDLST_NM=${encodeURIComponent(searchQuery)}`;
    
    // 타임아웃 방어막 설정 (3초)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP 통신 에러 발생: ${response.status}`);
    }

    const data = await response.json();
    const items = data.C003?.row;

    if (!items || items.length === 0) {
      throw new Error(`식약처 DB 내 '${searchQuery}' 검색 결과 없음`);
    }

    // 데이터 치환 파싱 (Data Mapping Plan 적용)
    const product = items[0];
    const parsedName: string = product.PRDLST_NM || searchQuery;
    const parsedNtk: string = product.NTK_MTHD || "";
    const parsedFc: string = product.PRIMARY_FNCLTY || "";

    const nutrients = [];

    // [Hybrid Mapping Logic: 마그네슘 매칭]
    if (parsedFc.includes("마그네슘") || parsedName.includes("마그네슘")) {
      nutrients.push({
        info: {
          name: "마그네슘 (Mg)",
          category: "미네랄",
          half_life_hours: 24, // 내부 엔진 마스터 데이터 덮어쓰기
          kdri_recommended: 350,
          kdri_max: 350,
          sensor_mapping: ["EDA", "HRV"],
        },
        // 섭취 방법에 따른 하이브리드 추출
        amount_mg: parsedNtk.includes("2정") ? 400 : 250, 
      });
    }

    // [Hybrid Mapping Logic: 비타민 매칭]
    if (parsedFc.includes("항산화") || parsedFc.includes("비타민 C")) {
      nutrients.push({
        info: {
          name: "비타민 C",
          category: "비타민",
          half_life_hours: 15,
          kdri_recommended: 100,
          kdri_max: 2000,
          sensor_mapping: ["피부온도"],
        },
        amount_mg: 1000, 
      });
    }

    // [Default Safety Fallback] 매칭되는 내부 단어가 아예 없는 경우 앱 충돌 방어
    if (nutrients.length === 0) {
      nutrients.push({
        info: {
          name: "일반 건강기능 영양소 (기본값)",
          category: "기타",
          half_life_hours: 12,
          kdri_recommended: 100,
          sensor_mapping: ["HRV"], // 기본 센서 할당
        },
        amount_mg: 100,
      });
    }

    return {
      id: `fda-product-${Date.now()}`,
      productName: parsedName,
      nutrients
    };

  } catch (error: any) {
    console.error(`[Safe Fallback Override] 식약처 호출 중 치명적 예외 감지됨 (${error.message}). => Fallback To Mock!`);
    return fetchNutritionDataMock(searchQuery);
  }
}
