import { useState, useRef, useEffect, useMemo } from "react";
import {
  createEmptyGrid,
  resetGrid,
  toMarkedGrid,
} from "../utils/gridUtils";
import {
  animatePath,
  animateRobot,
  animateVisitedNodes,
} from "../utils/animationEngine";
import { generateRandomMaze } from "../utils/mazeGenerator";
import { getRandomHouseLayout } from "../utils/houseLayouts";
import { generateRandomDirt } from "../utils/dirtGenerator";
import { fetchPathfind } from "../services/api";

const ROWS = 20;
const COLS = 20;
const DEFAULT_ROBOT = [0, 0];
const DEFAULT_GOAL = [19, 19];
const DEFAULT_MODE = "maze";
const DEFAULT_SPEED = 150;
const CLEAN_EFFECT_DURATION_MS = 320;
const RANDOM_DIRT_PROBABILITY = 0.15;

const createInitialState = () => resetGrid(ROWS, COLS);

const coordinateKey = (row, col) => `${row}-${col}`;

const removeDirtFromGrid = (sourceGrid) => {
  return sourceGrid.map((row) =>
    row.map((cellValue) => (cellValue === 2 ? 0 : cellValue))
  );
};

const getDirtCells = (sourceGrid) => {
  const dirtCells = [];

  for (let row = 0; row < sourceGrid.length; row += 1) {
    for (let col = 0; col < sourceGrid[row].length; col += 1) {
      if (sourceGrid[row][col] === 2) {
        dirtCells.push([row, col]);
      }
    }
  }

  return dirtCells;
};

const defaultStats = {
  mode: "-",
  algorithm: "-",
  status: "Idle",
  nodesExplored: 0,
  pathLength: 0,
  cleanedCells: 0,
  segments: 0,
  time: 0,
};

const createRobotState = ([row, col], direction = "right") => {
  return {
    row,
    col,
    direction,
    isMoving: false,
  };
};

