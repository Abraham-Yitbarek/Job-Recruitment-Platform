
import hashlib
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from django.db import transaction
from django.utils import timezone

from google.auth.transport import requests as google_requests
from google.oauth2 import id_token

from rest_framework.exceptions import AuthenticationFailed

from .models import EmailVerificationToken, PasswordResetToken


User = get_user_model()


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


@transaction.atomic
def get_or_create_google_user(google_identity):
    """Find or safely create a HireHub account for a Google identity."""

    google_id = google_identity["google_id"]
    email = google_identity["email"]

    user = User.objects.select_for_update().filter(
        google_id=google_id
    ).first()

    if user:
        if not user.is_active:
            raise AuthenticationFailed(
                "This HireHub account is inactive."
            )

        return user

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

        user.google_id = google_id
        user.save(update_fields=["google_id"])

        return user

    user = User(
        email=email,
        google_id=google_id,
        first_name=google_identity["first_name"],
        last_name=google_identity["last_name"],
        user_type=User.UserType.JOB_SEEKER,
        is_email_verified=True,
        is_active=True,
    )

    user.set_unusable_password()
    user.save()

    return user