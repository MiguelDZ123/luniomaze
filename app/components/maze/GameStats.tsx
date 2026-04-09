import { Timer, Footprints, Trophy } from 'lucide-react';

export default function GameStats({ time, moves, bestTime, bestMoves, difficulty }: { time: number; moves: number; bestTime: number | null; bestMoves: number | null; difficulty: string }) {
  const formatTime = (seconds : number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="bg-card rounded-xl p-3 border border-border flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <Timer className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Time</p>
          <p className="text-lg font-mono font-semibold text-foreground">{formatTime(time)}</p>
        </div>
      </div>

      <div className="bg-card rounded-xl p-3 border border-border flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <Footprints className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Moves</p>
          <p className="text-lg font-mono font-semibold text-foreground">{moves}</p>
        </div>
      </div>
    </div>
  );
}