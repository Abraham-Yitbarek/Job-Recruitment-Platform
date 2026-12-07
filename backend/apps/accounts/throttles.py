
from rest_framework.throttling import AnonRateThrottle


class AuthenticationRateThrottle(AnonRateThrottle):
    """Limits anonymous authentication requests."""

    scope = "auth"