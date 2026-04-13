/**
 * Nutri-Ring Phase 9: Native Sensor Bridge Service
 * Singleton pattern for managing device hardware connections and switching environments.
 */

export interface HealthSensorPayload {
  timestamp: string;
  hardware_id: string;
  wear_status: boolean;
  biometrics: {
    heart_rate: {
      current: number;
      is_abnormal_spike: boolean;
    };
    eda: {
      level: number;
      spike_detected: boolean;
    };
    skin_temp_celsius: number;
    hrv_ms: number;
  };
  sleep_context: {
    is_sleeping: boolean;
    sleep_stage: 'AWAKE' | 'LIGHT' | 'DEEP' | 'REM';
  };
}

export type SensorSubscriber = (data: Partial<HealthSensorPayload>) => void;

class HealthSensorService {
  private static instance: HealthSensorService;
  private isNativeMode = false;
  private subscribers: Set<SensorSubscriber> = new Set();
  
  private constructor() {
    if (typeof window !== 'undefined') {
      // Execute environment detection
      if ((window as any).ReactNativeWebView) {
        this.isNativeMode = true;
        console.log("💻 Native Environment Detected: Switching to Samsung Health Bridge");
        this.initNativeListener();
      } else {
        this.isNativeMode = false;
        console.log("🌐 Web Environment Detected: Using Simulator Fallback");
      }
    }
  }

  public static getInstance(): HealthSensorService {
    if (!HealthSensorService.instance) {
      HealthSensorService.instance = new HealthSensorService();
    }
    return HealthSensorService.instance;
  }

  private initNativeListener() {
    window.addEventListener('message', this.handleMessage.bind(this));
  }

  private handleMessage(event: MessageEvent) {
    try {
      const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      
      // Strict Validation Shield
      if (this.isValidPayload(data)) {
        this.notifySubscribers(data);
      } else {
        console.warn("[HealthSensorBridge] 비정상적인 데이터 수신됨. 무결점 Fallback 활성화.");
      }
    } catch (e) {
      console.warn("[HealthSensorBridge] 메시지 JSON 파싱 오류. 무결점 Fallback 활성화.");
    }
  }

  /**
   * Type Guard for strict payload matching
   */
  private isValidPayload(data: any): data is HealthSensorPayload {
    if (!data || typeof data !== 'object') return false;
    if (typeof data.wear_status !== 'boolean') return false;
    if (!data.biometrics || typeof data.biometrics.heart_rate?.current !== 'number') return false;
    if (!data.sleep_context || typeof data.sleep_context.is_sleeping !== 'boolean') return false;
    return true;
  }

  public subscribe(callback: SensorSubscriber): () => void {
    this.subscribers.add(callback);
    // return unsubsribe fn
    return () => this.subscribers.delete(callback);
  }

  private notifySubscribers(data: Partial<HealthSensorPayload>) {
    this.subscribers.forEach(sub => sub(data));
  }
  
  public isNative(): boolean {
    return this.isNativeMode;
  }
}

// Export a single instance to prevent duplicate event listeners
export const healthSensorService = HealthSensorService.getInstance();
