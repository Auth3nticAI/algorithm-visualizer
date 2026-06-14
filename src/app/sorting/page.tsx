"use client";

import { useEffect, useMemo, useState } from "react";
import { SORTERS, SorterKey, SortResult } from "@/lib/sorting";

const SIZE = 40;
const SPEED_MS = 16;

function randomArray(n: number): number[] {
  // Visual only; Math.random is fine here (not in a workflow script).
  return Array.from({ length: n }, () => 5 + Math.floor(Math.random() * 95));
}

export default function SortingPage() {
  const [data, setData] = useState<number[]>(() => randomArray(SIZE));
  const [algo, setAlgo] = useState<SorterKey>("quick");
  const [result, setResult] = useState<SortResult | null>(null);
  const [frame, setFrame] = useState(0);

  const running = result !== null && frame < result.frames.length - 1;

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => setFrame((f) => f + 1), SPEED_MS);
    return () => clearTimeout(id);
  }, [running, frame]);

  const current = useMemo(() => {
    if (!result) return { array: data, active: [] as number[] };
    return result.frames[Math.min(frame, result.frames.length - 1)];
  }, [result, frame, data]);

  function run() {
    const r = SORTERS[algo].fn(data);
    setResult(r);
    setFrame(0);
  }

  function shuffle() {
    setResult(null);
    setFrame(0);
    setData(randomArray(SIZE));
  }

  const activeSet = new Set(current.active);

  return (
    <section>
      <h1>Sorting</h1>
      <p className="lede">
        Each bar is a value. Highlighted bars are the indices the algorithm is currently comparing or
        writing. Comparison and swap counts are tallied live.
      </p>

      <div className="controls">
        <select value={algo} onChange={(e) => setAlgo(e.target.value as SorterKey)} disabled={running}>
          {Object.entries(SORTERS).map(([key, { label, complexity }]) => (
            <option key={key} value={key}>
              {label} — {complexity}
            </option>
          ))}
        </select>
        <button onClick={run} disabled={running}>
          Sort
        </button>
        <button onClick={shuffle} disabled={running}>
          Shuffle
        </button>
        <span className="stat">
          {result ? `comparisons ${result.comparisons}, swaps ${result.swaps}` : ""}
        </span>
      </div>

      <div className="bars">
        {current.array.map((value, i) => (
          <div
            key={i}
            className={activeSet.has(i) ? "bar active" : "bar"}
            style={{ height: `${value}%` }}
          />
        ))}
      </div>
    </section>
  );
}
