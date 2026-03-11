"""Pydantic request model used by the pathfinding endpoint."""

from typing import List

from pydantic import BaseModel


class GridRequest(BaseModel):
    """Input payload for POST /pathfind."""

    grid: List[List[int]]
    start: List[int]
    goal: List[int]
    algorithm: str
