import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function MobileControls({ onMove }: { onMove: (dir: 'up' | 'down' | 'left' | 'right') => void }) {
  const btnClass = cn(
    "h-14 w-14 rounded-xl bg-card border-2 border-border",
    "flex items-center justify-center",
    "active:bg-primary active:text-primary-foreground active:border-primary",
    "transition-all duration-100 touch-manipulation select-none",
    "shadow-sm hover:shadow-md"
  );

  return (
    <div className="flex flex-col items-center gap-1.5 md:hidden">
      <button className={btnClass} onClick={() => onMove('up')}>
        <ChevronUp className="h-6 w-6" />
      </button>
      <div className="flex gap-1.5">
        <button className={btnClass} onClick={() => onMove('left')}>
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button className={btnClass} onClick={() => onMove('down')}>
          <ChevronDown className="h-6 w-6" />
        </button>
        <button className={btnClass} onClick={() => onMove('right')}>
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}