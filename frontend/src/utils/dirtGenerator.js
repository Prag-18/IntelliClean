/**
 * Randomly place dirt (value 2) on empty floor cells (value 0).
 * `protectedCells` is optional and prevents specific coordinates from changing.
 */
export const generateRandomDirt = (
  grid,
  probability = 0.15,
  protectedCells = []
) => {
  const clampedProbability = Math.max(0, Math.min(1, probability));
  const protectedSet = new Set(
    protectedCells
      .filter((cell) => Array.isArray(cell) && cell.length === 2)
      .map(([row, col]) => `${row}-${col}`)
  );

  return grid.map((row, rowIndex) =>
    row.map((cellValue, colIndex) => {
      if (protectedSet.has(`${rowIndex}-${colIndex}`)) {
        return cellValue;
      }

      if (cellValue !== 0) {
        return cellValue;
      }

      return Math.random() < clampedProbability ? 2 : 0;
    })
  );
};
