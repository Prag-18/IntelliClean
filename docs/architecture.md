# System Architecture

This document provides a detailed overview of the technical architecture of the IntelliClean application, covering both the frontend and backend components and their interaction.

## Frontend

The frontend is a single-page application (SPA) built with [React](https://reactjs.org/). It is responsible for rendering the user interface and communicating with the backend to run pathfinding simulations.

-   **Component-Based UI**: The UI is structured into several React components, located in `frontend/src/components`. Key components include:
    -   `Grid.jsx`: Renders the cleaning area, including the robot, obstacles, and the calculated path.
    -   `ControlPanel.jsx`: Provides user controls for selecting algorithms and starting the simulation.
    -   `StatsPanel.jsx`: Displays statistics about the completed simulation, such as the path length and number of nodes visited.
-   **API Communication**: The frontend communicates with the backend via a RESTful API, facilitated by the `api.js` service module in `frontend/src/services`. It sends simulation parameters and receives the path and visualization data.
-   **State Management**: The application state, including the grid layout, algorithm selection, and simulation results, is managed within the React components using hooks like `useState` and `useEffect`.

## Backend

The backend is a Python server built with the [Flask](https://flask.palletsprojects.com/) web framework. It exposes API endpoints for the frontend to call and contains the core logic for the pathfinding algorithms.

-   **Web Framework**: Flask is used to create a lightweight and simple web server. The main application entry point is `backend/main.py`.
-   **Pathfinding Algorithms**: The pathfinding logic is implemented in Python modules located in `backend/algorithms`. This includes:
    -   Breadth-First Search (BFS) (`bfs.py`)
    -   Depth-First Search (DFS) (`dfs.py`)
    -   A* Search (`astar.py`)
    -   Greedy Best-First Search (`greedy.py`)
-   **API Endpoints**: The backend exposes endpoints for running the pathfinding algorithms. The primary endpoint takes the grid layout, start/end points, and the chosen algorithm as input, and returns the calculated path.
-   **Data Models**: The grid and its state are represented using a `Grid` class defined in `backend/models/grid_model.py`.

## Communication Flow

The standard operational flow between the frontend and backend is as follows:

1.  **User Interaction**: The user selects a pathfinding algorithm and arranges the grid layout (placing obstacles, the robot, and the destination) in the frontend.
2.  **API Request**: When the user starts the simulation, the frontend sends a request to the backend. This request payload includes the grid layout, the starting position of the robot, the destination, and the name of the selected algorithm.
3.  **Algorithm Execution**: The backend receives the request, initializes the grid model, and runs the selected pathfinding algorithm.
4.  **API Response**: Once the algorithm completes, the backend returns a response to the frontend containing the sequence of coordinates for the path and any relevant statistics.
5.  **Visualization**: The frontend processes the response and animates the robot's movement along the calculated path on the grid, updating the statistics panel accordingly.
