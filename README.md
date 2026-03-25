# IntelliClean - Smart Cleaning Robot AI Pathfinding

This project provides a backend and frontend for visualizing and simulating pathfinding algorithms for a smart cleaning robot.

## Project Structure

- `backend/`: A Python FastAPI application that provides the API for pathfinding and simulation.
- `frontend/`: A React application that provides the UI for interacting with the backend.
- `frontend-new/`: A new, un-started Vite + TypeScript project.

## Getting Started

### Backend

1.  Navigate to the `backend` directory:
    ```bash
    cd backend
    ```
2.  Install the dependencies:
    ```bash
    pip install -r requirements.txt
    ```
3.  Run the application:
    ```bash
    uvicorn main:app --reload
    ```
    The backend will be available at `http://127.0.0.1:8000`.

### Frontend

1.  Navigate to the `frontend` directory:
    ```bash
    cd frontend
    ```
2.  Install the dependencies:
    ```bash
    npm install
    ```
3.  Run the application:
    ```bash
    npm start
    ```
    The frontend will be available at `http://localhost:3000`.

## Open Ends & Potential Issues

- The `frontend-new` directory contains a new, un-started Vite + TypeScript project. The purpose of this new frontend is unclear.
- There are no tests for the backend or the frontend.
- The CORS policy in the backend is wide open (`allow_origins=["*"]`), which is a security risk in a production environment.
- The frontend lacks a proper UI for interacting with the backend.
