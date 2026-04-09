"use client"

import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, Timer, Footprints, RotateCcw, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

export default function WinModal({ isOpen , time, moves, isNewBest, onPlayAgain, onClose }) {
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (isOpen) {
      const duration = 2000;
      const end = Date.now() + duration;
      const interval = setInterval(() => {
        if (Date.now() > end) return clearInterval(interval);
        confetti({
          particleCount: 3,
          angle: 60 + Math.random() * 60,
          spread: 55,
          origin: { x: Math.random(), y: Math.random() * 0.4 },
          colors: ['#7c3aed', '#34d399', '#fbbf24', '#f472b6'],
        });
      }, 40);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="bg-card rounded-2xl p-8 max-w-sm w-full shadow-2xl border border-border text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 w-16 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-4">
              <Trophy className="h-8 w-8 text-accent" />
            </div>

            <h2 className="text-2xl font-heading font-bold text-foreground mb-1">
              Maze Completed!
            </h2>
            <p className="text-muted-foreground text-sm mb-6">
              Congratulations, you found the exit!
            </p>

            {isNewBest && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: 'spring' }}
                className="inline-flex items-center gap-1.5 bg-accent/10 text-accent text-sm font-medium px-3 py-1.5 rounded-full mb-4"
              >
                <Sparkles className="h-4 w-4" />
                New Personal Best!
              </motion.div>
            )}

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-secondary rounded-xl p-3">
                <Timer className="h-5 w-5 text-primary mx-auto mb-1" />
                <p className="text-xs text-muted-foreground font-mono">Time</p>
                <p className="text-lg font-mono font-bold text-foreground">{formatTime(time)}</p>
              </div>
              <div className="bg-secondary rounded-xl p-3">
                <Footprints className="h-5 w-5 text-primary mx-auto mb-1" />
                <p className="text-xs text-muted-foreground font-mono">Moves</p>
                <p className="text-lg font-mono font-bold text-foreground">{moves}</p>
              </div>
            </div>

            <Button
              onClick={onPlayAgain}
              className="w-full h-12 rounded-xl font-heading font-semibold text-base gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}