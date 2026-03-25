import React from "react";

const editModes = [
  { id: "wall", label: "Place Wall" },
  { id: "dirt", label: "Place Dirt" },
  { id: "robot", label: "Place Robot" },
  { id: "goal", label: "Place Goal" },
];

const simulationModes = [
  { id: "maze", label: "Maze Mode" },
  { id: "cleaning", label: "Cleaning Mode" },
];

const SPEED_PRESETS = [
  { label: "Slow", delay: 300 },
  { label: "Normal", delay: 150 },
  { label: "Fast", delay: 70 },
];

function ControlPanel({
  simulationMode,
  onModeChange,
  selectedAlgorithm,
  onAlgorithmChange,
  editMode,
  onEditModeChange,
  animationSpeed,
  onSpeedChange,
  onPauseSimulation,
  onStartSimulation,
  onResetGrid,
  onGenerateMaze,
  onLoadHouseLayout,
  onPlaceRandomDirt,
  onClearDirt,
  onImageUpload,
  isRunning,
  isPaused,
}) {
  const availableEditModes =
    simulationMode === "maze"
      ? editModes.filter((mode) => mode.id !== "dirt")
      : editModes.filter((mode) => mode.id !== "goal");

  const currentSpeedIndex = Math.max(
    0,
    SPEED_PRESETS.findIndex((speed) => speed.delay === animationSpeed)
  );

  const currentSpeedLabel = SPEED_PRESETS[currentSpeedIndex]?.label || "Normal";

  return (
    <section className="panel" aria-label="Control Panel">
      <h2>Control Panel</h2>

      <label className="field-label" htmlFor="mode-select">
        Simulation Mode
      </label>
      <select
        id="mode-select"
        value={simulationMode}
        onChange={(event) => onModeChange(event.target.value)}
        disabled={isRunning}
      >
        {simulationModes.map((mode) => (
          <option key={mode.id} value={mode.id}>
            {mode.label}
          </option>
        ))}
      </select>

      <label className="field-label" htmlFor="algorithm-select">
        Algorithm
      </label>
      <select
        id="algorithm-select"
        value={selectedAlgorithm}
        onChange={(event) => onAlgorithmChange(event.target.value)}
        disabled={isRunning}
      >
        <option value="bfs">BFS</option>
        <option value="dfs">DFS</option>
        <option value="astar">A*</option>
        <option value="greedy">Greedy</option>
      </select>

      <div className="mode-group">
        <p className="field-label">Edit Mode</p>
        {/* Editing mode controls how click events modify the grid cells. */}
        <div className="mode-buttons">
          {availableEditModes.map((mode) => (
            <button
              key={mode.id}
              type="button"
              className={`mode-btn ${editMode === mode.id ? "active" : ""}`}
              onClick={() => onEditModeChange(mode.id)}
              disabled={isRunning}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      <div className="speed-group">
        <label className="field-label" htmlFor="speed-slider">
          Animation Speed
        </label>
        <input
          id="speed-slider"
          type="range"
          min="0"
          max="2"
          step="1"
          value={currentSpeedIndex}
          onChange={(event) => {
            const index = Number(event.target.value);
            onSpeedChange(SPEED_PRESETS[index].delay);
          }}
          disabled={isRunning}
        />
        <p className="speed-readout">{currentSpeedLabel} ({animationSpeed} ms)</p>
      </div>

      <div className="action-buttons">
        <button
          type="button"
          className="primary-btn"
          onClick={onStartSimulation}
          disabled={isRunning}
        >
          Start Simulation
        </button>
        <button
          type="button"
          className="secondary-btn"
          onClick={onPauseSimulation}
          disabled={!isRunning}
        >
          {isPaused ? "Resume" : "Pause"}
        </button>
        <button
          type="button"
          className="secondary-btn"
          onClick={onResetGrid}
        >
          Reset Grid
        </button>
        <button
          type="button"
          className="secondary-btn"
          onClick={onGenerateMaze}
          disabled={isRunning}
        >
          Generate Maze
        </button>
        <button
          type="button"
          className="secondary-btn"
          onClick={onLoadHouseLayout}
          disabled={isRunning}
        >
          Load House Layout
        </button>
        <button
          type="button"
          className="secondary-btn"
          onClick={onPlaceRandomDirt}
          disabled={isRunning || simulationMode !== "cleaning"}
        >
          Place Random Dirt
        </button>
        <button
          type="button"
          className="secondary-btn"
          onClick={onClearDirt}
          disabled={isRunning || simulationMode !== "cleaning"}
        >
          Clear Dirt
        </button>
      </div>

      <label className="field-label" htmlFor="layout-upload">
        Upload Layout
      </label>
      <input
        id="layout-upload"
        type="file"
        accept="image/*"
        onChange={onImageUpload}
        disabled={isRunning}
      />
    </section>
  );
}

export default ControlPanel;
