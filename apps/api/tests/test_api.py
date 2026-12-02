from uuid import UUID

from fastapi.testclient import TestClient

from velmora.core.security import get_current_user
from velmora.domain.models import AuthenticatedUser
from velmora.main import app


def test_list_investments_applies_filters(client: TestClient) -> None:
    response = client.get(
        "/api/v1/investments", params={"risk": "alto", "category": "cdt"}
    )

    assert response.status_code == 200
    assert [item["slug"] for item in response.json()] == ["acciones"]


def test_get_investment_detail_and_missing_slug(client: TestClient) -> None:
    found = client.get("/api/v1/investments/cdt-bancario")
    missing = client.get("/api/v1/investments/no-existe")

    assert found.status_code == 200
    assert found.json()["risk_level"] == "bajo"
    assert missing.status_code == 404


def test_categories_and_lessons_are_public(anonymous_client: TestClient) -> None:
    categories = anonymous_client.get("/api/v1/categories")
    lessons = anonymous_client.get("/api/v1/lessons")

    assert categories.status_code == 200
    assert categories.json()[0]["slug"] == "cdt"
    assert lessons.status_code == 200
    assert lessons.json()[0]["slug"] == "que-es-una-inversion"


def test_recommendations_change_with_profile(client: TestClient) -> None:
    conservative = client.get(
        "/api/v1/investments/recommendations", params={"profile": "conservador"}
    )
    aggressive = client.get(
        "/api/v1/investments/recommendations", params={"profile": "agresivo"}
    )

    assert conservative.json()[0]["investment"]["slug"] == "cdt-bancario"
    assert aggressive.json()[0]["investment"]["slug"] == "acciones"


def test_current_user_hides_token(client: TestClient, user: AuthenticatedUser) -> None:
    response = client.get("/api/v1/auth/me")

    assert response.status_code == 200
    assert response.json()["id"] == str(user.id)
    assert "token" not in response.json()


def test_protected_routes_require_authentication(
    anonymous_client: TestClient,
) -> None:
    response = anonymous_client.get("/api/v1/investments/mine")

    assert response.status_code == 401


def test_admin_route_rejects_regular_user(client: TestClient) -> None:
    response = client.get("/api/v1/investments/all")

    assert response.status_code == 403


def test_admin_route_allows_admin(admin_client: TestClient) -> None:
    response = admin_client.get("/api/v1/investments/all")

    assert response.status_code == 200
    slugs = {item["slug"] for item in response.json()}
    assert "borrador" in slugs
    assert len(slugs) == 4


def test_admin_role_comes_from_profile_not_jwt_claim(
    client: TestClient, user: AuthenticatedUser
) -> None:
    # Aunque el claim JWT diga "admin", sin profiles.role = 'admin' se rechaza.
    app.dependency_overrides[get_current_user] = lambda: user.model_copy(
        update={"role": "admin"}
    )
    response = client.get("/api/v1/investments/all")

    assert response.status_code == 403


def test_public_list_hides_unpublished(client: TestClient) -> None:
    response = client.get("/api/v1/investments")

    assert "borrador" not in {item["slug"] for item in response.json()}


def test_lesson_completion_notifies_observers(
    client: TestClient, lesson_id: UUID
) -> None:
    response = client.post(f"/api/v1/lessons/{lesson_id}/complete")

    assert response.status_code == 200
    assert response.json()["lesson_id"] == str(lesson_id)


def test_lesson_completion_is_persisted_and_idempotent(
    client: TestClient, lesson_id: UUID
) -> None:
    assert client.get("/api/v1/lessons/progress").json() == []

    client.post(f"/api/v1/lessons/{lesson_id}/complete")
    client.post(f"/api/v1/lessons/{lesson_id}/complete")

    assert client.get("/api/v1/lessons/progress").json() == [str(lesson_id)]


def test_lesson_progress_requires_authentication(
    anonymous_client: TestClient,
) -> None:
    assert anonymous_client.get("/api/v1/lessons/progress").status_code == 401


