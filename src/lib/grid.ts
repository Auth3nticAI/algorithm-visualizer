// Grid model shared by the pathfinding algorithms and the UI.

export interface Position {
  row: number;
  col: number;
}

export type CellKind = "empty" | "wall";

export interface Cell {
  row: number;
  col: number;
  kind: CellKind;
  weight: number; // movement cost to enter (>=1); lets Dijkstra/A* differ from BFS
}

export type Grid = Cell[][];

export function createGrid(rows: number, cols: number): Grid {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col): Cell => ({ row, col, kind: "empty", weight: 1 })),
  );
}

export function keyOf(p: Position): string {
  return `${p.row},${p.col}`;
}

export function inBounds(grid: Grid, p: Position): boolean {
  return p.row >= 0 && p.row < grid.length && p.col >= 0 && p.col < grid[0].length;
}

// 4-directional neighbors that are in-bounds and not walls.
export function neighbors(grid: Grid, p: Position): Position[] {
  const deltas = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];
  const out: Position[] = [];
  for (const d of deltas) {
    const next = { row: p.row + d.row, col: p.col + d.col };
    if (inBounds(grid, next) && grid[next.row][next.col].kind !== "wall") {
      out.push(next);
    }
  }
  return out;
}

export function manhattan(a: Position, b: Position): number {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}
