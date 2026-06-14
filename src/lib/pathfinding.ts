// Pathfinding algorithms over the Grid. Each returns the order cells were
// visited (for animation) and the reconstructed shortest/located path.

import { Grid, Position, keyOf, manhattan, neighbors } from "./grid";
import { MinHeap } from "./heap";

export interface PathResult {
  visited: Position[]; // expansion order, for the animation
  path: Position[]; // start -> goal, empty if unreachable
  found: boolean;
}

function reconstruct(cameFrom: Map<string, Position>, goal: Position): Position[] {
  const path: Position[] = [];
  let current: Position | undefined = goal;
  while (current) {
    path.unshift(current);
    current = cameFrom.get(keyOf(current));
  }
  return path;
}

export function bfs(grid: Grid, start: Position, goal: Position): PathResult {
  const visited: Position[] = [];
  const seen = new Set<string>([keyOf(start)]);
  const cameFrom = new Map<string, Position>();
  const queue: Position[] = [start];

  while (queue.length > 0) {
    const current = queue.shift() as Position;
    visited.push(current);
    if (keyOf(current) === keyOf(goal)) {
      return { visited, path: reconstruct(cameFrom, goal), found: true };
    }
    for (const next of neighbors(grid, current)) {
      if (!seen.has(keyOf(next))) {
        seen.add(keyOf(next));
        cameFrom.set(keyOf(next), current);
        queue.push(next);
      }
    }
  }
  return { visited, path: [], found: false };
}

export function dfs(grid: Grid, start: Position, goal: Position): PathResult {
  const visited: Position[] = [];
  const seen = new Set<string>();
  const cameFrom = new Map<string, Position>();
  const stack: Position[] = [start];

  while (stack.length > 0) {
    const current = stack.pop() as Position;
    if (seen.has(keyOf(current))) continue;
    seen.add(keyOf(current));
    visited.push(current);
    if (keyOf(current) === keyOf(goal)) {
      return { visited, path: reconstruct(cameFrom, goal), found: true };
    }
    for (const next of neighbors(grid, current)) {
      if (!seen.has(keyOf(next))) {
        if (!cameFrom.has(keyOf(next))) cameFrom.set(keyOf(next), current);
        stack.push(next);
      }
    }
  }
  return { visited, path: [], found: false };
}

interface FrontierNode {
  pos: Position;
  priority: number;
}

// Uniform-cost search (Dijkstra) and A* share this driver; A* adds a heuristic.
function bestFirst(
  grid: Grid,
  start: Position,
  goal: Position,
  heuristic: (p: Position) => number,
): PathResult {
  const visited: Position[] = [];
  const cameFrom = new Map<string, Position>();
  const gScore = new Map<string, number>([[keyOf(start), 0]]);
  const settled = new Set<string>();
  const frontier = new MinHeap<FrontierNode>((n) => n.priority);
  frontier.push({ pos: start, priority: heuristic(start) });

  while (!frontier.isEmpty()) {
    const current = (frontier.pop() as FrontierNode).pos;
    const ck = keyOf(current);
    if (settled.has(ck)) continue;
    settled.add(ck);
    visited.push(current);
    if (ck === keyOf(goal)) {
      return { visited, path: reconstruct(cameFrom, goal), found: true };
    }
    for (const next of neighbors(grid, current)) {
      const tentative = (gScore.get(ck) as number) + grid[next.row][next.col].weight;
      const nk = keyOf(next);
      if (tentative < (gScore.get(nk) ?? Infinity)) {
        gScore.set(nk, tentative);
        cameFrom.set(nk, current);
        frontier.push({ pos: next, priority: tentative + heuristic(next) });
      }
    }
  }
  return { visited, path: [], found: false };
}

export function dijkstra(grid: Grid, start: Position, goal: Position): PathResult {
  return bestFirst(grid, start, goal, () => 0);
}

export function astar(grid: Grid, start: Position, goal: Position): PathResult {
  return bestFirst(grid, start, goal, (p) => manhattan(p, goal));
}

export const PATHFINDERS = {
  bfs: { label: "Breadth-First Search", fn: bfs, weighted: false },
  dfs: { label: "Depth-First Search", fn: dfs, weighted: false },
  dijkstra: { label: "Dijkstra", fn: dijkstra, weighted: true },
  astar: { label: "A*", fn: astar, weighted: true },
} as const;

export type PathfinderKey = keyof typeof PATHFINDERS;
