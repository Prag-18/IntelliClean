# Pathfinding Algorithms

This document details the pathfinding algorithms used in the IntelliClean simulation to navigate the cleaning robot.

## Breadth-First Search (BFS)

**BFS** is an uninformed search algorithm that explores a graph or tree level by level. It is guaranteed to find the shortest path in an unweighted graph, making it suitable for finding the most efficient route for the cleaning robot when the cost of moving between adjacent cells is uniform.

-   **How it Works**: BFS starts at the robot's initial position and explores all of its neighbors. Then, for each of those neighbors, it explores their unexplored neighbors, and so on, until the destination is reached.
-   **Data Structure**: It uses a queue to keep track of the next nodes to visit.
-   **Use Case**: In this project, BFS is ideal for finding the optimal path in terms of the number of steps, as it does not consider any weights or heuristics.

## Depth-First Search (DFS)

**DFS** is another uninformed search algorithm that explores as far as possible along each branch before backtracking. It does not guarantee the shortest path, but it can be faster than BFS in some cases, depending on the graph's structure.

-   **How it Works**: DFS starts at the initial position and explores along a single path until it hits a dead end or the destination. If it reaches a dead end, it backtracks to the last junction and explores an alternative path.
-   **Data Structure**: It typically uses a stack (or recursion) to manage the nodes to visit.
-   **Use Case**: While not optimal for path length, DFS can be useful for quickly finding *a* path, especially in scenarios with large, open spaces.

## A* Search (A-Star)

**A*** is an informed search algorithm, meaning it uses additional information (a heuristic) to guide its search. It is one of the most popular algorithms for pathfinding due to its efficiency and ability to find the shortest path in a weighted graph.

-   **How it Works**: A* evaluates nodes by combining the cost to reach the node (`g(n)`) with an estimated cost to get from the node to the destination (`h(n)`), the heuristic. The total cost is `f(n) = g(n) + h(n)`.
-   **Heuristic**: In this project, the Manhattan distance is a common and effective heuristic for a grid-based environment. It is the sum of the absolute differences of the coordinates of the current cell and the destination cell.
-   **Data Structure**: A* uses a priority queue to store and prioritize nodes with the lowest `f(n)` value.
-   **Use Case**: A* is generally the most efficient algorithm for this application, as it intelligently navigates the grid to find the shortest path while exploring fewer nodes than BFS.

## Greedy Best-First Search (GBFS)

**Greedy Best-First Search** is an informed search algorithm that always expands the node that appears closest to the goal according to a heuristic.

-   **How it Works**: GBFS prioritizes nodes with the lowest heuristic value `h(n)`. In this project, `h(n)` is Manhattan distance to the goal.
-   **Data Structure**: It uses a priority queue ordered by heuristic value.
-   **Tradeoff**: GBFS often explores fewer nodes than uninformed searches, but unlike BFS/A* it does not guarantee the shortest path.
