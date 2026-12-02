from collections.abc import Iterator
from decimal import Decimal
from uuid import UUID, uuid4

import pytest
from fastapi.testclient import TestClient

from velmora.api.deps import (
    get_admin_access_factory,
    get_admin_data_access,
    get_investment_service,
    get_progress_repository,
    get_user_access_factory,
    get_user_repository,
)
from velmora.core.security import get_current_user, get_profile_repository
from velmora.domain.models import (
    AuthenticatedUser,
    Category,
    Investment,
    Lesson,
    QuizQuestion,
    RiskLevel,
)
from velmora.main import app
from velmora.patterns.abstract_factory import (
    AccessFactory,
    AdminDataAccess,
    AdminStorageAccess,
    DataAccess,
    UserDataAccess,
    UserStorageAccess,
)
from velmora.patterns.adapter import InMemoryStorageAdapter, StorageAccess
from velmora.repositories.base import InvestmentRepository
from velmora.repositories.in_memory import (
    InMemoryInvestmentRepository,
    InMemoryProfileRepository,
    InMemoryProgressRepository,
)
from velmora.services.investments import InvestmentService


class InMemoryUserAccessFactory(AccessFactory):
    """Misma familia que UserAccessFactory, sin Supabase."""

    def __init__(self, repository: InvestmentRepository) -> None:
        self._repository = repository

    def create_data_access(self) -> DataAccess:
        return UserDataAccess(self._repository)

    def create_storage_access(self) -> StorageAccess:
        return UserStorageAccess(InMemoryStorageAdapter())


class InMemoryAdminAccessFactory(AccessFactory):
    """Misma familia que AdminAccessFactory, sin clave secreta."""

    def __init__(self, repository: InvestmentRepository) -> None:
        self._repository = repository

    def create_data_access(self) -> DataAccess:
        return AdminDataAccess(self._repository)

    def create_storage_access(self) -> StorageAccess:
        return AdminStorageAccess(InMemoryStorageAdapter())


@pytest.fixture
def category() -> Category:
    return Category(
        id=uuid4(),
        name="CDT",
        slug="cdt",
        published=True,
        content="## ¿Qué es un CDT?\n\nUn depósito a plazo fijo.",
    )


@pytest.fixture
def repository(category: Category) -> InMemoryInvestmentRepository:
    investments = [
        Investment(
            id=uuid4(),
            name="CDT bancario",
            slug="cdt-bancario",
            summary="Tasa fija",
            minimum_amount=Decimal("100000"),
            risk_level=RiskLevel.BAJO,
            horizon_months=12,
            category_id=category.id,
            published=True,
            disclaimer="No garantiza rendimientos.",
            how_it_works="Le prestas dinero a un banco a un plazo fijo.",
            pros=["Tasa conocida"],
            cons=["Poca liquidez"],
            liquidity="Baja",
            regulator="Superintendencia Financiera",
            lesson_slug="riesgo-y-rentabilidad",
        ),
        Investment(
            id=uuid4(),
            name="FIC moderado",
            slug="fic-moderado",
            summary="Fondo colectivo",
            minimum_amount=Decimal("500000"),
            risk_level=RiskLevel.MEDIO,
            horizon_months=24,
            category_id=category.id,
            published=True,
            disclaimer="No garantiza rendimientos.",
        ),
        Investment(
            id=uuid4(),
            name="Acciones",
            slug="acciones",
            summary="Renta variable",
            minimum_amount=Decimal("1000000"),
            risk_level=RiskLevel.ALTO,
            horizon_months=36,
            category_id=category.id,
            published=True,
            disclaimer="No garantiza rendimientos.",
        ),
        Investment(
            id=uuid4(),
            name="Borrador",
            slug="borrador",
            summary="Aún no publicada",
            minimum_amount=Decimal("200000"),
            risk_level=RiskLevel.MEDIO,
            category_id=category.id,
            published=False,
            disclaimer="No garantiza rendimientos.",
        ),
    ]
    # Declaradas fuera de orden a propósito: el repositorio ordena por position.
    lessons = [
        Lesson(
            id=uuid4(),
            title="Riesgo y rentabilidad",
            slug="riesgo-y-rentabilidad",
            content="## Riesgo\n\nTexto",
            position=2,
            quiz=[
                QuizQuestion(
                    question="¿Más rentabilidad implica más riesgo?",
                    options=["Sí", "No"],
                    answer=0,
                )
            ],
        ),
        Lesson(
            id=uuid4(),
            title="Qué es una inversión",
            slug="que-es-una-inversion",
            content="Texto",
            position=1,
        ),
    ]
    return InMemoryInvestmentRepository(investments, [category], lessons)


@pytest.fixture
def user() -> AuthenticatedUser:
    return AuthenticatedUser(id=uuid4(), role="authenticated", token="token-de-prueba")


@pytest.fixture
def progress_repository() -> InMemoryProgressRepository:
    return InMemoryProgressRepository()


@pytest.fixture
def profile_repository() -> InMemoryProfileRepository:
    return InMemoryProfileRepository()


@pytest.fixture
def client(
    repository: InMemoryInvestmentRepository,
    user: AuthenticatedUser,
    progress_repository: InMemoryProgressRepository,
    profile_repository: InMemoryProfileRepository,
) -> Iterator[TestClient]:
    app.dependency_overrides[get_investment_service] = (
        lambda: InvestmentService(repository)
    )
    app.dependency_overrides[get_user_repository] = lambda: repository
    app.dependency_overrides[get_current_user] = lambda: user
    app.dependency_overrides[get_profile_repository] = lambda: profile_repository
    app.dependency_overrides[get_progress_repository] = lambda: progress_repository
    app.dependency_overrides[get_user_access_factory] = (
        lambda: InMemoryUserAccessFactory(repository)
    )
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def admin_client(
    repository: InMemoryInvestmentRepository, user: AuthenticatedUser
) -> Iterator[TestClient]:
    app.dependency_overrides[get_investment_service] = (
        lambda: InvestmentService(repository)
    )
    app.dependency_overrides[get_admin_data_access] = lambda: AdminDataAccess(
        repository
    )
    app.dependency_overrides[get_admin_access_factory] = (
        lambda: InMemoryAdminAccessFactory(repository)
    )
    app.dependency_overrides[get_current_user] = lambda: user
    app.dependency_overrides[get_profile_repository] = (
        lambda: InMemoryProfileRepository({user.id: "admin"})
    )
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def anonymous_client(repository: InMemoryInvestmentRepository) -> Iterator[TestClient]:
    app.dependency_overrides[get_investment_service] = (
        lambda: InvestmentService(repository)
    )
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def lesson_id(repository: InMemoryInvestmentRepository) -> UUID:
    return repository.list_lessons()[0].id


@pytest.fixture
def risk_lesson_id(repository: InMemoryInvestmentRepository) -> UUID:
    return next(
        lesson.id
        for lesson in repository.list_lessons()
        if lesson.slug == "riesgo-y-rentabilidad"
    )
