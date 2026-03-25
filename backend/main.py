"""FastAPI backend for Smart Cleaning Robot AI Pathfinding project."""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models.grid_model import GridRequest, SimulationRequest
from services.path_service import run_pathfinding, run_simulation

app = FastAPI(
    title="Smart Cleaning Robot AI Backend",
    description="Pathfinding API for BFS, DFS, and A* on a 2D cleaning grid.",
    version="1.0.0",
)

# CORS is enabled for local React frontend integration.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def health_check() -> dict:
    """Health-check endpoint."""
    return {"status": "ok", "service": "smart-cleaning-robot-ai-backend"}


@app.post("/pathfind")
def pathfind(request: GridRequest) -> dict:
    """
    Compute a path based on selected algorithm.

    Expected payload:
    {
        "grid": [[...]],
        "start": [row, col],
        "goal": [row, col],
        "algorithm": "bfs | dfs | astar | greedy"
    }
    """
    try:
        return run_pathfinding(
            grid=request.grid,
            start=request.start,
            goal=request.goal,
            algorithm=request.algorithm,
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Pathfinding failed: {error}",
        ) from error


@app.post("/simulate")
def simulate(request: SimulationRequest) -> dict:
    """
    Run the selected simulation mode.

    Expected payload:
    {
        "grid": [[...]],
        "start": [row, col],
        "goal": [row, col] | null,
        "mode": "maze | cleaning",
        "algorithm": "bfs | dfs | astar | greedy"
    }
    """
    try:
        return run_simulation(
            grid=request.grid,
            start=request.start,
            goal=request.goal,
            mode=request.mode,
            algorithm=request.algorithm,
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Simulation failed: {error}",
        ) from error
