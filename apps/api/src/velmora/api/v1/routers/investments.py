from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException

from velmora.api.deps import (
    get_admin_investment_service,
    get_admin_media_service,
    get_investment_service,
    get_profile_service,
    get_user_investment_service,
    get_user_media_service,
)
from velmora.core.errors import ValidationError
from velmora.core.security import get_current_user
from velmora.domain.models import (
    AuthenticatedUser,
    Investment,
    MediaUrl,
    Recommendation,
    RiskLevel,
    RiskProfile,
)
from velmora.services.investments import InvestmentService
from velmora.services.media import MediaService
from velmora.services.profile import ProfileService

router = APIRouter(prefix="/investments", tags=["inversiones"])


@router.get("")
def list_investments(
    risk: RiskLevel | None = None,
    category: str | None = None,
    min_amount: Decimal | None = None,
    max_amount: Decimal | None = None,
    max_horizon: int | None = None,
    service: InvestmentService = Depends(get_investment_service),
) -> list[Investment]:
    """Filtra por la inversión mínima de cada alternativa.

    En la web, «¿Cuánto quieres invertir?» se envía como `max_amount` y
    «¿En cuánto tiempo necesitas el dinero?» como `max_horizon` (meses).
    """
    try:
        return service.search(risk, category, min_amount, max_amount, max_horizon)
    except ValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.get("/recommendations")
def recommendations(
    profile: RiskProfile = RiskProfile.MODERADO,
    service: InvestmentService = Depends(get_investment_service),
) -> list[Recommendation]:
    return service.recommendations(profile)


@router.get("/recommendations/me")
def my_recommendations(
    user: AuthenticatedUser = Depends(get_current_user),
    profiles: ProfileService = Depends(get_profile_service),
) -> list[Recommendation]:
    """Recomendaciones según el perfil de riesgo guardado (409 si no hay)."""
    return profiles.recommendations(user.id)


@router.get("/mine")
def list_for_user(
    service: InvestmentService = Depends(get_user_investment_service),
) -> list[Investment]:
    return service.search()


@router.get("/all")
def list_all_for_admin(
    service: InvestmentService = Depends(get_admin_investment_service),
) -> list[Investment]:
    return service.search()


@router.get("/{slug}/cover")
def investment_cover(
    slug: str,
    media: MediaService = Depends(get_user_media_service),
) -> MediaUrl:
    """Portada con la familia de usuario (Abstract Factory): solo publicadas."""
    return _cover_or_404(media, slug)


@router.get("/{slug}/cover/admin")
def investment_cover_for_admin(
    slug: str,
    media: MediaService = Depends(get_admin_media_service),
) -> MediaUrl:
    """Portada con la familia administrativa: incluye borradores."""
    return _cover_or_404(media, slug)


def _cover_or_404(media: MediaService, slug: str) -> MediaUrl:
    cover = media.investment_cover(slug)
    if cover is None:
        raise HTTPException(status_code=404, detail="Inversión no encontrada")
    return cover


@router.get("/{slug}")
def get_investment(
    slug: str,
    service: InvestmentService = Depends(get_investment_service),
) -> Investment:
    investment = service.detail(slug)
    if investment is None:
        raise HTTPException(status_code=404, detail="Inversión no encontrada")
    return investment
