import React from "react";

import Cell from "./Cell";
import { DIRECTION_ROTATION } from "../utils/direction";

const isSameCoordinate = (position, row, col) => {
  return Boolean(position && position[0] === row && position[1] === col);
};

function Grid({
  grid,
  robotState,
  goalPosition,
  visitedSet,
  pathSet,
  cleaningSet,
  isLocked,
  onCellClick,
}) {
  const rotation = DIRECTION_ROTATION[robotState?.direction] ?? 0;
  const robotStyle = {
    "--robot-row": robotState?.row ?? 0,
    "--robot-col": robotState?.col ?? 0,
    "--robot-rotation": `${rotation}deg`,
  };

  return (
    <div className="grid-stage">
      <div className="grid" role="grid" aria-label="Simulation Grid">
        {/* Render a fixed 20x20 board by mapping each row/cell into a Cell component. */}
        {grid.map((row, rowIndex) =>
          row.map((cellValue, colIndex) => {
            const key = `${rowIndex}-${colIndex}`;

            let renderedType = cellValue;
            if (isSameCoordinate(goalPosition, rowIndex, colIndex)) {
              renderedType = 4;
            }

            return (
              <Cell
                key={key}
                type={renderedType}
                isVisited={visitedSet.has(key)}
                isPath={pathSet.has(key)}
                isCleaning={cleaningSet.has(key)}
                isLocked={isLocked}
                onClick={() => onCellClick(rowIndex, colIndex)}
              />
            );
          })
        )}
      </div>

      <div
        className={`robot-sprite ${robotState?.isMoving ? "is-moving" : ""}`}
        style={robotStyle}
        aria-hidden="true"
      >
        <div className="robot-rotator">
          <div className="robot-shell">
            <div
              className={`robot-brush ${robotState?.isMoving ? "roomba-spin" : ""}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Grid;
