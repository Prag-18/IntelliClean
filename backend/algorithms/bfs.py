"""Breadth-First Search (BFS) for shortest path in an unweighted grid."""

from __future__ import annotations

from collections import deque
from typing import Dict, List, Optional, Sequence, Tuple

from utils.helpers import get_neighbors, reconstruct_path, to_coordinate_list

Coordinate = Tuple[int, int]


def bfs(
    grid: Sequence[Sequence[int]],
    start: Coordinate,
    goal: Coordinate,
) -> Dict[str, object]:
    """
    Run BFS to find the shortest path from start to goal.

    BFS explores layer-by-layer, so for an unweighted grid this guarantees
    the shortest path (fewest moves).
    """
    queue = deque([start])
    came_from: Dict[Coordinate, Optional[Coordinate]] = {start: None}
    visited_order: List[List[int]] = []
    nodes_explored = 0

    while queue:
        current = queue.popleft()
        visited_order.append([current[0], current[1]])
        nodes_explored += 1

        if current == goal:
            break

        for neighbor in get_neighbors(grid, current):
            if neighbor not in came_from:
                came_from[neighbor] = current
                queue.append(neighbor)

    path = to_coordinate_list(reconstruct_path(came_from, start, goal))
    path_length = len(path) - 1 if path else 0

    return {
        "path": path,
        "visited": visited_order,
        "nodes_explored": nodes_explored,
        "path_length": path_length,
    }
