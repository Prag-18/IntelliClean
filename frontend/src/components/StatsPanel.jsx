import React from "react";

function StatsPanel({ stats }) {
  return (
    <section className="panel" aria-label="Simulation Statistics">
      <h2>Stats</h2>
      {/* Backend metrics are shown here after each pathfinding request. */}
      <ul className="stats-list">
        <li>
          <span>Mode</span>
          <strong>{stats.mode}</strong>
        </li>
        <li>
          <span>Algorithm</span>
          <strong>{stats.algorithm}</strong>
        </li>
        <li>
          <span>Status</span>
          <strong>{stats.status}</strong>
        </li>
        <li>
          <span>Nodes Explored</span>
          <strong>{stats.nodesExplored}</strong>
        </li>
        <li>
          <span>Path Length</span>
          <strong>{stats.pathLength}</strong>
        </li>
        <li>
          <span>Cleaned Cells</span>
          <strong>{stats.cleanedCells}</strong>
        </li>
        <li>
          <span>Path Segments</span>
          <strong>{stats.segments}</strong>
        </li>
        <li>
          <span>Execution Time</span>
          <strong>{Number(stats.time).toFixed(6)} s</strong>
        </li>
      </ul>
    </section>
  );
}

export default StatsPanel;
