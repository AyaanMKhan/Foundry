from typing import Optional, Any
from pydantic import BaseModel, Field, ConfigDict, model_validator
from uuid import UUID


# ---------- Blueprint (the saved design) ----------
# Unknown fields are ignored by default, so React Flow's editor-only state
# (selected, dragging, measured, ...) is dropped instead of being stored.

MAX_NODES = 500
MAX_EDGES = 1000


class BlueprintPosition(BaseModel):
    x: float
    y: float


class BlueprintNodeData(BaseModel):
    serviceId: str = Field(min_length=1, max_length=100)
    name: str | None = Field(default=None, max_length=100)


class BlueprintNode(BaseModel):
    id: str = Field(min_length=1, max_length=100)
    type: str = Field(default="service", max_length=50)
    position: BlueprintPosition
    data: BlueprintNodeData


class BlueprintEdge(BaseModel):
    id: str = Field(min_length=1, max_length=200)
    source: str = Field(min_length=1, max_length=100)
    target: str = Field(min_length=1, max_length=100)
    sourceHandle: str | None = Field(default=None, max_length=100)
    targetHandle: str | None = Field(default=None, max_length=100)


class Blueprint(BaseModel):
    nodes: list[BlueprintNode] = Field(default_factory=list, max_length=MAX_NODES)
    edges: list[BlueprintEdge] = Field(default_factory=list, max_length=MAX_EDGES)

    @model_validator(mode="after")
    def check_references(self):
        ids = [n.id for n in self.nodes]
        if len(ids) != len(set(ids)):
            raise ValueError("node ids must be unique")
        known = set(ids)
        for e in self.edges:
            if e.source not in known or e.target not in known:
                raise ValueError(f"edge {e.id} connects a node that doesn't exist")
        return self



class ProjectBase(BaseModel):
    model_config = ConfigDict(str_max_length=255, populate_by_name=True)

    id: UUID
    user_id: UUID
    title: str
    description: str | None = None
    blueprint: dict[str, Any] = {"nodes": [], "edges": []}


class ProjectCreate(BaseModel):

    title: str
    description: str | None = None
    blueprint: Blueprint | None = None


class ProjectResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    title: str
    description: str | None = None
    blueprint: dict[str, Any] | None = None


class ProjectUpdate(BaseModel):
    """PATCH body: only the fields sent are changed. The blueprint, when sent, replaces the whole design."""

    title: str | None = None
    description: str | None = None
    blueprint: Blueprint | None = None