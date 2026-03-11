"""A* pathfinding with Manhattan distance heuristic."""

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


def astar(
    grid: Sequence[Sequence[int]],
    start: Coordinate,
    goal: Coordinate,
) -> Dict[str, object]:
    """
    Run A* search from start to goal.

    The f-score is defined as:
        f(n) = g(n) + h(n)
    where g(n) is path cost from start and h(n) is Manhattan distance to goal.
    """
    open_heap: List[Tuple[int, int, Coordinate]] = [
        (manhattan_distance(start, goal), 0, start)
    ]
    came_from: Dict[Coordinate, Optional[Coordinate]] = {start: None}
    g_score: Dict[Coordinate, int] = {start: 0}
    closed_set: Set[Coordinate] = set()
    visited_order: List[List[int]] = []
    nodes_explored = 0

    while open_heap:
        _, current_cost, current = heapq.heappop(open_heap)

        if current in closed_set:
            continue

        closed_set.add(current)
        visited_order.append([current[0], current[1]])
        nodes_explored += 1

        if current == goal:
            break

        for neighbor in get_neighbors(grid, current):
            if neighbor in closed_set:
                continue

            tentative_g = current_cost + 1
            if tentative_g < g_score.get(neighbor, float("inf")):
                came_from[neighbor] = current
                g_score[neighbor] = tentative_g
                f_score = tentative_g + manhattan_distance(neighbor, goal)
                heapq.heappush(open_heap, (f_score, tentative_g, neighbor))

    path = to_coordinate_list(reconstruct_path(came_from, start, goal))
    path_length = len(path) - 1 if path else 0

    return {
        "path": path,
        "visited": visited_order,
        "nodes_explored": nodes_explored,
        "path_length": path_length,
    }
