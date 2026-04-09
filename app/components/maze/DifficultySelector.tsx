import { cn } from '@/lib/utils';

const difficulties = [
  { key: 'easy', label: 'Easy', rows: 8, cols: 8, desc: '8×8' },
  { key: 'medium', label: 'Medium', rows: 14, cols: 14, desc: '14×14' },
  { key: 'hard', label: 'Hard', rows: 20, cols: 20, desc: '20×20' },
];

export default function DifficultySelector({ selected, onSelect }: { selected: string; onSelect: (key: string, rows: number, cols: number) => void }) {
  return (
    <div className="flex gap-2">
      {difficulties.map((d) => (
        <button
          key={d.key}
          onClick={() => onSelect(d.key, d.rows, d.cols)}
          className={cn(
            "flex-1 py-2.5 px-3 rounded-xl text-sm font-medium transition-all duration-200",
            "border-2",
            selected === d.key
              ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
              : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
          )}
        >
          <span className="block font-roboto">{d.label}</span>
          <span className="block text-[10px] font-mono opacity-70">{d.desc}</span>
        </button>
      ))}
    </div>
  );
}

export { difficulties };