import React from "react";

const legendItems = [
  { className: "legend-robot", label: "Robot" },
  { className: "legend-dirt", label: "Dirt" },
  { className: "legend-wall", label: "Wall" },
  { className: "legend-goal", label: "Goal (Maze)" },
  { className: "legend-visited", label: "Visited" },
  { className: "legend-path", label: "Path" },
];

function Legend() {
  return (
    <section className="panel" aria-label="Legend">
      <h2>Legend</h2>
      {/* Color guide for grid entities and overlays. */}
      <ul className="legend-list">
        {legendItems.map((item) => (
          <li key={item.label}>
            <span className={`legend-swatch ${item.className}`} />
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Legend;
