import { useEffect, useState } from 'react';
import type { EngineDebugStats } from '../game/RunnerEngine';

interface DebugOverlayProps {
  getStats: () => EngineDebugStats | null;
}

export function DebugOverlay({ getStats }: DebugOverlayProps) {
  const [stats, setStats] = useState<EngineDebugStats | null>(null);

  useEffect(() => {
    const update = () => {
      const next = getStats();
      if (next) {
        setStats({ ...next });
      }
    };
    update();
    const id = window.setInterval(update, 250);
    return () => window.clearInterval(id);
  }, [getStats]);

  if (!stats) {
    return (
      <div className="fixed bottom-2 left-2 z-50 pointer-events-none rounded-lg bg-black/80 border border-[#39e600]/45 px-2.5 py-1.5 font-mono-num text-[11px] text-[#84ff4d]">
        3D engine loading...
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="fixed bottom-2 left-2 z-50 pointer-events-none rounded-lg bg-black/82 border border-white/15 px-2.5 py-1.5 font-mono-num text-[10px] sm:text-[11px] leading-snug text-slate-200 shadow-lg"
    >
      <div className="flex items-center gap-2">
        <span
          className={
            stats.fps >= 50
              ? 'text-[#84ff4d] font-bold'
              : stats.fps >= 30
                ? 'text-amber-300 font-bold'
                : 'text-rose-400 font-bold'
          }
        >
          {stats.fps} FPS
        </span>
        <span className="text-slate-400">|</span>
        <span>{stats.frameTimeMs.toFixed(1)} ms</span>
        <span className="text-slate-400">|</span>
        <span>avg {stats.avgFrameMs.toFixed(1)} ms</span>
      </div>
      <div className="text-slate-400">
        {stats.effectiveQuality.toUpperCase()} · DPR {stats.dpr.toFixed(2)} · calls {stats.drawCalls} · tris{' '}
        {stats.triangles}
      </div>
    </div>
  );
}
