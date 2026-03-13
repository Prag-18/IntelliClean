import { createEmptyGrid } from "./gridUtils";

const toKey = ([row, col]) => `${row}-${col}`;

const applyProtectedCells = (grid, protectedCells) => {
  const protectedSet = new Set(
    protectedCells
      .filter((cell) => Array.isArray(cell) && cell.length === 2)
      .map(toKey)
  );

  return grid.map((row, rowIndex) =>
    row.map((value, colIndex) => {
      const key = `${rowIndex}-${colIndex}`;
      return protectedSet.has(key) ? 0 : value;
    })
  );
};

const createKitchenLayout = (rows, cols) => {
  const grid = createEmptyGrid(rows, cols);
  const midRow = Math.floor(rows * 0.35);
  const midCol = Math.floor(cols * 0.55);

  for (let col = 2; col < cols - 2; col += 1) {
    if (col === Math.floor(cols / 2)) {
      continue;
    }
    grid[midRow][col] = 1;
  }

  for (let row = 1; row < rows - 1; row += 1) {
    if (row >= midRow - 1 && row <= midRow + 1) {
      continue;
    }
    grid[row][midCol] = 1;
  }

  return grid;
};

const createLivingRoomLayout = (rows, cols) => {
  const grid = createEmptyGrid(rows, cols);
  const left = Math.floor(cols * 0.2);
  const right = Math.floor(cols * 0.75);
  const top = Math.floor(rows * 0.2);
  const bottom = Math.floor(rows * 0.75);

  for (let col = left; col <= right; col += 1) {
    if (col === Math.floor((left + right) / 2)) {
      continue;
    }
    grid[top][col] = 1;
    grid[bottom][col] = 1;
  }

  for (let row = top; row <= bottom; row += 1) {
    if (row === Math.floor((top + bottom) / 2)) {
      continue;
    }
    grid[row][left] = 1;
    grid[row][right] = 1;
  }

  return grid;
};

const createCorridorLayout = (rows, cols) => {
  const grid = createEmptyGrid(rows, cols);
  const laneA = Math.floor(cols * 0.3);
  const laneB = Math.floor(cols * 0.65);

  for (let row = 0; row < rows; row += 1) {
    if (row % 5 === 2) {
      continue;
    }
    grid[row][laneA] = 1;
    grid[row][laneB] = 1;
  }

  for (let col = 1; col < cols - 1; col += 1) {
    if (col % 6 === 3) {
      grid[Math.floor(rows * 0.5)][col] = 1;
    }
  }

  return grid;
};

const LAYOUT_BUILDERS = [
  createKitchenLayout,
  createLivingRoomLayout,
  createCorridorLayout,
];

/**
 * Return a random predefined house-like obstacle layout.
 */
export const getRandomHouseLayout = (
  rows = 20,
  cols = 20,
  protectedCells = []
) => {
  const builder =
    LAYOUT_BUILDERS[Math.floor(Math.random() * LAYOUT_BUILDERS.length)];
  const layout = builder(rows, cols);
  return applyProtectedCells(layout, protectedCells);
};
