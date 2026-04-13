export interface ExtractedNutrient {
  english_label: string;
  amount_raw_text: string;
  mapped_internal_name: string | null;
  parsed_amount_mg: number;
}

export interface VisionMockResponse {
  scan_id: string;
  scanned_product_name: string;
  confidence_score: number;
  extracted_nutrients: ExtractedNutrient[];
}

/**
 * 해외 영양제 복잡한 영문 라벨 OCR 분석 가상 서비스 (2.5초 지연)
 */
export async function processImageMock(): Promise<VisionMockResponse> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        scan_id: "ocr_vision_99382",
        scanned_product_name: "Premium Sleep Support Complex",
        confidence_score: 0.98,
        extracted_nutrients: [
          {
             english_label: "Magnesium Bisglycinate",
             amount_raw_text: "200mg",
             mapped_internal_name: "마그네슘", // 내부엔진 매핑
             parsed_amount_mg: 200
          },
          {
             english_label: "L-Theanine",
             amount_raw_text: "150.0 mg",
             mapped_internal_name: "L-테아닌", // 내부엔진 매핑
             parsed_amount_mg: 150
          },
          {
             english_label: "Microcrystalline Cellulose",
             amount_raw_text: "10mg",
             mapped_internal_name: null, // 부형제 등 의미없는 쓰레기 데이터는 Null로 정제
             parsed_amount_mg: 10
          }
        ]
      });
    }, 2500); 
  });
}
