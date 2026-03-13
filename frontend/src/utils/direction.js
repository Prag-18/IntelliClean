export const getDirection = (prevCell, nextCell) => {
  if (!prevCell || !nextCell) {
    return "right";
  }

  const [prevRow, prevCol] = prevCell;
  const [nextRow, nextCol] = nextCell;

  if (nextRow > prevRow) {
    return "down";
  }
  if (nextRow < prevRow) {
    return "up";
  }
  if (nextCol > prevCol) {
    return "right";
  }
  if (nextCol < prevCol) {
    return "left";
  }

  return "right";
};

export const DIRECTION_ROTATION = {
  right: 0,
  down: 90,
  left: 180,
  up: -90,
};
