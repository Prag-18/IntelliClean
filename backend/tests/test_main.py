import io

from fastapi.testclient import TestClient
from PIL import Image

from main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "smart-cleaning-robot-ai-backend"}

def test_pathfind_valid():
    response = client.post("/pathfind", json={
        "grid": [[0, 0, 0], [0, 1, 0], [0, 0, 0]],
        "start": [0, 0],
        "goal": [2, 2],
        "algorithm": "bfs"
    })
    assert response.status_code == 200
    assert "path" in response.json()

def test_pathfind_greedy_valid():
    response = client.post("/pathfind", json={
        "grid": [[0, 0, 0], [0, 1, 0], [0, 0, 0]],
        "start": [0, 0],
        "goal": [2, 2],
        "algorithm": "greedy"
    })
    assert response.status_code == 200

    data = response.json()
    assert len(data["path"]) > 0
    assert data["path"][0] == [0, 0]
    assert data["path"][-1] == [2, 2]

def test_pathfind_invalid():
    response = client.post("/pathfind", json={
        "grid": [[0, 0, 0], [0, 1, 0], [0, 0, 0]],
        "start": [0, 0],
        "goal": [1, 1],
        "algorithm": "bfs"
    })
    assert response.status_code == 400

def test_simulate_valid():
    response = client.post("/simulate", json={
        "grid": [[0, 0, 0], [0, 1, 0], [0, 0, 0]],
        "start": [0, 0],
        "goal": [2, 2],
        "mode": "maze",
        "algorithm": "bfs"
    })
    assert response.status_code == 200
    assert "path" in response.json()

def test_simulate_greedy_valid():
    response = client.post("/simulate", json={
        "grid": [[0, 0, 0], [0, 1, 0], [0, 0, 0]],
        "start": [0, 0],
        "goal": [2, 2],
        "mode": "maze",
        "algorithm": "greedy"
    })
    assert response.status_code == 200

    data = response.json()
    assert data["mode"] == "maze"
    assert data["success"] is True
    assert data["path"][0] == [0, 0]
    assert data["path"][-1] == [2, 2]

def test_simulate_invalid():
    response = client.post("/simulate", json={
        "grid": [[0, 0, 0], [0, 1, 0], [0, 0, 0]],
        "start": [0, 0],
        "goal": [1, 1],
        "mode": "maze",
        "algorithm": "bfs"
    })
    assert response.status_code == 400


def test_simulate_cleaning_valid():
    response = client.post("/simulate", json={
        "grid": [[0, 0, 0], [0, 2, 0], [0, 0, 2]],
        "start": [0, 0],
        "mode": "cleaning",
        "algorithm": "bfs"
    })
    assert response.status_code == 200

    data = response.json()
    assert data["mode"] == "cleaning"
    assert data["completed"] is True
    assert data["cleaned_cells"] == [[1, 1], [2, 2]]
    assert len(data["paths_taken"]) == 2


def test_simulate_cleaning_metrics_match_segments():
    response = client.post("/simulate", json={
        "grid": [[0, 0, 0], [0, 2, 0], [0, 0, 2]],
        "start": [0, 0],
        "mode": "cleaning",
        "algorithm": "bfs"
    })
    assert response.status_code == 200

    data = response.json()
    visited_count = sum(len(segment) for segment in data["visited_segments"])
    path_length_total = sum(max(len(segment) - 1, 0) for segment in data["paths_taken"])

    assert data["nodes_explored"] == visited_count
    assert data["path_length"] == path_length_total


def test_upload_layout_maps_pixels_to_grid_values():
    image = Image.new("L", (100, 100), color=255)
    for row in range(5):
        for col in range(5):
            image.putpixel((col, row), 0)

    image_buffer = io.BytesIO()
    image.save(image_buffer, format="PNG")
    image_buffer.seek(0)

    response = client.post(
        "/upload-layout",
        files={"file": ("layout.png", image_buffer, "image/png")},
    )
    assert response.status_code == 200

    data = response.json()
    grid = data["grid"]
    assert len(grid) == 20
    assert all(len(row) == 20 for row in grid)
    assert grid[0][0] == 1
    assert grid[0][1] == 0
    assert grid[1][0] == 0


def test_upload_layout_rejects_invalid_image_file():
    response = client.post(
        "/upload-layout",
        files={"file": ("layout.txt", io.BytesIO(b"not-an-image"), "text/plain")},
    )
    assert response.status_code == 400


def test_upload_layout_does_not_add_dirt_values():
    image = Image.new("L", (100, 100), color=255)

    image_buffer = io.BytesIO()
    image.save(image_buffer, format="PNG")
    image_buffer.seek(0)

    response = client.post(
        "/upload-layout",
        files={"file": ("layout.png", image_buffer, "image/png")},
    )
    assert response.status_code == 200

    grid = response.json()["grid"]
    assert all(cell in (0, 1) for row in grid for cell in row)
