"""Depth-First Search (DFS) pathfinding in a 2D grid."""

from __future__ import annotations

from typing import Dict, List, Optional, Sequence, Set, Tuple

from utils.helpers import get_neighbors, reconstruct_path, to_coordinate_list

Coordinate = Tuple[int, int]


def dfs(
    grid: Sequence[Sequence[int]],
    start: Coordinate,
    goal: Coordinate,
) -> Dict[str, object]:
    """
    Run DFS to find a valid path from start to goal.

    DFS does not guarantee shortest path, but is useful to compare exploration
    behavior against BFS and A* in AI coursework.
    """
    stack: List[Coordinate] = [start]
    discovered: Set[Coordinate] = {start}
    came_from: Dict[Coordinate, Optional[Coordinate]] = {start: None}
    visited_order: List[List[int]] = []
    nodes_explored = 0

    while stack:
        current = stack.pop()
        visited_order.append([current[0], current[1]])
        nodes_explored += 1

        if current == goal:
            break

        # Reverse neighbors before pushing to preserve predictable traversal.
        for neighbor in reversed(get_neighbors(grid, current)):
            if neighbor not in discovered:
                discovered.add(neighbor)
                came_from[neighbor] = current
                stack.append(neighbor)

    path = to_coordinate_list(reconstruct_path(came_from, start, goal))
    path_length = len(path) - 1 if path else 0

    return {
        "path": path,
        "visited": visited_order,
        "nodes_explored": nodes_explored,
        "path_length": path_length,
    }
