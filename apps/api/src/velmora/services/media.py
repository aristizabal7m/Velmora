from velmora.domain.models import MediaUrl
from velmora.patterns.abstract_factory import AccessFactory

# Las portadas viven en el bucket público por convención de ruta:
# content-images/investments/<slug>.png
COVER_BUCKET = "content-images"


class MediaService:
    """Cliente del Abstract Factory: usa los dos productos de UNA misma familia.

    `data_access` decide qué inversiones ve el rol (usuario: solo publicadas;
    admin: también borradores) y `storage_access` (Adapter sobre Storage)
    genera la URL con los privilegios de ese mismo rol. Como ambos salen de la
    misma fábrica, nunca se mezclan privilegios de usuario y de administrador.
    """

    def __init__(self, factory: AccessFactory) -> None:
        self._data = factory.create_data_access()
        self._storage = factory.create_storage_access()

    def investment_cover(self, slug: str) -> MediaUrl | None:
        investment = self._data.get_by_slug(slug)
        if investment is None:
            return None
        path = f"investments/{investment.slug}.png"
        return MediaUrl(
            bucket=COVER_BUCKET,
            path=path,
            url=self._storage.public_url(COVER_BUCKET, path),
        )
