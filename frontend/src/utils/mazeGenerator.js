/**
 * Create a randomized wall map without mutating the source grid.
 * 0 = empty, 1 = wall
 */
export const generateRandomMaze = (
  grid,
  wallProbability = 0.25,
  protectedCells = []
) => {
  const protectedSet = new Set(
    protectedCells
      .filter((cell) => Array.isArray(cell) && cell.length === 2)
      .map(([row, col]) => `${row}-${col}`)
  );

  return grid.map((row, rowIndex) =>
    row.map((_, colIndex) => {
      const key = `${rowIndex}-${colIndex}`;
      if (protectedSet.has(key)) {
        return 0;
      }

      return Math.random() < wallProbability ? 1 : 0;
    })
  );
};
