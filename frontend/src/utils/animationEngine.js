import { getDirection } from "./direction";

/**
 * Shared animation engine for phase-based simulation.
 * Each phase supports pause/resume and cancellation through refs.
 */

const PAUSE_POLL_MS = 40;
const FALLBACK_FRAME_MS = 16;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getAnimationFrameTools = () => {
  if (typeof window !== "undefined" && window.requestAnimationFrame) {
    return {
      requestFrame: window.requestAnimationFrame.bind(window),
      cancelFrame: window.cancelAnimationFrame.bind(window),
    };
  }

  return {
    requestFrame: (callback) => setTimeout(() => callback(Date.now()), FALLBACK_FRAME_MS),
    cancelFrame: (frameId) => clearTimeout(frameId),
  };
};

const waitForStep = async (delay, controls) => {
  let elapsed = 0;

  while (elapsed < delay) {
    if (controls.cancelRef.current) {
      return false;
    }

    if (controls.pauseRef.current) {
      await wait(PAUSE_POLL_MS);
      continue;
    }

    const slice = Math.min(PAUSE_POLL_MS, delay - elapsed);
    await wait(slice);
    elapsed += slice;
  }

  return !controls.cancelRef.current;
};

const animateSequence = async (nodes, onStep, delay, controls) => {
  for (let index = 0; index < nodes.length; index += 1) {
    const shouldContinue = await waitForStep(delay, controls);
    if (!shouldContinue) {
      return false;
    }

    onStep(nodes[index], index);
  }

  return true;
};

const animateTileTransition = (fromCell, toCell, direction, duration, controls, onFrame) => {
  const [fromRow, fromCol] = fromCell;
  const [toRow, toCol] = toCell;
  const transitionDuration = Math.max(1, duration);
  const { requestFrame, cancelFrame } = getAnimationFrameTools();

  return new Promise((resolve) => {
    let frameId = null;
    let startTime = null;
    let pausedAt = null;

    const tick = (timestamp) => {
      if (controls.cancelRef.current) {
        if (frameId !== null) {
          cancelFrame(frameId);
        }
        resolve(false);
        return;
      }

      if (controls.pauseRef.current) {
        if (pausedAt === null) {
          pausedAt = timestamp;
        }
        frameId = requestFrame(tick);
        return;
      }

      if (startTime === null) {
        startTime = timestamp;
      }

      // Adjust start time so the robot does not "jump" after pause.
      if (pausedAt !== null) {
        startTime += timestamp - pausedAt;
        pausedAt = null;
      }

      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / transitionDuration);
      const row = fromRow + (toRow - fromRow) * progress;
      const col = fromCol + (toCol - fromCol) * progress;

      onFrame({
        row,
        col,
        direction,
        isMoving: progress < 1,
      });

      if (progress >= 1) {
        resolve(true);
        return;
      }

      frameId = requestFrame(tick);
    };

    frameId = requestFrame(tick);
  });
};

export const animateVisitedNodes = async (visitedNodes, onStep, delay, controls) => {
  return animateSequence(visitedNodes, onStep, delay, controls);
};

export const animatePath = async (pathNodes, onStep, delay, controls) => {
  return animateSequence(pathNodes, onStep, delay, controls);
};

/**
 * Animate robot motion tile-by-tile to create Pac-Man style movement.
 * `callbacks` accepts:
 * - onFrame({ row, col, direction, isMoving })
 * - onStepComplete(cell, index)
 */
export const animateRobot = async (pathNodes, callbacks, delay, controls) => {
  if (!Array.isArray(pathNodes) || pathNodes.length === 0) {
    return true;
  }

  const callbackObject =
    typeof callbacks === "function"
      ? { onStepComplete: callbacks }
      : callbacks || {};

  const { onFrame = () => {}, onStepComplete = () => {} } = callbackObject;

  let previousCell = pathNodes[0];
  let direction = "right";

  onFrame({
    row: previousCell[0],
    col: previousCell[1],
    direction,
    isMoving: false,
  });

  for (let index = 1; index < pathNodes.length; index += 1) {
    const nextCell = pathNodes[index];
    direction = getDirection(previousCell, nextCell);

    // Rotate first, then slide to the next tile.
    onFrame({
      row: previousCell[0],
      col: previousCell[1],
      direction,
      isMoving: true,
    });

    const didFinishStep = await animateTileTransition(
      previousCell,
      nextCell,
      direction,
      delay,
      controls,
      onFrame
    );

    if (!didFinishStep || controls.cancelRef.current) {
      return false;
    }

    onStepComplete(nextCell, index);
    previousCell = nextCell;
  }

  onFrame({
    row: previousCell[0],
    col: previousCell[1],
    direction,
    isMoving: false,
  });

  return !controls.cancelRef.current;
};
