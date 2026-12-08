
import hashlib
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core import signing
from django.core.signing import BadSignature, SignatureExpired
from django.core.mail import send_mail
from django.db import IntegrityError, transaction
from django.utils import timezone

from google.auth.transport import requests as google_requests
from google.oauth2 import id_token

from rest_framework.exceptions import AuthenticationFailed

from .models import EmailVerificationToken, PasswordResetToken


User = get_user_model()

GOOGLE_ONBOARDING_SALT = "hirehub.google.onboarding"
GOOGLE_ONBOARDING_MAX_AGE = 600


# --------------------------------------------------
# EMAIL VERIFICATION
# --------------------------------------------------

def generate_email_verification_token(user):
    """Generate and store a secure email verification token."""

    raw_token = secrets.token_urlsafe(32)

    token_hash = hashlib.sha256(
        raw_token.encode("utf-8")
    ).hexdigest()

    now = timezone.now()

    EmailVerificationToken.objects.filter(
        user=user,
        used_at__isnull=True,
    ).update(used_at=now)

    EmailVerificationToken.objects.create(
        user=user,
        token_hash=token_hash,
        expires_at=now + timedelta(hours=24),
    )

    return raw_token


def send_email_verification(user):
    """Generate a verification token and send the verification email."""

    raw_token = generate_email_verification_token(user)

    frontend_url = getattr(
        settings,
        "FRONTEND_URL",
        "http://localhost:5173",
    ).rstrip("/")

    verification_url = (
        f"{frontend_url}/verify-email"
        f"?token={raw_token}"
    )

    subject = "Verify your HireHub email address"

    message = (
        f"Hello {user.first_name or 'there'},\n\n"
        "Thank you for registering with HireHub.\n\n"
        "Please verify your email address by opening this link:\n"
        f"{verification_url}\n\n"
        "This link expires in 24 hours.\n\n"
        "If you did not create this account, you can ignore this email.\n\n"
        "The HireHub Team"
    )

    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )


# --------------------------------------------------
# PASSWORD RESET
# --------------------------------------------------

def generate_password_reset_token(user):
    """Generate and store a secure password reset token."""

    raw_token = secrets.token_urlsafe(32)

    token_hash = hashlib.sha256(
        raw_token.encode("utf-8")
    ).hexdigest()

    now = timezone.now()

    PasswordResetToken.objects.filter(
        user=user,
        used_at__isnull=True,
    ).update(used_at=now)

    PasswordResetToken.objects.create(
        user=user,
        token_hash=token_hash,
        expires_at=now + timedelta(hours=1),
    )

    return raw_token


def send_password_reset_email(user):
    """Generate a password reset token and email the reset link."""

    raw_token = generate_password_reset_token(user)

    frontend_url = getattr(
        settings,
        "FRONTEND_URL",
        "http://localhost:5173",
    ).rstrip("/")

    reset_url = (
        f"{frontend_url}/reset-password"
        f"?token={raw_token}"
    )

    subject = "Reset your HireHub password"

    message = (
        f"Hello {user.first_name or 'there'},\n\n"
        "We received a request to reset your HireHub password.\n\n"
        "Open the following link to choose a new password:\n"
        f"{reset_url}\n\n"
        "This link expires in 1 hour and can only be used once.\n\n"
        "If you did not request a password reset, you can ignore this email.\n\n"
        "The HireHub Team"
    )

    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )


# --------------------------------------------------
# GOOGLE AUTHENTICATION
# --------------------------------------------------

def verify_google_id_token(google_token):
    """Verify a Google ID token and return its trusted identity."""

    client_id = settings.GOOGLE_OAUTH_CLIENT_ID

    if not client_id:
        raise AuthenticationFailed(
            "Google authentication is not configured."
        )

    try:
        id_info = id_token.verify_oauth2_token(
            google_token,
            google_requests.Request(),
            audience=client_id,
        )

    except ValueError:
        raise AuthenticationFailed(
            "Invalid or expired Google authentication token."
        )

    issuer = id_info.get("iss")

    if issuer not in [
        "accounts.google.com",
        "https://accounts.google.com",
    ]:
        raise AuthenticationFailed(
            "Invalid Google token issuer."
        )

    if not id_info.get("email_verified"):
        raise AuthenticationFailed(
            "Your Google email address must be verified."
        )

    google_id = id_info.get("sub")
    email = id_info.get("email", "").strip().lower()

    if not google_id or not email:
        raise AuthenticationFailed(
            "Google did not provide the required account information."
        )

    return {
        "google_id": google_id,
        "email": email,
        "first_name": id_info.get("given_name", ""),
        "last_name": id_info.get("family_name", ""),
    }


