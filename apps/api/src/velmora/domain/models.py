from datetime import datetime
from decimal import Decimal
from enum import StrEnum
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class RiskLevel(StrEnum):
    BAJO = "bajo"
    MEDIO = "medio"
    ALTO = "alto"


class RiskProfile(StrEnum):
    CONSERVADOR = "conservador"
    MODERADO = "moderado"
    AGRESIVO = "agresivo"


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class Category(ORMModel):
    id: UUID
    name: str
    slug: str
    description: str | None = None
    published: bool = True
    # Guía educativa del tipo de inversión, en Markdown.
    content: str = ""


class Investment(ORMModel):
    id: UUID
    name: str
    slug: str
    summary: str
    minimum_amount: Decimal
    risk_level: RiskLevel
    horizon_months: int | None = None
    category_id: UUID | None = None
    published: bool = True
    disclaimer: str
    # Ficha educativa (opcional: las inversiones antiguas no la tienen).
    how_it_works: str | None = None
    pros: list[str] = Field(default_factory=list)
    cons: list[str] = Field(default_factory=list)
    liquidity: str | None = None
    regulator: str | None = None
    lesson_slug: str | None = None


class QuizQuestion(BaseModel):
    question: str
    options: list[str]
    answer: int
    explanation: str = ""


class Lesson(ORMModel):
    id: UUID
    title: str
    slug: str
    content: str
    published: bool = True
    summary: str = ""
    position: int = 0
    reading_minutes: int | None = None
    quiz: list[QuizQuestion] = Field(default_factory=list)


class Profile(ORMModel):
    id: UUID
    display_name: str | None = None
    role: str = "user"
    risk_profile: RiskProfile | None = None


class UserProgress(ORMModel):
    id: UUID
    user_id: UUID
    lesson_id: UUID
    completed_at: datetime


class Bookmark(ORMModel):
    id: UUID
    user_id: UUID
    investment_id: UUID
    created_at: datetime


class AuthenticatedUser(ORMModel):
    id: UUID
    role: str = "authenticated"
    email: str | None = None
    token: str = Field(default="", repr=False, exclude=True)


class InvestmentQuery(ORMModel):
    risk_level: RiskLevel | None = None
    category_slug: str | None = None
    min_amount: Decimal | None = None
    max_amount: Decimal | None = None
    max_horizon_months: int | None = None
    published_only: bool = True


class Recommendation(ORMModel):
    investment: Investment
    score: float
    reason: str


class MyProfile(ORMModel):
    """Vista del perfil propio con el progreso que habilita el perfil de riesgo."""

    id: UUID
    display_name: str | None = None
    role: str = "user"
    risk_profile: RiskProfile | None = None
    completed_lessons: int
    total_lessons: int
    risk_lesson_id: UUID | None = None
    can_choose_risk_profile: bool


class RiskProfileUpdate(BaseModel):
    risk_profile: RiskProfile


class MediaUrl(BaseModel):
    """URL de un archivo de Storage resuelta por una familia de acceso."""

    bucket: str
    path: str
    url: str
