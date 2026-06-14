import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Algorithm Visualizer",
  description: "Interactive pathfinding and sorting visualizations — BFS, DFS, Dijkstra, A*, and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link href="/" className="brand">
            algo·viz
          </Link>
          <nav>
            <Link href="/pathfinding">Pathfinding</Link>
            <Link href="/sorting">Sorting</Link>
            <a href="https://github.com/Auth3nticAI/algorithm-visualizer" target="_blank" rel="noreferrer">
              GitHub
            </a>
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
