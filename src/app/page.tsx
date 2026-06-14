import Link from "next/link";

export default function Home() {
  return (
    <section className="hero">
      <h1>Algorithm Visualizer</h1>
      <p className="lede">
        Watch the classics actually run. The algorithms are implemented from scratch in TypeScript
        (including the binary-heap priority queue), unit-tested, and animated here step by step.
      </p>
      <div className="cards">
        <Link href="/pathfinding" className="card">
          <h2>Pathfinding →</h2>
          <p>BFS, DFS, Dijkstra, and A* on a grid you can draw walls on. Generate a maze and watch each search expand.</p>
        </Link>
        <Link href="/sorting" className="card">
          <h2>Sorting →</h2>
          <p>Bubble, insertion, selection, quicksort, merge, and heap sort — animated, with live comparison and swap counts.</p>
        </Link>
      </div>
      <p className="foot">
        Source + complexity notes on{" "}
        <a href="https://github.com/Auth3nticAI/algorithm-visualizer" target="_blank" rel="noreferrer">
          GitHub
        </a>
        .
      </p>
    </section>
  );
}
