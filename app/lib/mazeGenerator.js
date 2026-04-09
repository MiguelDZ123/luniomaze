// Maze cell: { top: bool, right: bool, bottom: bool, left: bool, visited: bool }
// true = wall exists

export function generateMaze(rows, cols) {
  // Initialize grid with all walls
  const grid = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      top: true,
      right: true,
      bottom: true,
      left: true,
      visited: false,
    }))
  );

  const stack = [];
  const startRow = 0;
  const startCol = 0;

  grid[startRow][startCol].visited = true;
  stack.push([startRow, startCol]);

  while (stack.length > 0) {
    const [cr, cc] = stack[stack.length - 1];
    const neighbors = getUnvisitedNeighbors(cr, cc, grid, rows, cols);

    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const [nr, nc, dir] = neighbors[Math.floor(Math.random() * neighbors.length)];
      removeWall(grid, cr, cc, nr, nc, dir);
      grid[nr][nc].visited = true;
      stack.push([nr, nc]);
    }
  }

  // Open entrance and exit
  grid[0][0].left = false;
  grid[rows - 1][cols - 1].right = false;

  return grid;
}

function getUnvisitedNeighbors(row, col, grid, rows, cols) {
  const neighbors = [];
  // top
  if (row > 0 && !grid[row - 1][col].visited) neighbors.push([row - 1, col, 'top']);
  // right
  if (col < cols - 1 && !grid[row][col + 1].visited) neighbors.push([row, col + 1, 'right']);
  // bottom
  if (row < rows - 1 && !grid[row + 1][col].visited) neighbors.push([row + 1, col, 'bottom']);
  // left
  if (col > 0 && !grid[row][col - 1].visited) neighbors.push([row, col - 1, 'left']);
  return neighbors;
}

function removeWall(grid, cr, cc, nr, nc, dir) {
  switch (dir) {
    case 'top':
      grid[cr][cc].top = false;
      grid[nr][nc].bottom = false;
      break;
    case 'right':
      grid[cr][cc].right = false;
      grid[nr][nc].left = false;
      break;
    case 'bottom':
      grid[cr][cc].bottom = false;
      grid[nr][nc].top = false;
      break;
    case 'left':
      grid[cr][cc].left = false;
      grid[nr][nc].right = false;
      break;
  }
}

export function solveMaze(grid, rows, cols) {
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  const path = [];

  function dfs(r, c) {
    if (r < 0 || r >= rows || c < 0 || c >= cols || visited[r][c]) return false;
    visited[r][c] = true;
    path.push([r, c]);

    if (r === rows - 1 && c === cols - 1) return true;

    const cell = grid[r][c];
    if (!cell.top && dfs(r - 1, c)) return true;
    if (!cell.right && dfs(r, c + 1)) return true;
    if (!cell.bottom && dfs(r + 1, c)) return true;
    if (!cell.left && dfs(r, c - 1)) return true;

    path.pop();
    return false;
  }

  dfs(0, 0);
  return path;
}