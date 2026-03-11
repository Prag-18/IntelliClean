"""Service layer that validates requests and runs pathfinding algorithms."""

from __future__ import annotations

from time import perf_counter
from typing import Callable, Dict, List, Sequence, Tuple

from algorithms.astar import astar
from algorithms.bfs import bfs
from algorithms.dfs import dfs
from utils.helpers import is_walkable, is_within_bounds

Coordinate = Tuple[int, int]
AlgorithmFn = Callable[[Sequence[Sequence[int]], Coordinate, Coordinate], Dict[str, object]]

ALGORITHMS: Dict[str, AlgorithmFn] = {
    "bfs": bfs,
    "dfs": dfs,
    "astar": astar,
}


def _validate_grid(grid: List[List[int]]) -> None:
    """Ensure grid is non-empty, rectangular, and contains valid cell values."""
    if not isinstance(grid, list) or not grid:
        raise ValueError("Grid must be a non-empty 2D list.")

    row_length = None
    for row in grid:
        if not isinstance(row, list) or not row:
            raise ValueError("Each row in grid must be a non-empty list.")

        if row_length is None:
            row_length = len(row)
        elif len(row) != row_length:
            raise ValueError("Grid must be rectangular (all rows same length).")

        for cell in row:
            if not isinstance(cell, int):
                raise ValueError("Grid cell values must be integers.")
            if cell < 0 or cell > 4:
                raise ValueError("Grid cell values must be between 0 and 4.")


def _validate_coordinate(
    name: str,
    value: List[int],
    grid: List[List[int]],
) -> Coordinate:
    """Validate coordinate list format and convert it to a tuple."""
    if not isinstance(value, list) or len(value) != 2:
        raise ValueError(f"{name} must be a list in format [row, col].")
    if not all(isinstance(part, int) for part in value):
        raise ValueError(f"{name} values must be integers.")

    coordinate = (value[0], value[1])

    if not is_within_bounds(grid, coordinate):
        raise ValueError(f"{name} is outside grid bounds.")
    if not is_walkable(grid, coordinate):
        raise ValueError(f"{name} cannot be placed on a wall cell (value 1).")

    return coordinate


def _validate_algorithm(name: str) -> str:
    """Normalize and validate algorithm selection."""
    if not isinstance(name, str) or not name.strip():
        raise ValueError("Algorithm must be a non-empty string.")

    algorithm = name.strip().lower()
    if algorithm not in ALGORITHMS:
        raise ValueError("Unsupported algorithm. Use: bfs, dfs, or astar.")
    return algorithm


def run_pathfinding(
    grid: List[List[int]],
    start: List[int],
    goal: List[int],
    algorithm: str,
) -> Dict[str, object]:
    """
    Validate request fields, dispatch selected algorithm, and include timing.
    """
    _validate_grid(grid)
    start_coord = _validate_coordinate("start", start, grid)
    goal_coord = _validate_coordinate("goal", goal, grid)
    algorithm_key = _validate_algorithm(algorithm)

    search_fn = ALGORITHMS[algorithm_key]

    started_at = perf_counter()
    result = search_fn(grid, start_coord, goal_coord)
    elapsed = perf_counter() - started_at

    return {
        "path": result["path"],
        "visited": result["visited"],
        "nodes_explored": result["nodes_explored"],
        "path_length": result["path_length"],
        "time": round(elapsed, 6),
    }
