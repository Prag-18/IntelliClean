"""FastAPI backend for Smart Cleaning Robot AI Pathfinding project."""

import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image

from models.grid_model import GridRequest, SimulationRequest
from services.path_service import run_pathfinding, run_simulation

BLOCK_SIZE = 5
WALL_THRESHOLD = 140
TARGET_GRID_SIZE = 20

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


@app.post("/upload-layout")
async def upload_layout(file: UploadFile = File(...)) -> dict:
    """Convert an uploaded layout image into a block-sampled occupancy grid."""
    try:
        image = Image.open(file.file).convert("L")  # grayscale
        image = image.resize(
            (TARGET_GRID_SIZE * BLOCK_SIZE, TARGET_GRID_SIZE * BLOCK_SIZE),
            resample=Image.NEAREST,
        )
        image_array = np.array(image)
    except Exception as error:
        raise HTTPException(status_code=400, detail=f"Invalid image upload: {error}") from error

    if image_array.size == 0:
        raise HTTPException(status_code=400, detail="Uploaded image is empty.")

    h, w = image_array.shape
    grid: list[list[int]] = []

    for i in range(0, h, BLOCK_SIZE):
        row: list[int] = []
        for j in range(0, w, BLOCK_SIZE):
            block = image_array[i : i + BLOCK_SIZE, j : j + BLOCK_SIZE]
            avg = np.mean(block)
            row.append(1 if avg < WALL_THRESHOLD else 0)
        grid.append(row)

    return {"grid": grid}
