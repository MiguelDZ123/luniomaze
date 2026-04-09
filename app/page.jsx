"use client"

import { useState, useEffect, useCallback, useRef } from 'react';
import { RotateCcw, Lightbulb, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MazeCanvas from './components/maze/MazeCanvas';
import GameStats from './components/maze/GameStats';
import DifficultySelector, { difficulties } from './components/maze/DifficultySelector';
import MobileControls from './components/maze/MobileControlls';
import WinModal from './components/maze/WinModal';
import { generateMaze, solveMaze } from './lib/mazeGenerator';

const BEST_KEY = 'maze_best_scores';

function loadBest() {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY)) || {};
  } catch {
    return {};
  }
}

function saveBest(data) {
  localStorage.setItem(BEST_KEY, JSON.stringify(data));
}

export default function MazeGame() {
  const [difficulty, setDifficulty] = useState('easy');
  const [rows, setRows] = useState(8);
  const [cols, setCols] = useState(8);
  const [grid, setGrid] = useState(null);
  const [playerPos, setPlayerPos] = useState([0, 0]);
  const [playerDir, setPlayerDir] = useState('right');
  const [trail, setTrail] = useState([[0, 0]]);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasWon, setHasWon] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [hintPath, setHintPath] = useState([]);
  const [best, setBest] = useState({});
  const [isNewBest, setIsNewBest] = useState(false);
  const timerRef = useRef(null);
  const touchStartRef = useRef(null);

  const startNewGame = useCallback((r = rows, c = cols) => {
    const newGrid = generateMaze(r, c);
    setGrid(newGrid);
    setPlayerPos([0, 0]);
    setPlayerDir('right');
    setTrail([[0, 0]]);
    setMoves(0);
    setTime(0);
    setIsPlaying(true);
    setHasWon(false);
    setShowHint(false);
    setHintPath([]);
    setIsNewBest(false);
  }, [rows, cols]);

  // Initial game
  useEffect(() => {
    startNewGame();
  }, []);

  // Timer
  useEffect(() => {
    if (isPlaying && !hasWon) {
      timerRef.current = setInterval(() => {
        setTime((t) => t + 1);
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [isPlaying, hasWon]);

  useEffect(() => {
    setBest(loadBest());
  }, []);

  const handleDifficultyChange = (key, r, c) => {
    setDifficulty(key);
    setRows(r);
    setCols(c);
    startNewGame(r, c);
  };

  const movePlayer = useCallback((direction) => {
    if (!grid || hasWon) return;

    setPlayerPos((prev) => {
      const [r, c] = prev;
      const cell = grid[r][c];
      let nr = r, nc = c;

      switch (direction) {
        case 'up': if (!cell.top) nr = r - 1; break;
        case 'down': if (!cell.bottom) nr = r + 1; break;
        case 'left': if (!cell.left) nc = c - 1; break;
        case 'right': if (!cell.right) nc = c + 1; break;
      }

      if (nr === r && nc === c) return prev;

      setPlayerDir(direction);
      setMoves((m) => m + 1);
      setTrail((t) => [...t, [nr, nc]]);

      // Check win
      if (nr === rows - 1 && nc === cols - 1) {
        setHasWon(true);
        setIsPlaying(false);

        // Check for best score
        const bestScores = loadBest();
        const currentBest = bestScores[difficulty];
        const newBest = !currentBest || 
          time < currentBest.time || 
          (time === currentBest.time && moves + 1 < currentBest.moves);
        
        if (newBest) {
          bestScores[difficulty] = { time, moves: moves + 1 };
          saveBest(bestScores);
          setBest(bestScores);
          setIsNewBest(true);
        }
      }

      return [nr, nc];
    });
  }, [grid, hasWon, rows, cols, difficulty, time, moves]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': e.preventDefault(); movePlayer('up'); break;
        case 'ArrowDown': case 's': case 'S': e.preventDefault(); movePlayer('down'); break;
        case 'ArrowLeft': case 'a': case 'A': e.preventDefault(); movePlayer('left'); break;
        case 'ArrowRight': case 'd': case 'D': e.preventDefault(); movePlayer('right'); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer]);

  // Touch/swipe controls
  useEffect(() => {
    const handleTouchStart = (e) => {
      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const handleTouchEnd = (e) => {
      if (!touchStartRef.current) return;
      const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
      const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
      const minSwipe = 30;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > minSwipe) {
        movePlayer(dx > 0 ? 'right' : 'left');
      } else if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > minSwipe) {
        movePlayer(dy > 0 ? 'down' : 'up');
      }
      touchStartRef.current = null;
    };
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [movePlayer]);

  const toggleHint = () => {
    if (!showHint && grid) {
      const path = solveMaze(grid, rows, cols);
      // Only show path from current position
      const currentIdx = path.findIndex(([r, c]) => r === playerPos[0] && c === playerPos[1]);
      setHintPath(currentIdx >= 0 ? path.slice(currentIdx) : path);
    }
    setShowHint(!showHint);
  };

  const bestTime = best[difficulty]?.time ?? null;
  const bestMoves = best[difficulty]?.moves ?? null;

  return (
    <div className="max-h-screen max-w-screen mt-10 align-middle font-roboto justify-center bg-background flex flex-col">
      {/* Main content */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-4 flex flex-col lg:flex-row gap-4">
        {/* Sidebar / Controls */}
        <div className="lg:w-72 shrink-0 space-y-4">
          <div>
            <label className="text-xs font-roboto uppercase tracking-wider text-muted-foreground mb-2 block">
              Difficulty
            </label>
            <DifficultySelector selected={difficulty} onSelect={handleDifficultyChange} />
          </div>
          <GameStats time={time} moves={moves} bestTime={bestTime} bestMoves={bestMoves} difficulty={difficulty} />
          <div className="hidden md:block">
            <div className="bg-card rounded-xl border border-border p-4">
              <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-2">Controls</p>
              <div className="space-y-1.5 text-sm text-muted-foreground">
                <p className="flex items-center gap-2">
                  <kbd className="px-1.5 py-0.5 rounded bg-secondary font-mono text-xs border border-border">↑↓←→</kbd>
                  Arrow keys
                </p>
                <p className="flex items-center gap-2">
                  <kbd className="px-1.5 py-0.5 rounded bg-secondary font-mono text-xs border border-border">WASD</kbd>
                  Move player
                </p>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleHint}
              className="rounded-xl gap-1.5 font-heading"
            >
              {showHint ? <EyeOff className="h-4 w-4" /> : <Lightbulb className="h-4 w-4" />}
              <span className="hidden sm:inline">{showHint ? 'Hide' : 'Hint'}</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => startNewGame()}
              className="rounded-xl gap-1.5 font-heading"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">New Game</span>
            </Button>
          </div>
        </div>

        {/* Maze area */}
        <div className="flex-1 flex flex-col items-center gap-4 min-h-0">
          <div className="w-full flex-1 flex items-center justify-center min-h-75 max-h-[70vh]">
            {grid && (
              <MazeCanvas
                grid={grid}
                rows={rows}
                cols={cols}
                playerPos={playerPos}
                playerDirection={playerDir}
                trail={trail}
                hintPath={hintPath}
                showHint={showHint}
              />
            )}
          </div>
          <MobileControls onMove={movePlayer} />
          
        </div>
      </main>

      {/* Win modal */}
      <WinModal
        isOpen={hasWon}
        time={time}
        moves={moves}
        isNewBest={isNewBest}
        onPlayAgain={() => startNewGame()}
        onClose={() => {}}
      />
    </div>
  );
}