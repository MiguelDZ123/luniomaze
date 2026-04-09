"use client"

import { useRef, useEffect, useCallback } from 'react';

const WALL_COLOR = 'hsl(138, 45%, 23%)';
const WALL_HIGHLIGHT = 'hsl(140, 60%, 35%)';
const PATH_COLOR = 'hsl(250, 65%, 55%)';
const BG_COLOR = 'hsl(220, 20%, 97%)';
const PLAYER_COLOR = 'hsl(250, 65%, 55%)';
const EXIT_COLOR = 'hsl(165, 60%, 45%)';
const ENTRANCE_COLOR = 'none';
const TRAIL_COLOR = 'none';
const HINT_COLOR = 'hsl(35, 90%, 55%)';

export default function MazeCanvas({ grid, rows, cols, playerPos, playerDirection, trail, hintPath, showHint }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !grid) return;

    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;
    const maxSize = Math.min(containerWidth, containerHeight);
    
    const cellSize = Math.floor(maxSize / Math.max(rows, cols));
    const mazeWidth = cellSize * cols;
    const mazeHeight = cellSize * rows;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = mazeWidth * dpr;
    canvas.height = mazeHeight * dpr;
    canvas.style.width = `${mazeWidth}px`;
    canvas.style.height = `${mazeHeight}px`;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, mazeWidth, mazeHeight);

    // Draw trail
    trail.forEach(([r, c]) => {
      ctx.fillStyle = TRAIL_COLOR;
      ctx.fillRect(c * cellSize + 1, r * cellSize + 1, cellSize - 2, cellSize - 2);
    });

    // Draw hint path
    if (showHint && hintPath.length > 0) {
      ctx.strokeStyle = HINT_COLOR;
      ctx.lineWidth = cellSize * 0.15;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([cellSize * 0.2, cellSize * 0.15]);
      ctx.beginPath();
      hintPath.forEach(([r, c], i) => {
        const x = c * cellSize + cellSize / 2;
        const y = r * cellSize + cellSize / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw entrance marker
    ctx.fillStyle = ENTRANCE_COLOR;
    const entrPad = cellSize * 0.15;
    ctx.beginPath();
    ctx.roundRect(0 * cellSize + entrPad, 0 * cellSize + entrPad, cellSize - entrPad * 2, cellSize - entrPad * 2, cellSize * 0.15);
    ctx.fill();

    // Draw exit marker
    ctx.fillStyle = EXIT_COLOR;
    const exitPad = cellSize * 0.15;
    ctx.beginPath();
    ctx.roundRect((cols - 1) * cellSize + exitPad, (rows - 1) * cellSize + exitPad, cellSize - exitPad * 2, cellSize - exitPad * 2, cellSize * 0.15);
    ctx.fill();

    // Draw exit flag icon
    ctx.fillStyle = '#fff';
    ctx.font = `${cellSize * 0.45}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏁', (cols - 1) * cellSize + cellSize / 2, (rows - 1) * cellSize + cellSize / 2);

    const drawBushWall = (x1, y1, x2, y2) => {
      ctx.strokeStyle = WALL_COLOR;
      ctx.lineWidth = cellSize * 0.24;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      const leafPositions = [0.2, 0.45, 0.7];
      leafPositions.forEach((t, index) => {
        const lx = x1 + (x2 - x1) * t;
        const ly = y1 + (y2 - y1) * t;
        const offset = cellSize * 0.08 + Math.sin(Date.now() / 300 + index) * cellSize * 0.05;
        const angle = (index / leafPositions.length) * Math.PI * 2;
        const ox = Math.cos(angle) * offset;
        const oy = Math.sin(angle) * offset;

        ctx.fillStyle = WALL_HIGHLIGHT;
        ctx.beginPath();
        ctx.ellipse(lx + ox, ly + oy, cellSize * 0.08, cellSize * 0.05, angle, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cellSize;
        const y = r * cellSize;
        const cell = grid[r][c];

        if (cell.top) {
          drawBushWall(x, y, x + cellSize, y);
        }
        if (cell.right) {
          drawBushWall(x + cellSize, y, x + cellSize, y + cellSize);
        }
        if (cell.bottom) {
          drawBushWall(x, y + cellSize, x + cellSize, y + cellSize);
        }
        if (cell.left) {
          drawBushWall(x, y, x, y + cellSize);
        }
      }
    }

    // Draw player as a top-down character
    const [pr, pc] = playerPos;
    const px = pc * cellSize + cellSize / 2;
    const py = pr * cellSize + cellSize / 2;
    const playerRadius = cellSize * 0.3;

    ctx.save();
    ctx.translate(px, py);


    ctx.shadowColor = PLAYER_COLOR;
    ctx.shadowBlur = cellSize * 0.25;

    // Body
    ctx.fillStyle = PLAYER_COLOR;
    ctx.beginPath();
    ctx.ellipse(0, 0, playerRadius * 0.8, playerRadius * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.beginPath();
    ctx.arc(0, -playerRadius * 0.75, playerRadius * 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    // Face highlight
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.arc(0, -playerRadius * 0.75, playerRadius * 0.18, 0, Math.PI * 2);
    ctx.fill();

    // Direction marker
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.moveTo(0, -playerRadius * 1.35);
    ctx.lineTo(playerRadius * 0.35, -playerRadius * 0.75);
    ctx.lineTo(-playerRadius * 0.35, -playerRadius * 0.75);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }, [grid, rows, cols, playerPos, playerDirection, trail, hintPath, showHint]);

  useEffect(() => {
    draw();
    const handleResize = () => draw();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [draw]);

  return (
    <div ref={containerRef} className="w-full flex items-center justify-center" style={{ height: '100%' }}>
      <canvas ref={canvasRef} className="rounded-lg shadow-lg" />
    </div>
  );
}