def test_me_reports_application_role(client: TestClient) -> None:
    assert client.get("/api/v1/auth/me").json()["role"] == "user"


def test_invalid_amount_returns_422(client: TestClient) -> None:
    response = client.get(
        "/api/v1/investments", params={"min_amount": "-10", "max_amount": "20"}
    )

    assert response.status_code == 422


def test_user_cover_uses_user_family(client: TestClient) -> None:
    response = client.get("/api/v1/investments/cdt-bancario/cover")

    assert response.status_code == 200
    body = response.json()
    assert body["bucket"] == "content-images"
    assert body["url"].endswith("/content-images/investments/cdt-bancario.png")


def test_user_family_hides_draft_cover(client: TestClient) -> None:
    response = client.get("/api/v1/investments/borrador/cover")

    assert response.status_code == 404


def test_cover_requires_authentication(anonymous_client: TestClient) -> None:
    response = anonymous_client.get("/api/v1/investments/cdt-bancario/cover")

    assert response.status_code == 401


def test_admin_family_sees_draft_cover(admin_client: TestClient) -> None:
    response = admin_client.get("/api/v1/investments/borrador/cover/admin")

    assert response.status_code == 200
    assert response.json()["path"] == "investments/borrador.png"


def test_admin_cover_rejects_regular_user(client: TestClient) -> None:
    response = client.get("/api/v1/investments/borrador/cover/admin")

    assert response.status_code == 403


def test_lessons_are_ordered_by_position(anonymous_client: TestClient) -> None:
    slugs = [item["slug"] for item in anonymous_client.get("/api/v1/lessons").json()]

    assert slugs == ["que-es-una-inversion", "riesgo-y-rentabilidad"]


def test_lesson_detail_includes_content_and_quiz(
    anonymous_client: TestClient,
) -> None:
    response = anonymous_client.get("/api/v1/lessons/riesgo-y-rentabilidad")

    assert response.status_code == 200
    body = response.json()
    assert body["content"].startswith("## Riesgo")
    assert body["quiz"][0]["options"] == ["Sí", "No"]
    assert body["quiz"][0]["answer"] == 0


def test_lesson_detail_missing_returns_404(anonymous_client: TestClient) -> None:
    assert anonymous_client.get("/api/v1/lessons/no-existe").status_code == 404


def test_investment_detail_includes_educational_fields(client: TestClient) -> None:
    body = client.get("/api/v1/investments/cdt-bancario").json()

    assert body["pros"] == ["Tasa conocida"]
    assert body["cons"] == ["Poca liquidez"]
    assert body["lesson_slug"] == "riesgo-y-rentabilidad"
    assert body["how_it_works"].startswith("Le prestas")


def test_categories_include_type_guide(anonymous_client: TestClient) -> None:
    category = anonymous_client.get("/api/v1/categories").json()[0]

    assert category["content"].startswith("## ¿Qué es un CDT?")


def test_moderate_profile_prefers_medium_risk(client: TestClient) -> None:
    response = client.get(
        "/api/v1/investments/recommendations", params={"profile": "moderado"}
    )

    top = response.json()[0]["investment"]
    assert top["risk_level"] == "medio"
    assert top["slug"] == "fic-moderado"


def test_budget_and_horizon_filters(client: TestClient) -> None:
    # «¿Cuánto quieres invertir?» → max_amount; «¿En cuánto tiempo?» → max_horizon.
    budget = client.get("/api/v1/investments", params={"max_amount": "600000"})
    both = client.get(
        "/api/v1/investments", params={"max_amount": "600000", "max_horizon": "12"}
    )

    # Con $600.000 caben el CDT ($100.000) y el FIC ($500.000), no las acciones.
    assert {item["slug"] for item in budget.json()} == {"cdt-bancario", "fic-moderado"}
    # Si además el dinero se necesita en 12 meses, queda solo el CDT.
    assert [item["slug"] for item in both.json()] == ["cdt-bancario"]


def test_invalid_horizon_returns_422(client: TestClient) -> None:
    response = client.get("/api/v1/investments", params={"max_horizon": "0"})

    assert response.status_code == 422
