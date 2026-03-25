from fastapi.testclient import TestClient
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
