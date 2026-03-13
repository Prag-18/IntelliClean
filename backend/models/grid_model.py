"""Pydantic request models used by the pathfinding and simulation endpoints."""

from typing import List, Optional

from pydantic import BaseModel


class GridRequest(BaseModel):
    """Input payload for POST /pathfind."""

    grid: List[List[int]]
    start: List[int]
    goal: List[int]
    algorithm: str


class SimulationRequest(BaseModel):
    """Input payload for POST /simulate."""

    grid: List[List[int]]
    start: List[int]
    goal: Optional[List[int]] = None
    mode: str
    algorithm: str
