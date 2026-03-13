export const createEmptyGrid = (rows, cols) => {
  // Build a rows x cols matrix filled with empty-floor cells.
  return Array.from({ length: rows }, () => Array(cols).fill(0));
};

export const resetGrid = (rows = 20, cols = 20) => {
  return createEmptyGrid(rows, cols);
};

export const findStart = (grid) => {
  for (let row = 0; row < grid.length; row += 1) {
    for (let col = 0; col < grid[row].length; col += 1) {
      if (grid[row][col] === 3) {
        return [row, col];
      }
    }
  }
  return null;
};

export const findGoal = (grid) => {
  for (let row = 0; row < grid.length; row += 1) {
    for (let col = 0; col < grid[row].length; col += 1) {
      if (grid[row][col] === 4) {
        return [row, col];
      }
    }
  }
  return null;
};

export const toMarkedGrid = (grid, start, goal) => {
  const nextGrid = grid.map((row) => [...row]);

  if (start) {
    nextGrid[start[0]][start[1]] = 3;
  }

  if (goal) {
    nextGrid[goal[0]][goal[1]] = 4;
  }

  return nextGrid;
};

export const generateMaze = (
  grid,
  start,
  goal,
  { wallProbability = 0.2, dirtProbability = 0.08 } = {}
) => {
  // Create random walls and dirt while keeping start/goal always walkable.
  const rows = grid.length;
  const cols = grid[0].length;

  const nextGrid = createEmptyGrid(rows, cols);

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const isStart = start && row === start[0] && col === start[1];
      const isGoal = goal && row === goal[0] && col === goal[1];

      if (isStart || isGoal) {
        continue;
      }

      const randomValue = Math.random();
      if (randomValue < wallProbability) {
        nextGrid[row][col] = 1;
      } else if (randomValue < wallProbability + dirtProbability) {
        nextGrid[row][col] = 2;
      }
    }
  }

  return nextGrid;
};
