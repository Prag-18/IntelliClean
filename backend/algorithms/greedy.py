"""Greedy Best-First Search (GBFS) using Manhattan distance heuristic."""

from __future__ import annotations

import heapq
from typing import Dict, List, Optional, Sequence, Set, Tuple

from utils.helpers import (
    get_neighbors,
    manhattan_distance,
    reconstruct_path,
    to_coordinate_list,
)

Coordinate = Tuple[int, int]


def greedy(
    grid: Sequence[Sequence[int]],
    start: Coordinate,
    goal: Coordinate,
) -> Dict[str, object]:
    """
    Run Greedy Best-First Search from start to goal.

    GBFS always expands the node with the smallest heuristic estimate h(n),
    where h is Manhattan distance to the goal.
    """
    open_heap: List[Tuple[int, int, int, Coordinate]] = [
        (manhattan_distance(start, goal), start[0], start[1], start)
    ]
    discovered: Set[Coordinate] = {start}
    came_from: Dict[Coordinate, Optional[Coordinate]] = {start: None}
    visited_order: List[List[int]] = []
    nodes_explored = 0

    while open_heap:
        _, _, _, current = heapq.heappop(open_heap)

        visited_order.append([current[0], current[1]])
        nodes_explored += 1

        if current == goal:
            break

        for neighbor in get_neighbors(grid, current):
            if neighbor in discovered:
                continue

            discovered.add(neighbor)
            came_from[neighbor] = current
            heapq.heappush(
                open_heap,
                (
                    manhattan_distance(neighbor, goal),
                    neighbor[0],
                    neighbor[1],
                    neighbor,
                ),
            )

    path = to_coordinate_list(reconstruct_path(came_from, start, goal))
    path_length = len(path) - 1 if path else 0

    return {
        "path": path,
        "visited": visited_order,
        "nodes_explored": nodes_explored,
        "path_length": path_length,
    }
