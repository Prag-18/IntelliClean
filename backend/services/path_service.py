"""Service layer that validates requests and runs pathfinding algorithms."""

from __future__ import annotations

from time import perf_counter
from typing import Callable, Dict, List, Sequence, Tuple

from algorithms.astar import astar
from algorithms.bfs import bfs
from algorithms.dfs import dfs
from algorithms.greedy import greedy
from utils.helpers import is_walkable, is_within_bounds

Coordinate = Tuple[int, int]
AlgorithmFn = Callable[[Sequence[Sequence[int]], Coordinate, Coordinate], Dict[str, object]]
Mode = str

ALGORITHMS: Dict[str, AlgorithmFn] = {
    "bfs": bfs,
    "dfs": dfs,
    "astar": astar,
    "greedy": greedy,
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
        raise ValueError("Unsupported algorithm. Use: bfs, dfs, astar, or greedy.")
    return algorithm


def _validate_mode(name: str) -> Mode:
    """Normalize and validate simulation mode."""
    if not isinstance(name, str) or not name.strip():
        raise ValueError("Mode must be a non-empty string.")

    mode = name.strip().lower()
    if mode not in {"maze", "cleaning"}:
        raise ValueError('Unsupported mode. Use: "maze" or "cleaning".')
    return mode


def _run_search(
    grid: Sequence[Sequence[int]],
    start: Coordinate,
    goal: Coordinate,
    algorithm_key: str,
) -> Tuple[Dict[str, object], float]:
    """Execute one search and return the raw algorithm result plus elapsed time."""
    search_fn = ALGORITHMS[algorithm_key]

    started_at = perf_counter()
    result = search_fn(grid, start, goal)
    elapsed = perf_counter() - started_at

    return result, elapsed


def _find_dirt_cells(grid: Sequence[Sequence[int]]) -> List[Coordinate]:
    """Return all dirt coordinates currently present in the grid."""
    dirt_cells: List[Coordinate] = []

    for row_index, row in enumerate(grid):
        for col_index, cell_value in enumerate(row):
            if cell_value == 2:
                dirt_cells.append((row_index, col_index))

    return dirt_cells


def _simulate_maze(
    grid: List[List[int]],
    start_coord: Coordinate,
    goal_coord: Coordinate,
    algorithm_key: str,
) -> Dict[str, object]:
    """Run a standard start-to-goal pathfinding simulation."""
    result, elapsed = _run_search(grid, start_coord, goal_coord, algorithm_key)
    success = bool(result["path"])

    return {
        "mode": "maze",
        "success": success,
        "path": result["path"],
        "visited": result["visited"],
        "nodes_explored": result["nodes_explored"],
        "path_length": result["path_length"],
        "time": round(elapsed, 6),
        "message": "Goal reached" if success else "No path found",
    }


def _simulate_cleaning(
    grid: List[List[int]],
    start_coord: Coordinate,
    algorithm_key: str,
) -> Dict[str, object]:
    """
    Clean the room by repeatedly moving to the nearest reachable dirt tile.

    "Nearest" is determined by the selected algorithm's returned path length so
    the cleaning mode reuses the same search strategy the user selected.
    """
    working_grid = [row[:] for row in grid]
    current_position = start_coord
    remaining_dirt = _find_dirt_cells(working_grid)
    paths_taken: List[List[List[int]]] = []
    visited_segments: List[List[List[int]]] = []
    cleaned_cells: List[List[int]] = []
    total_nodes_explored = 0
    total_path_length = 0
    total_elapsed = 0.0

    while remaining_dirt:
        best_target: Coordinate | None = None
        best_result: Dict[str, object] | None = None
        best_path_length: int | None = None
        best_elapsed: float | None = None

        for dirt_coordinate in remaining_dirt:
            result, elapsed = _run_search(
                working_grid,
                current_position,
                dirt_coordinate,
                algorithm_key,
            )

            path = result["path"]
            if not path:
                continue

            candidate_length = int(result["path_length"])
            if best_path_length is None or candidate_length < best_path_length:
                best_target = dirt_coordinate
                best_result = result
                best_path_length = candidate_length
                best_elapsed = elapsed

        if (
            best_target is None
            or best_result is None
            or best_path_length is None
            or best_elapsed is None
        ):
            return {
                "mode": "cleaning",
                "completed": False,
                "paths_taken": paths_taken,
                "visited_segments": visited_segments,
                "cleaned_cells": cleaned_cells,
                "nodes_explored": total_nodes_explored,
                "path_length": total_path_length,
                "time": round(total_elapsed, 6),
                "message": "Some dirt is unreachable",
            }

        paths_taken.append(best_result["path"])
        visited_segments.append(best_result["visited"])
        cleaned_cells.append([best_target[0], best_target[1]])
        total_nodes_explored += int(best_result["nodes_explored"])
        total_path_length += best_path_length
        total_elapsed += best_elapsed
        current_position = best_target
        working_grid[best_target[0]][best_target[1]] = 0
        remaining_dirt = [coordinate for coordinate in remaining_dirt if coordinate != best_target]

    return {
        "mode": "cleaning",
        "completed": True,
        "paths_taken": paths_taken,
        "visited_segments": visited_segments,
        "cleaned_cells": cleaned_cells,
        "nodes_explored": total_nodes_explored,
        "path_length": total_path_length,
        "time": round(total_elapsed, 6),
        "message": "Room fully cleaned",
    }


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
    result, elapsed = _run_search(grid, start_coord, goal_coord, algorithm_key)

    return {
        "path": result["path"],
        "visited": result["visited"],
        "nodes_explored": result["nodes_explored"],
        "path_length": result["path_length"],
        "time": round(elapsed, 6),
    }


def run_simulation(
    grid: List[List[int]],
    start: List[int],
    goal: List[int] | None,
    mode: str,
    algorithm: str,
) -> Dict[str, object]:
    """Run either maze or cleaning simulation using the selected algorithm."""
    _validate_grid(grid)
    start_coord = _validate_coordinate("start", start, grid)
    algorithm_key = _validate_algorithm(algorithm)
    mode_key = _validate_mode(mode)

    if mode_key == "maze":
        if goal is None:
            raise ValueError("goal is required in maze mode.")

        goal_coord = _validate_coordinate("goal", goal, grid)
        return _simulate_maze(grid, start_coord, goal_coord, algorithm_key)

    return _simulate_cleaning(grid, start_coord, algorithm_key)
