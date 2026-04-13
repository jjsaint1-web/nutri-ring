"use client";
import { motion } from 'framer-motion';

interface CommerceBottomSheetProps {
  onClose: () => void;
  nutrientContext: string;
}

export function CommerceBottomSheet({ onClose, nutrientContext }: CommerceBottomSheetProps) {
  return (
    <>
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[60]" onClick={onClose} />
      <motion.div 
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 400 }}
        className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-card border-t border-border shadow-[0_-20px_50px_rgba(0,0,0,0.8)] z-[70] rounded-t-3xl pt-2 pb-6 px-4"
      >
        <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-6" />
        
        <h3 className="text-xl font-bold px-2 mb-2">🔥 실시간 맞춤 처방 제안</h3>
        <p className="text-muted-foreground text-sm px-2 mb-6">
          고객님의 고갈된 데이터({nutrientContext} 부족)를 보충해 줄 최적 흡수율의 제품입니다.
        </p>

        <div className="bg-secondary/50 rounded-2xl p-4 flex gap-4 items-center border border-primary/20">
          <div className="w-20 h-20 bg-muted rounded-xl flex items-center justify-center text-4xl shadow-inner border border-white/5">
            💊
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-start mb-1">
              <span className="text-xs font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded">흡수율 98%</span>
            </div>
            <h4 className="font-bold text-lg mb-1 leading-tight">프리미엄 리포좀 {nutrientContext}</h4>
            <p className="text-xl font-black tracking-tight text-white/90">₩42,000</p>
          </div>
        </div>

        <button onClick={onClose} className="w-full mt-6 bg-primary text-primary-foreground py-4 rounded-xl text-lg font-black shadow-lg shadow-primary/20 transition-transform active:scale-95">
          가장 빠른 로켓 배송으로 구매하기
        </button>
      </motion.div>
    </>
  );
}
