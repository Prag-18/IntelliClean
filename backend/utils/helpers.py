"""Shared helper utilities for grid navigation and path reconstruction."""

from __future__ import annotations

from typing import Dict, Iterable, List, Optional, Sequence, Tuple

Coordinate = Tuple[int, int]


def is_within_bounds(grid: Sequence[Sequence[int]], coordinate: Coordinate) -> bool:
    """Check whether a coordinate lies inside the grid dimensions."""
    row, col = coordinate
    return 0 <= row < len(grid) and 0 <= col < len(grid[0])


def is_walkable(grid: Sequence[Sequence[int]], coordinate: Coordinate) -> bool:
    """Return True if a cell can be traversed (anything except a wall)."""
    if not is_within_bounds(grid, coordinate):
        return False
    row, col = coordinate
    return grid[row][col] != 1


def get_neighbors(grid: Sequence[Sequence[int]], coordinate: Coordinate) -> List[Coordinate]:
    """Return valid non-wall neighbors using 4-directional movement."""
    row, col = coordinate
    candidates = [
        (row, col + 1),  # right
        (row + 1, col),  # down
        (row, col - 1),  # left
        (row - 1, col),  # up
    ]
    return [candidate for candidate in candidates if is_walkable(grid, candidate)]


def reconstruct_path(
    came_from: Dict[Coordinate, Optional[Coordinate]],
    start: Coordinate,
    goal: Coordinate,
) -> List[Coordinate]:
    """Rebuild path from goal to start using a parent map."""
    if start == goal:
        return [start]
    if goal not in came_from:
        return []

    path = [goal]
    current = goal

    while current != start:
        parent = came_from.get(current)
        if parent is None:
            return []
        path.append(parent)
        current = parent

    path.reverse()
    return path


def manhattan_distance(node_a: Coordinate, node_b: Coordinate) -> int:
    """Heuristic distance used by A* in a 2D grid."""
    return abs(node_a[0] - node_b[0]) + abs(node_a[1] - node_b[1])


def to_coordinate_list(path: Iterable[Coordinate]) -> List[List[int]]:
    """Convert tuple coordinates to list form for JSON response."""
    return [[row, col] for row, col in path]
