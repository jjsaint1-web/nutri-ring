export function MetabolicAgeHeader({ chrono, metabolic, onSecretTap }: { chrono: number, metabolic: number, onSecretTap?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-card rounded-xl border shadow-sm mb-8">
      <p className="text-muted-foreground text-sm mb-1 uppercase tracking-widest font-semibold flex items-center gap-2">
        <span className="opacity-40 line-through text-lg">{chrono}세</span>
        <span className="opacity-70">➔</span>
        <span className="text-primary opacity-90 drop-shadow-sm">대사 활력 나이</span>
      </p>
      <h1 
        id="age-header"
        onClick={onSecretTap} 
        className="text-7xl font-black tracking-tighter bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent drop-shadow-lg cursor-pointer select-none"
      >
        {metabolic.toFixed(1)}세
      </h1>
    </div>
  );
}