def create_google_onboarding_token(google_identity):
    """Create a signed, short-lived token for new Google users."""

    return signing.dumps(
        google_identity,
        salt=GOOGLE_ONBOARDING_SALT,
        compress=True,
    )


def get_google_user_or_onboarding(google_identity):
    """
    Return an existing user or an onboarding token for a new user.

    Existing accounts are linked only when their HireHub email
    address has already been verified.
    """

    google_id = google_identity["google_id"]
    email = google_identity["email"]

    with transaction.atomic():
        user = User.objects.select_for_update().filter(
            google_id=google_id
        ).first()

        if user:
            if not user.is_active:
                raise AuthenticationFailed(
                    "This HireHub account is inactive."
                )

            return user, None

        user = User.objects.select_for_update().filter(
            email__iexact=email
        ).first()

        if user:
            if not user.is_active:
                raise AuthenticationFailed(
                    "This HireHub account is inactive."
                )

            if not user.is_email_verified:
                raise AuthenticationFailed(
                    "Please verify your existing HireHub email account "
                    "before signing in with Google."
                )

            if user.google_id and user.google_id != google_id:
                raise AuthenticationFailed(
                    "This email address is already linked to another "
                    "Google account."
                )

            if not user.google_id:
                user.google_id = google_id
                user.save(update_fields=["google_id"])

            return user, None

    onboarding_token = create_google_onboarding_token(
        google_identity
    )

    return None, onboarding_token


def complete_google_onboarding(onboarding_token, user_type):
    """
    Create a new Google account after the user selects an account type.

    The signed onboarding token expires after 10 minutes.
    Existing account roles are never overwritten.
    """

    allowed_types = [
        User.UserType.JOB_SEEKER,
        User.UserType.EMPLOYER,
    ]

    if user_type not in allowed_types:
        raise AuthenticationFailed(
            "Please select either Job Seeker or Employer."
        )

    try:
        google_identity = signing.loads(
            onboarding_token,
            salt=GOOGLE_ONBOARDING_SALT,
            max_age=GOOGLE_ONBOARDING_MAX_AGE,
        )

    except SignatureExpired:
        raise AuthenticationFailed(
            "Your Google onboarding session has expired. "
            "Please sign in with Google again."
        )

    except BadSignature:
        raise AuthenticationFailed(
            "Invalid Google onboarding session. "
            "Please sign in with Google again."
        )

    google_id = google_identity.get("google_id")
    email = google_identity.get("email", "").strip().lower()

    if not google_id or not email:
        raise AuthenticationFailed(
            "Invalid Google onboarding information."
        )

    try:
        with transaction.atomic():
            existing_user = User.objects.select_for_update().filter(
                google_id=google_id
            ).first()

            if existing_user:
                if not existing_user.is_active:
                    raise AuthenticationFailed(
                        "This HireHub account is inactive."
                    )

                return existing_user

            existing_user = User.objects.select_for_update().filter(
                email__iexact=email
            ).first()

            if existing_user:
                if not existing_user.is_active:
                    raise AuthenticationFailed(
                        "This HireHub account is inactive."
                    )

                if not existing_user.is_email_verified:
                    raise AuthenticationFailed(
                        "Please verify your existing HireHub email account "
                        "before signing in with Google."
                    )

                if (
                    existing_user.google_id
                    and existing_user.google_id != google_id
                ):
                    raise AuthenticationFailed(
                        "This email address is already linked to another "
                        "Google account."
                    )

                if not existing_user.google_id:
                    existing_user.google_id = google_id
                    existing_user.save(update_fields=["google_id"])

                return existing_user

            user = User(
                email=email,
                google_id=google_id,
                first_name=google_identity.get("first_name", ""),
                last_name=google_identity.get("last_name", ""),
                user_type=user_type,
                is_email_verified=True,
                is_active=True,
            )

            user.set_unusable_password()
            user.save()

            return user

    except IntegrityError:
        # Handle simultaneous account creation safely.
        existing_user = User.objects.filter(
            google_id=google_id
        ).first()

        if existing_user:
            if not existing_user.is_active:
                raise AuthenticationFailed(
                    "This HireHub account is inactive."
                )

            return existing_user

        existing_user = User.objects.filter(
            email__iexact=email
        ).first()

        if existing_user and existing_user.google_id == google_id:
            if not existing_user.is_active:
                raise AuthenticationFailed(
                    "This HireHub account is inactive."
                )

            return existing_user

        raise AuthenticationFailed(
            "An account with this email address already exists "
            "or is linked to another Google account."
        )