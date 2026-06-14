import { describe, expect, it } from "vitest";
import { MinHeap } from "../heap";
import { createGrid, keyOf, neighbors, Position } from "../grid";
import { astar, bfs, dfs, dijkstra, PATHFINDERS } from "../pathfinding";
import { SORTERS } from "../sorting";
import { recursiveBacktracker } from "../maze";

// deterministic RNG so maze tests are reproducible
function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

describe("MinHeap", () => {
  it("pops items in ascending priority order", () => {
    const h = new MinHeap<number>((n) => n);
    const input = [5, 3, 8, 1, 9, 2, 7, 0, 4, 6];
    input.forEach((n) => h.push(n));
    const out: number[] = [];
    while (!h.isEmpty()) out.push(h.pop() as number);
    expect(out).toEqual([...input].sort((a, b) => a - b));
  });

  it("returns undefined when empty", () => {
    expect(new MinHeap<number>((n) => n).pop()).toBeUndefined();
  });
});

describe("grid", () => {
  it("neighbors are in-bounds and exclude walls", () => {
    const grid = createGrid(3, 3);
    grid[0][1].kind = "wall";
    const ns = neighbors(grid, { row: 0, col: 0 }).map(keyOf);
    expect(ns).toEqual(["1,0"]); // (0,1) is a wall, (-1,0)/(0,-1) out of bounds
  });
});

const START: Position = { row: 0, col: 0 };

describe("pathfinding", () => {
  it("BFS finds the shortest path on an open grid", () => {
    const grid = createGrid(5, 5);
    const goal = { row: 4, col: 4 };
    const r = bfs(grid, START, goal);
    expect(r.found).toBe(true);
    // shortest path has manhattan(start,goal)+1 cells
    expect(r.path.length).toBe(9);
    expect(r.path[0]).toEqual(START);
    expect(r.path[r.path.length - 1]).toEqual(goal);
  });

  it("all algorithms reach the goal and return start->goal paths", () => {
    const grid = createGrid(6, 6);
    const goal = { row: 5, col: 5 };
    for (const { fn } of Object.values(PATHFINDERS)) {
      const r = fn(grid, START, goal);
      expect(r.found).toBe(true);
      expect(r.path[0]).toEqual(START);
      expect(r.path.at(-1)).toEqual(goal);
    }
  });

  it("BFS, Dijkstra and A* agree on optimal path length (unweighted)", () => {
    const grid = createGrid(7, 7);
    const goal = { row: 6, col: 3 };
    const len = (r: { path: Position[] }) => r.path.length;
    expect(len(dijkstra(grid, START, goal))).toBe(len(bfs(grid, START, goal)));
    expect(len(astar(grid, START, goal))).toBe(len(bfs(grid, START, goal)));
  });

  it("returns found=false when the goal is walled off", () => {
    const grid = createGrid(3, 3);
    const goal = { row: 0, col: 2 };
    grid[0][1].kind = "wall";
    grid[1][1].kind = "wall";
    grid[1][2].kind = "wall";
    const r = bfs(grid, START, goal);
    expect(r.found).toBe(false);
    expect(r.path).toEqual([]);
  });

  it("Dijkstra routes around a high-cost cell using the cell weights", () => {
    // 3 rows so there's a detour available around an expensive top-middle cell.
    const grid = createGrid(3, 5);
    grid[0][2].weight = 99; // expensive top-middle cell
    const dj = dijkstra(grid, START, { row: 0, col: 4 });
    expect(dj.found).toBe(true);
    // the optimal route should avoid the expensive (0,2) cell
    expect(dj.path.some((p) => p.row === 0 && p.col === 2)).toBe(false);
  });

  it("DFS finds a valid (not necessarily shortest) path", () => {
    const grid = createGrid(5, 5);
    const goal = { row: 4, col: 4 };
    const r = dfs(grid, START, goal);
    expect(r.found).toBe(true);
    expect(r.path[0]).toEqual(START);
    expect(r.path.at(-1)).toEqual(goal);
  });
});

describe("sorting", () => {
  const cases: number[][] = [
    [],
    [1],
    [2, 1],
    [5, 3, 8, 1, 9, 2, 7, 0, 4, 6],
    [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
    [3, 3, 1, 2, 3, 1, 2],
  ];

  for (const [key, sorter] of Object.entries(SORTERS)) {
    it(`${key} sorts correctly across inputs`, () => {
      for (const input of cases) {
        const expected = [...input].sort((a, b) => a - b);
        const result = sorter.fn(input);
        expect(result.sorted).toEqual(expected);
        if (input.length > 1) expect(result.comparisons).toBeGreaterThan(0);
        // the original input must not be mutated
        expect(input).not.toBe(result.sorted);
      }
    });
  }
});

describe("maze generation", () => {
  it("produces a fully-connected maze with walls", () => {
    const rng = lcg(42);
    const grid = recursiveBacktracker(11, 11, rng);
    expect(grid[0][0].kind).toBe("empty");

    // count walls and empties
    let walls = 0;
    const empties: Position[] = [];
    for (const row of grid)
      for (const cell of row) {
        if (cell.kind === "wall") walls++;
        else empties.push({ row: cell.row, col: cell.col });
      }
    expect(walls).toBeGreaterThan(0);

    // every empty cell must be reachable from (0,0)
    const seen = new Set<string>([keyOf({ row: 0, col: 0 })]);
    const queue: Position[] = [{ row: 0, col: 0 }];
    while (queue.length) {
      const cur = queue.shift() as Position;
      for (const n of neighbors(grid, cur)) {
        if (!seen.has(keyOf(n))) {
          seen.add(keyOf(n));
          queue.push(n);
        }
      }
    }
    expect(seen.size).toBe(empties.length);
  });
});
