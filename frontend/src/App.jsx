import ControlPanel from "./components/ControlPanel";
import Grid from "./components/Grid";
import Legend from "./components/Legend";
import StatsPanel from "./components/StatsPanel";
import { useSimulation } from "./hooks/useSimulation";
import { uploadLayoutImage } from "./services/api";
import { generateRandomDirt } from "./utils/dirtGenerator";

function App() {
  const {
    grid,
    setGrid,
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
    setStatusMessage,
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

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) {
      return;
    }

    try {
      const data = await uploadLayoutImage(file);
      setGrid(generateRandomDirt(data.grid, 0.1));
      setStatusMessage("Layout loaded from image");
    } catch (error) {
      // Keep failure details in console for easier local debugging.
      console.error(error);
      setStatusMessage("Failed to load image");
    } finally {
      // Allow selecting the same file again without changing files.
      event.target.value = "";
    }
  };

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
            onImageUpload={handleImageUpload}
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
