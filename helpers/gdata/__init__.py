"""GData v2 (Atom XML) API serialization layer.

``pages/api.py`` holds only Flask routing; everything that turns BackTube's
InnerTube/store data into the legacy GData shapes lives here:

- ``params``   -- request/query parsing (pagination, search filters, formats).
- ``identity`` -- canonical channel-identity resolution (the channel-id fix).
- ``streams``  -- legacy itag <-> quality mapping + <media:content> building.
- ``builders`` -- the per-entity GData dict builders (video/comment/user/...).
- ``feeds``    -- Atom response assembly and pagination helpers.
"""

from . import builders, feeds, identity, params, streams
from .identity import GDataIdentity, gdata_identity

__all__ = [
    'builders',
    'feeds',
    'identity',
    'params',
    'streams',
    'GDataIdentity',
    'gdata_identity',
]
