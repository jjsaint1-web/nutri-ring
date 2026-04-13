"use client";
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { processImageMock, VisionMockResponse } from '@/lib/api/visionService';

interface OcrScannerProps {
  onClose: () => void;
  onApply: (data: VisionMockResponse) => void;
}

export function OcrScanner({ onClose, onApply }: OcrScannerProps) {
  const [step, setStep] = useState<'IDLE' | 'SCANNING' | 'RESULT'>('IDLE');
  const [result, setResult] = useState<VisionMockResponse | null>(null);
  
  const handleStartScan = async () => {
    setStep('SCANNING');
    const data = await processImageMock();
    setResult(data);
    setStep('RESULT');
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[80]" onClick={onClose} />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-card border border-primary/30 p-6 z-[90] rounded-3xl shadow-[0_0_80px_rgba(74,222,128,0.15)]"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">🤖 AI 비전 스마트 렌즈</h3>
          <button id="btn-close-scanner" onClick={onClose} className="text-muted-foreground hover:text-white">✕</button>
        </div>

        <div className="relative aspect-[3/4] bg-secondary/30 rounded-2xl overflow-hidden border-2 border-dashed border-emerald-500/30 mb-6 flex flex-col items-center justify-center group" id="scanner-area">
          
          {step === 'IDLE' && (
            <button id="btn-start-scan" onClick={handleStartScan} className="flex flex-col items-center gap-3 text-emerald-400 hover:text-emerald-300 transition-colors">
              <span className="text-5xl">📷</span>
              <span className="font-bold">제품 후면 성분표 촬영하기</span>
            </button>
          )}

          {step === 'SCANNING' && (
            <div className="absolute inset-0 w-full h-full bg-black/50">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/micro-carbon.png')] opacity-20"></div>
              {/* Neon Green Laser Animation */}
              <motion.div 
                className="absolute left-0 right-0 h-1 bg-emerald-400 shadow-[0_0_20px_4px_rgba(52,211,153,0.8)]"
                animate={{ top: ["0%", "100%", "0%"] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="bg-black/60 px-4 py-2 rounded-full font-mono text-emerald-400 font-bold border border-emerald-500/50 shadow-lg animate-pulse">
                  DECODING LABELS...
                </span>
              </div>
            </div>
          )}

          {step === 'RESULT' && result && (
            <div className="absolute inset-0 w-full h-full p-4 overflow-y-auto bg-black/60 flex flex-col items-center">
               <div className="w-full text-center mb-4 mt-2">
                 <span className="text-xs font-mono text-emerald-500 block mb-1">OCR DETECTED: {result.scanned_product_name}</span>
                 <span className="text-xs font-mono text-emerald-500/70 block">ACCURACY: {result.confidence_score * 100}%</span>
               </div>
               
               <div className="w-full flex flex-col gap-2">
                 {result.extracted_nutrients.map((n, i) => (
                   <div key={i} className="flex justify-between items-center bg-black/40 p-3 flex-wrap rounded-lg border border-emerald-500/20">
                     <span className="text-[10px] text-muted-foreground w-full mb-1">{n.english_label}</span>
                     {n.mapped_internal_name ? (
                        <>
                          <span className="text-emerald-400 font-bold text-sm tracking-tighter">▶ {n.mapped_internal_name}</span>
                          <span className="text-white font-mono text-sm">{n.parsed_amount_mg}mg</span>
                        </>
                     ) : (
                        <span className="text-rose-500/70 text-xs font-mono">X 불용성/미인식 데이터 제외</span>
                     )}
                   </div>
                 ))}
               </div>
            </div>
          )}
        </div>

        {step === 'RESULT' && result && (
          <button id="btn-apply-scan" onClick={() => onApply(result)} className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-black py-4 rounded-xl shadow-[0_5px_20px_rgba(52,211,153,0.4)] active:scale-95 transition-transform">
            ✅ 내 대사 연산에 즉시 적용
          </button>
        )}
      </motion.div>
    </>
  );
}
