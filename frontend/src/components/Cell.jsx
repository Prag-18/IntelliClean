import React from "react";

const getVisualType = (type, isVisited, isPath) => {
  // Priority keeps robot/goal visible while still highlighting explored results.
  if (type === 3) {
    return "robot";
  }
  if (type === 4) {
    return "goal";
  }
  if (type === 1) {
    return "wall";
  }
  if (isPath) {
    return "path";
  }
  if (isVisited) {
    return "visited";
  }
  if (type === 2) {
    return "dirt";
  }
  return "empty";
};

function Cell({ type, isVisited, isPath, isLocked, isCleaning, onClick }) {
  const visualType = getVisualType(type, isVisited, isPath);
  const showDirtIcon = visualType === "dirt";

  return (
    <button
      type="button"
      className={`cell cell-${visualType} ${isLocked ? "cell-locked" : ""}`}
      onClick={onClick}
      aria-label={`cell-${visualType}`}
      aria-disabled={isLocked}
    >
      {showDirtIcon ? (
        <span className="dirt-icon" aria-hidden="true">
          <span className="dirt-speck dirt-speck-main" />
          <span className="dirt-speck dirt-speck-top" />
          <span className="dirt-speck dirt-speck-right" />
        </span>
      ) : null}
      {isCleaning ? <span className="clean-effect" aria-hidden="true" /> : null}
    </button>
  );
}

export default Cell;
