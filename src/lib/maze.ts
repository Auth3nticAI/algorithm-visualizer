// Maze generation via recursive backtracker (randomized DFS).
// Carves passages on a grid where every cell starts as a wall.
//
// The generator takes an injected RNG so tests can pass a deterministic source
// (Math.random is the default in the app).

import { Grid, Position, createGrid, inBounds } from "./grid";

export function recursiveBacktracker(
  rows: number,
  cols: number,
  rng: () => number = Math.random,
): Grid {
  const grid = createGrid(rows, cols);
  for (const row of grid) for (const cell of row) cell.kind = "wall";

  const start: Position = { row: 0, col: 0 };
  grid[0][0].kind = "empty";
  const stack: Position[] = [start];

  // Step two cells at a time so the cell between can become the passage wall-break.
  const steps = [
    { row: -2, col: 0 },
    { row: 2, col: 0 },
    { row: 0, col: -2 },
    { row: 0, col: 2 },
  ];

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const candidates: Position[] = [];
    for (const s of steps) {
      const next = { row: current.row + s.row, col: current.col + s.col };
      if (inBounds(grid, next) && grid[next.row][next.col].kind === "wall") {
        candidates.push(next);
      }
    }
    if (candidates.length === 0) {
      stack.pop();
      continue;
    }
    const next = candidates[Math.floor(rng() * candidates.length)];
    // knock down the wall between current and next
    const between = {
      row: (current.row + next.row) >> 1,
      col: (current.col + next.col) >> 1,
    };
    grid[between.row][between.col].kind = "empty";
    grid[next.row][next.col].kind = "empty";
    stack.push(next);
  }
  return grid;
}
