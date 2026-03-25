import ControlPanel from "./components/ControlPanel";
import Grid from "./components/Grid";
import Legend from "./components/Legend";
import StatsPanel from "./components/StatsPanel";
import { useSimulation } from "./hooks/useSimulation";

function App() {
  const {
    grid,
    robotState,
    goalPosition,
    simulationMode,
    visitedSet,
    pathSet,
    cleaningSet,
    isRunning,
        isLoading,
    handleCellClick,
    statusMessage,
    stats,
    editMode,
    isPaused,
    animationSpeed,
    selectedAlgorithm,
    handleModeChange,
    setSelectedAlgorithm,
    setEditMode,
    handleGenerateMaze,
    handleLoadHouseLayout,
    handlePlaceRandomDirt,
    handleClearDirt,
    handlePauseSimulation,
    handleResetGrid,
    setAnimationSpeed,
    handleStartSimulation,
  } = useSimulation();

  return (
    <div className="app-shell">
      <header className="hero">
        <h1>IntelliClean</h1>
        <p className="hero-kicker">SMART CLEANING ROBOT USING AI PATHFINDING</p>
        <p>
          Build the floor layout, choose maze or cleaning mode, then watch the
          vacuum agent navigate around obstacles.
        </p>
      </header>

      <main className="layout">
        <section className="grid-section">
          <Grid
            grid={grid}
            robotState={robotState}
            goalPosition={simulationMode === "maze" ? goalPosition : null}
            visitedSet={visitedSet}
            pathSet={pathSet}
            cleaningSet={cleaningSet}
            isLocked={isRunning}
            onCellClick={handleCellClick}
          />
          <p className="status-line">{isLoading ? "Loading..." : statusMessage}</p>
        </section>

        <aside className="sidebar">
          <ControlPanel
            simulationMode={simulationMode}
            onModeChange={handleModeChange}
            editMode={editMode}
            isPaused={isPaused}
            isRunning={isRunning}
            animationSpeed={animationSpeed}
            onAlgorithmChange={setSelectedAlgorithm}
            onEditModeChange={setEditMode}
            onGenerateMaze={handleGenerateMaze}
            onLoadHouseLayout={handleLoadHouseLayout}
            onPlaceRandomDirt={handlePlaceRandomDirt}
            onClearDirt={handleClearDirt}
            onPauseSimulation={handlePauseSimulation}
            onResetGrid={handleResetGrid}
            onSpeedChange={setAnimationSpeed}
            onStartSimulation={handleStartSimulation}
            selectedAlgorithm={selectedAlgorithm}
          />
          <StatsPanel stats={stats} />
          <Legend />
        </aside>
      </main>
    </div>
  );
}

export default App;
