"use client";

import { useEffect, useMemo, useState } from "react";
import { Cell, createGrid, keyOf, Position } from "@/lib/grid";
import { PATHFINDERS, PathfinderKey, PathResult } from "@/lib/pathfinding";
import { recursiveBacktracker } from "@/lib/maze";

const ROWS = 15;
const COLS = 29;
const START: Position = { row: 1, col: 1 };
const GOAL: Position = { row: ROWS - 2, col: COLS - 2 };
const SPEED_MS = 12;

function freshGrid() {
  return createGrid(ROWS, COLS);
}

export default function PathfindingPage() {
  const [grid, setGrid] = useState<Cell[][]>(freshGrid);
  const [algo, setAlgo] = useState<PathfinderKey>("astar");
  const [result, setResult] = useState<PathResult | null>(null);
  const [step, setStep] = useState(0);

  const total = result ? result.visited.length + result.path.length : 0;
  const running = result !== null && step < total;

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => setStep((s) => s + 1), SPEED_MS);
    return () => clearTimeout(id);
  }, [running, step]);

  const { visitedKeys, pathKeys } = useMemo(() => {
    if (!result) return { visitedKeys: new Set<string>(), pathKeys: new Set<string>() };
    const v = new Set(result.visited.slice(0, Math.min(step, result.visited.length)).map(keyOf));
    const pathProgress = Math.max(0, step - result.visited.length);
    const p = new Set(result.path.slice(0, pathProgress).map(keyOf));
    return { visitedKeys: v, pathKeys: p };
  }, [result, step]);

  function classFor(cell: Cell): string {
    const k = keyOf(cell);
    if (k === keyOf(START)) return "cell start";
    if (k === keyOf(GOAL)) return "cell goal";
    if (cell.kind === "wall") return "cell wall";
    if (pathKeys.has(k)) return "cell path";
    if (visitedKeys.has(k)) return "cell visited";
    return "cell";
  }

  function toggleWall(cell: Cell) {
    if (running) return;
    if (keyOf(cell) === keyOf(START) || keyOf(cell) === keyOf(GOAL)) return;
    setResult(null);
    setStep(0);
    setGrid((g) =>
      g.map((row) =>
        row.map((c) =>
          c.row === cell.row && c.col === cell.col
            ? { ...c, kind: c.kind === "wall" ? "empty" : "wall" }
            : c,
        ),
      ),
    );
  }

  function visualize() {
    const r = PATHFINDERS[algo].fn(grid, START, GOAL);
    setResult(r);
    setStep(0);
  }

  function makeMaze() {
    const maze = recursiveBacktracker(ROWS, COLS);
    maze[START.row][START.col].kind = "empty";
    maze[GOAL.row][GOAL.col].kind = "empty";
    setResult(null);
    setStep(0);
    setGrid(maze);
  }

  function clearAll() {
    setResult(null);
    setStep(0);
    setGrid(freshGrid());
  }

  const pathLen = result?.found ? result.path.length : 0;

  return (
    <section>
      <h1>Pathfinding</h1>
      <p className="lede">
        Click cells to draw walls. Pick an algorithm and watch it expand toward the goal — the blue
        wash is the visit order, the gold line is the final path.
      </p>

      <div className="controls">
        <select value={algo} onChange={(e) => setAlgo(e.target.value as PathfinderKey)} disabled={running}>
          {Object.entries(PATHFINDERS).map(([key, { label, weighted }]) => (
            <option key={key} value={key}>
              {label}
              {weighted ? " (weighted)" : ""}
            </option>
          ))}
        </select>
        <button onClick={visualize} disabled={running}>
          Visualize
        </button>
        <button onClick={makeMaze} disabled={running}>
          Generate maze
        </button>
        <button onClick={clearAll} disabled={running}>
          Clear
        </button>
        <span className="stat">
          {result ? (result.found ? `path length ${pathLen}, visited ${result.visited.length}` : "no path") : ""}
        </span>
      </div>

      <div className="grid" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
        {grid.flat().map((cell) => (
          <div key={keyOf(cell)} className={classFor(cell)} onClick={() => toggleWall(cell)} />
        ))}
      </div>
    </section>
  );
}