export const useSimulation = () => {
  const [grid, setGrid] = useState(() => createInitialState());
  const [robotPosition, setRobotPosition] = useState(DEFAULT_ROBOT);
  const [robotState, setRobotState] = useState(() =>
    createRobotState(DEFAULT_ROBOT)
  );
  const [goalPosition, setGoalPosition] = useState(DEFAULT_GOAL);
  const [simulationMode, setSimulationMode] = useState(DEFAULT_MODE);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState("bfs");
  const [animationSpeed, setAnimationSpeed] = useState(DEFAULT_SPEED);
  const [editMode, setEditMode] = useState("wall");
  const [visitedNodes, setVisitedNodes] = useState([]);
  const [path, setPath] = useState([]);
  const [cleaningEffects, setCleaningEffects] = useState([]);
  const [stats, setStats] = useState(defaultStats);
  const [statusMessage, setStatusMessage] = useState("Ready to simulate.");
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const cancelRef = useRef(false);
  const pauseRef = useRef(false);
  const runIdRef = useRef(0);
  const gridRef = useRef(grid);
  const cleanTimersRef = useRef(new Map());

    const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    gridRef.current = grid;
  }, [grid]);

  useEffect(() => {
    // Keep visual robot aligned when user moves robot manually.
    setRobotState((previous) => ({
      row: robotPosition[0],
      col: robotPosition[1],
      direction: previous.direction,
      isMoving: false,
    }));
  }, [robotPosition]);

  useEffect(() => {
    return () => {
      cleanTimersRef.current.forEach((timeoutId) =>
        window.clearTimeout(timeoutId)
      );
      cleanTimersRef.current.clear();
    };
  }, []);

  const visitedSet = useMemo(() => {
    return new Set(visitedNodes.map(([row, col]) => coordinateKey(row, col)));
  }, [visitedNodes]);

  const pathSet = useMemo(() => {
    return new Set(path.map(([row, col]) => coordinateKey(row, col)));
  }, [path]);

  const cleaningSet = useMemo(() => {
    return new Set(cleaningEffects);
  }, [cleaningEffects]);

  const clearSearchLayers = () => {
    setVisitedNodes([]);
    setPath([]);
  };

  const isRunActive = (runId) => {
    return !cancelRef.current && runId === runIdRef.current;
  };

  const clearCleaningEffects = () => {
    cleanTimersRef.current.forEach((timeoutId) =>
      window.clearTimeout(timeoutId)
    );
    cleanTimersRef.current.clear();
    setCleaningEffects([]);
  };

  const triggerCleaningEffect = (row, col) => {
    const key = coordinateKey(row, col);

    setCleaningEffects((previous) => {
      if (previous.includes(key)) {
        return previous;
      }
      return [...previous, key];
    });

    const existingTimeout = cleanTimersRef.current.get(key);
    if (existingTimeout) {
      window.clearTimeout(existingTimeout);
    }

    const timeoutId = window.setTimeout(() => {
      setCleaningEffects((previous) =>
        previous.filter((cellKey) => cellKey !== key)
      );
      cleanTimersRef.current.delete(key);
    }, CLEAN_EFFECT_DURATION_MS);

    cleanTimersRef.current.set(key, timeoutId);
  };

  const cancelCurrentRun = () => {
    runIdRef.current += 1;
    cancelRef.current = true;
    pauseRef.current = false;
    setIsRunning(false);
    setIsPaused(false);
    setRobotState((previous) => ({
      ...previous,
      isMoving: false,
      row: robotPosition[0],
      col: robotPosition[1],
    }));
  };

  const handleModeChange = (nextMode) => {
    if (isRunning) {
      return;
    }

    setSimulationMode(nextMode);
    clearSearchLayers();
    clearCleaningEffects();

    if (nextMode === "maze") {
      setGrid((previousGrid) => removeDirtFromGrid(previousGrid));
      if (editMode === "dirt") {
        setEditMode("wall");
      }
    } else if (editMode === "goal") {
      // Cleaning mode should immediately allow dirt placement.
      setEditMode("dirt");
    }

    setStatusMessage(
      nextMode === "maze"
        ? "Maze mode selected. Dirt removed; maze mode uses walls only."
        : "Cleaning mode selected."
    );
  };

  const setSimulationStats = ({
    mode,
    status,
    nodesExplored,
    pathLength,
    cleanedCells,
    segments,
    time,
  }) => {
    setStats({
      mode: mode.toUpperCase(),
      algorithm: selectedAlgorithm.toUpperCase(),
      status,
      nodesExplored,
      pathLength,
      cleanedCells,
      segments,
      time,
    });
  };

  const markCellAsCleaned = (row, col) => {
    const isDirtTile = gridRef.current[row]?.[col] === 2;
    if (!isDirtTile) {
      return;
    }

    setGrid((previousGrid) => {
      if (previousGrid[row][col] !== 2) {
        return previousGrid;
      }

      const nextGrid = previousGrid.map((currentRow) => [...currentRow]);
      nextGrid[row][col] = 0;
      return nextGrid;
    });

    triggerCleaningEffect(row, col);
  };

  const animateSegment = async ({
    runId,
    visitedSegment,
    pathSegment,
    segmentLabel,
    controls,
    onRobotStep,
    showVisited = true,
    animatePathNodes = true,
  }) => {
    if (
      showVisited &&
      Array.isArray(visitedSegment) &&
      visitedSegment.length > 0
    ) {
      setStatusMessage(`${segmentLabel}: exploring nodes...`);
      const visitedDone = await animateVisitedNodes(
        visitedSegment,
        (coordinate) => {
          setVisitedNodes((previous) => [...previous, coordinate]);
        },
        animationSpeed,
        controls
      );

      if (!visitedDone || !isRunActive(runId)) {
        return false;
      }
    }

    setPath([]);

    if (!Array.isArray(pathSegment) || pathSegment.length === 0) {
      return true;
    }

    if (animatePathNodes) {
      setStatusMessage(`${segmentLabel}: highlighting path...`);
      const pathDone = await animatePath(
        pathSegment,
        (coordinate) => {
          setPath((previous) => [...previous, coordinate]);
        },
        animationSpeed,
        controls
      );

      if (!pathDone || !isRunActive(runId)) {
        return false;
      }
    } else {
      // Show the segment path immediately, then move right away.
      setPath([...pathSegment]);
    }

    setStatusMessage(`${segmentLabel}: moving robot...`);
    const robotDone = await animateRobot(
      pathSegment,
      {
        onFrame: (nextRobotState) => {
          setRobotState(nextRobotState);
        },
        onStepComplete: ([row, col]) => {
          setRobotPosition([row, col]);
          if (typeof onRobotStep === "function") {
            onRobotStep([row, col]);
          }
        },
      },
      animationSpeed,
      controls
    );

    return robotDone && isRunActive(runId);
  };

  const runMazeMode = async ({ runId, controls, start, goal, baseGrid }) => {
    const markedGrid = toMarkedGrid(baseGrid, start, goal);
    setIsLoading(true);
    const result = await fetchPathfind({
      grid: markedGrid,
      start,
      goal,
      algorithm: selectedAlgorithm,
    });
    setIsLoading(false);

    if (!isRunActive(runId)) {
      return false;
    }

    const nextVisited = Array.isArray(result.visited) ? result.visited : [];
    const nextPath = Array.isArray(result.path) ? result.path : [];
    const didAnimate = await animateSegment({
      runId,
      visitedSegment: nextVisited,
      pathSegment: nextPath,
      segmentLabel: "Maze mode",
      controls,
    });

    if (!didAnimate || !isRunActive(runId)) {
      return false;
    }

    const success = nextPath.length > 0;
    setSimulationStats({
      mode: "maze",
      status: success ? "Reached" : "Blocked",
      nodesExplored: result.nodes_explored || 0,
      pathLength: result.path_length || 0,
      cleanedCells: 0,
      segments: success ? 1 : 0,
      time: result.time || 0,
    });
    setStatusMessage(success ? "Goal reached" : "No path found");
    return true;
  };

  const runDFSCleaning = async ({
    runId,
    controls,
    initialRobot,
    initialGrid,
  }) => {
    const startedAt = performance.now();
    const rows = initialGrid.length;
    const cols = initialGrid[0].length;
    const workingGrid = initialGrid.map((row) => [...row]);

    const visited = new Set();
    const stack = [[...initialRobot]];

    const coordinateKeyForDFS = ([row, col]) => `${row}-${col}`;
    const pathTraversal = [];
    let cleanedCells = 0;

    setStatusMessage("DFS cleaning: traversing layout");

    while (stack.length > 0) {
      if (!isRunActive(runId)) {
        return false;
      }

      const current = stack.pop();
      const key = coordinateKeyForDFS(current);

      if (visited.has(key)) {
        continue;
      }

      visited.add(key);
      pathTraversal.push(current);

      const [row, col] = current;

      const neighbors = [
        [row, col + 1],
        [row + 1, col],
        [row, col - 1],
        [row - 1, col],
      ];

      for (let i = neighbors.length - 1; i >= 0; i -= 1) {
        const [nextRow, nextCol] = neighbors[i];

        if (
          nextRow >= 0 &&
          nextRow < rows &&
          nextCol >= 0 &&
          nextCol < cols &&
          workingGrid[nextRow][nextCol] !== 1
        ) {
          stack.push([nextRow, nextCol]);
        }
      }
    }

    for (let index = 1; index < pathTraversal.length; index += 1) {
      const segment = [pathTraversal[index - 1], pathTraversal[index]];
      const didAnimate = await animateSegment({
        runId,
        visitedSegment: [pathTraversal[index]],
        pathSegment: segment,
        segmentLabel: "DFS Cleaning",
        controls,
        showVisited: true,
        animatePathNodes: false,
        onRobotStep: ([row, col]) => {
          if (workingGrid[row][col] !== 2) {
            return;
          }

          workingGrid[row][col] = 0;
          cleanedCells += 1;

          setGrid((previousGrid) => {
            const nextGrid = previousGrid.map((gridRow) => [...gridRow]);
            nextGrid[row][col] = 0;
            return nextGrid;
          });

          triggerCleaningEffect(row, col);
        },
      });

      if (!didAnimate || !isRunActive(runId)) {
        return false;
      }

      await new Promise((resolve) => setTimeout(resolve, 50));
    }

    const remainingDirt = getDirtCells(workingGrid).length;
    const elapsedSeconds = (performance.now() - startedAt) / 1000;

    setSimulationStats({
      mode: "cleaning",
      status: remainingDirt === 0 ? "Completed" : "Partial",
      nodesExplored: pathTraversal.length,
      pathLength: Math.max(pathTraversal.length - 1, 0),
      cleanedCells,
      segments: Math.max(pathTraversal.length - 1, 0),
      time: elapsedSeconds,
    });

    setStatusMessage(
      remainingDirt === 0 ? "Room fully cleaned" : "Some dirt unreachable"
    );

    return true;
  };

  const runCleaningMode = async ({
    runId,
    controls,
    initialRobot,
    initialGrid,
  }) => {
    let robot = [...initialRobot];
    const workingGrid = initialGrid.map((row) => [...row]);

    let cleanedCells = 0;
    let segments = 0;
    let totalNodesExplored = 0;
    let totalPathLength = 0;
    let totalTime = 0;

    clearSearchLayers();

    if (selectedAlgorithm === "dfs") {
      return runDFSCleaning({
        runId,
        controls,
        initialRobot,
        initialGrid,
      });
    }

    while (true) {
      const dirtCells = getDirtCells(workingGrid);

      if (dirtCells.length === 0) {
        setSimulationStats({
          mode: "cleaning",
          status: "Completed",
          nodesExplored: totalNodesExplored,
          pathLength: totalPathLength,
          cleanedCells,
          segments,
          time: totalTime,
        });

        setStatusMessage("Room fully cleaned");
        return true;
      }

      setVisitedNodes([]);
      setPath([]);

      setStatusMessage(`Cleaning ${segments + 1}: selecting next dirt`);

      let bestTarget = null;
      let bestResult = null;
      let bestScore = Infinity;

      setIsLoading(true);
      try {
        for (const dirt of dirtCells) {
          if (!isRunActive(runId)) {
            return false;
          }

          const markedGrid = toMarkedGrid(workingGrid, robot, dirt);

          const candidateResult = await fetchPathfind({
            grid: markedGrid,
            start: robot,
            goal: dirt,
            algorithm: selectedAlgorithm,
          });

          if (!isRunActive(runId)) {
            return false;
          }

          const candidatePath = Array.isArray(candidateResult.path)
            ? candidateResult.path
            : [];
          if (candidatePath.length === 0) {
            continue;
          }

          const score =
            typeof candidateResult.path_length === "number"
              ? candidateResult.path_length
              : Math.max(candidatePath.length - 1, 0);

          if (score < bestScore) {
            bestScore = score;
            bestTarget = dirt;
            bestResult = candidateResult;
          }
        }
      } finally {
        setIsLoading(false);
      }

      if (!bestTarget || !bestResult) {
        setStatusMessage("Some dirt unreachable");
        return true;
      }

      const target = bestTarget;
      const result = bestResult;

      setStatusMessage(`Cleaning ${segments + 1}: moving to dirt`);

      const visited = result.visited || [];
      const path = result.path || [];

      if (path.length === 0) {
        setStatusMessage("Some dirt unreachable");
        return true;
      }

      segments++;

      const didAnimate = await animateSegment({
        runId,
        visitedSegment: visited,
        pathSegment: path,
        segmentLabel: `Cleaning ${segments}`,
        controls,
        showVisited: true,
        animatePathNodes: true,
      });

      if (!didAnimate) return false;

      // Clean the dirt after the animation is complete
      if (workingGrid[target[0]][target[1]] === 2) {
        workingGrid[target[0]][target[1]] = 0;
        cleanedCells++;
      }
      setGrid(workingGrid.map(row => [...row]));

      robot = target;
      setRobotPosition(robot);

      totalNodesExplored += result.nodes_explored || 0;
      totalPathLength += result.path_length || 0;
      totalTime += result.time || 0;
    }
  };
  const handleCellClick = (row, col) => {
    if (isRunning) {
      return;
    }

    clearSearchLayers();
    clearCleaningEffects();

    if (editMode === "wall") {
      if (
        (robotPosition &&
          row === robotPosition[0] &&
          col === robotPosition[1]) ||
        (simulationMode === "maze" &&
          goalPosition &&
          row === goalPosition[0] &&
          col === goalPosition[1])
      ) {
        return;
      }

      setGrid((previousGrid) => {
        const nextGrid = previousGrid.map((currentRow) => [...currentRow]);
        nextGrid[row][col] = nextGrid[row][col] === 1 ? 0 : 1;
        return nextGrid;
      });
      return;
    }

    if (editMode === "dirt") {
      if (simulationMode !== "cleaning") {
        return;
      }

      if (
        (robotPosition &&
          row === robotPosition[0] &&
          col === robotPosition[1]) ||
        (simulationMode === "maze" &&
          goalPosition &&
          row === goalPosition[0] &&
          col === goalPosition[1])
      ) {
        return;
      }

      setGrid((previousGrid) => {
        const nextGrid = previousGrid.map((currentRow) => [...currentRow]);
        nextGrid[row][col] = nextGrid[row][col] === 2 ? 0 : 2;
        return nextGrid;
      });
      return;
    }

    if (editMode === "robot") {
      if (
        simulationMode === "maze" &&
        goalPosition &&
        row === goalPosition[0] &&
        col === goalPosition[1]
      ) {
        return;
      }
      setRobotPosition([row, col]);
      return;
    }

    if (editMode === "goal") {
      if (simulationMode !== "maze") {
        return;
      }

      if (
        robotPosition &&
        row === robotPosition[0] &&
        col === robotPosition[1]
      ) {
        return;
      }
      setGoalPosition([row, col]);
    }
  };

  const handlePauseSimulation = () => {
    if (!isRunning) {
      return;
    }

    const nextPaused = !isPaused;
    pauseRef.current = nextPaused;
    setIsPaused(nextPaused);
    setStatusMessage(
      nextPaused ? "Simulation paused." : "Simulation resumed."
    );
  };

  const handleStartSimulation = async () => {
    if (isRunning) {
      return;
    }

    if (!robotPosition) {
      window.alert("Place the robot first");
      setStatusMessage("Please place the robot first.");
      return;
    }

    if (simulationMode === "maze" && !goalPosition) {
      window.alert("Place robot and goal first");
      setStatusMessage("Please place both a robot and a goal first.");
      return;
    }

    const start = [...robotPosition];
    const goal =
      simulationMode === "maze" && goalPosition ? [...goalPosition] : null;
    const baseGrid = grid.map((row) => [...row]);

    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    cancelRef.current = false;
    pauseRef.current = false;
    setIsRunning(true);
    setIsPaused(false);
    clearSearchLayers();
    clearCleaningEffects();
    setRobotState((previous) => ({
      row: robotPosition[0],
      col: robotPosition[1],
      direction: previous.direction,
      isMoving: false,
    }));
    setStats(defaultStats);
    setStatusMessage(
      simulationMode === "maze"
        ? `Running ${selectedAlgorithm.toUpperCase()} in maze mode...`
        : `Running ${selectedAlgorithm.toUpperCase()} in cleaning mode...`
    );

    try {
      const controls = { cancelRef, pauseRef };
      const didAnimate =
        simulationMode === "maze"
          ? await runMazeMode({
              runId,
              controls,
              start,
              goal,
              baseGrid,
            })
          : await runCleaningMode({
              runId,
              controls,
              initialRobot: start,
              initialGrid: baseGrid,
            });

      if (!didAnimate || !isRunActive(runId)) {
        return;
      }
    } catch (error) {
      const errorMessage =
        error?.response?.data?.detail ||
        error?.message ||
        "Unable to connect to backend.";
      setStatusMessage(`Simulation failed: ${errorMessage}`);
    } finally {
      if (runId === runIdRef.current) {
        setIsRunning(false);
        setIsPaused(false);
        cancelRef.current = false;
        pauseRef.current = false;
        setRobotState((previous) => ({
          ...previous,
          isMoving: false,
        }));
      }
    }
  };

  const handleResetGrid = () => {
    cancelCurrentRun();
    setGrid(createEmptyGrid(ROWS, COLS));
    setRobotPosition([...DEFAULT_ROBOT]);
    setRobotState(createRobotState(DEFAULT_ROBOT));
    setGoalPosition([...DEFAULT_GOAL]);
    setSimulationMode(DEFAULT_MODE);
    setSelectedAlgorithm("bfs");
    setAnimationSpeed(DEFAULT_SPEED);
    clearSearchLayers();
    clearCleaningEffects();
    setStats(defaultStats);
    setStatusMessage("Grid reset.");
  };

  const handleGenerateMaze = () => {
    if (isRunning) {
      return;
    }

    setGrid((previousGrid) =>
      generateRandomMaze(
        previousGrid,
        0.25,
        simulationMode === "maze"
          ? [robotPosition, goalPosition]
          : [robotPosition]
      )
    );

    clearSearchLayers();
    clearCleaningEffects();
    setStatusMessage("Random maze generated.");
  };

  const handleLoadHouseLayout = () => {
    if (isRunning) {
      return;
    }

    setGrid((previousGrid) =>
      getRandomHouseLayout(
        previousGrid.length,
        previousGrid[0].length,
        simulationMode === "maze"
          ? [robotPosition, goalPosition]
          : [robotPosition]
      )
    );

    clearSearchLayers();
    clearCleaningEffects();
    setStatusMessage("House layout loaded.");
  };

  const handlePlaceRandomDirt = () => {
    if (isRunning || simulationMode !== "cleaning") {
      return;
    }

    setGrid((previousGrid) =>
      generateRandomDirt(previousGrid, RANDOM_DIRT_PROBABILITY, [
        robotPosition,
      ])
    );

    clearSearchLayers();
    clearCleaningEffects();
    setStatusMessage("Random dirt placed.");
  };

  const handleClearDirt = () => {
    if (isRunning || simulationMode !== "cleaning") {
      return;
    }

    setGrid((previousGrid) => removeDirtFromGrid(previousGrid));
    clearSearchLayers();
    clearCleaningEffects();
    setStatusMessage("Dirt cleared.");
  };

  return {
    grid,
    setGrid,
    robotState,
    setRobotPosition,
    goalPosition,
    simulationMode,
    setSimulationMode,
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
  };
};
