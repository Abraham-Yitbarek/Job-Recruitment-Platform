
import hashlib
import logging

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import generics, permissions, serializers, status
from rest_framework.exceptions import APIException
from rest_framework.response import Response
from rest_framework.views import APIView

from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.token_blacklist.models import OutstandingToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .models import EmailVerificationToken, PasswordResetToken
from .serializers import (
    EmailVerifiedTokenObtainPairSerializer,
    UserRegistrationSerializer,
    UserSerializer,
)
from .services import (
    complete_google_onboarding,
    get_google_user_or_onboarding,
    send_email_verification,
    send_password_reset_email,
    verify_google_id_token,
)
from .throttles import AuthenticationRateThrottle


User = get_user_model()

logger = logging.getLogger(__name__)


# --------------------------------------------------
# USER REGISTRATION
# --------------------------------------------------

class UserRegistrationView(generics.CreateAPIView):
    """Registers a new HireHub user and sends verification email."""

    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthenticationRateThrottle]

    def perform_create(self, serializer):
        user = serializer.save()

        transaction.on_commit(
            lambda: self._send_verification_email(user.pk)
        )

    @staticmethod
    def _send_verification_email(user_id):
        """Send verification email after the account is committed."""

        try:
            user = User.objects.get(pk=user_id)
            send_email_verification(user)

        except Exception:
            logger.exception(
                "Failed to send verification email to user ID %s.",
                user_id,
            )


# --------------------------------------------------
# EMAIL VERIFICATION
# --------------------------------------------------

class VerifyEmailView(APIView):
    """Verifies a user's email address using a secure token."""

    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthenticationRateThrottle]

    @transaction.atomic
    def post(self, request):
        raw_token = request.data.get("token", "")

        if not isinstance(raw_token, str) or not raw_token:
            return Response(
                {"error": "A verification token is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        token_hash = hashlib.sha256(
            raw_token.encode("utf-8")
        ).hexdigest()

        verification_token = get_object_or_404(
            EmailVerificationToken.objects.select_for_update().select_related(
                "user"
            ),
            token_hash=token_hash,
            used_at__isnull=True,
            expires_at__gt=timezone.now(),
        )

        user = verification_token.user
        user.is_email_verified = True
        user.save(update_fields=["is_email_verified"])

        verification_token.used_at = timezone.now()
        verification_token.save(update_fields=["used_at"])

        return Response({
            "message": "Your email address has been verified successfully."
        })


class ResendVerificationEmailView(APIView):
    """Sends a new verification email to an unverified account."""

    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthenticationRateThrottle]

    def post(self, request):
        email = request.data.get("email", "")

        if not isinstance(email, str) or not email.strip():
            return Response(
                {"error": "A valid email address is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.filter(
            email__iexact=email.strip()
        ).first()

        if user and not user.is_email_verified:
            send_email_verification(user)

        return Response({
            "message": (
                "If an unverified account exists for that email address, "
                "a new verification email has been sent."
            )
        })


# --------------------------------------------------
# PASSWORD RESET
# --------------------------------------------------

class PasswordResetRequestView(APIView):
    """Requests a password reset email."""

    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthenticationRateThrottle]

    def post(self, request):
        email = request.data.get("email", "")

        if not isinstance(email, str) or not email.strip():
            return Response(
                {"error": "A valid email address is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.filter(
            email__iexact=email.strip(),
            is_active=True,
            is_email_verified=True,
        ).first()

        if user:
            send_password_reset_email(user)

        return Response({
            "message": (
                "If an eligible account exists for that email address, "
                "a password reset link has been sent."
            )
        })


class PasswordResetConfirmView(APIView):
    """Resets a user's password and revokes existing refresh tokens."""

    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthenticationRateThrottle]

    @transaction.atomic
    def post(self, request):
        raw_token = request.data.get("token", "")
        new_password = request.data.get("new_password", "")
        confirm_password = request.data.get("confirm_password", "")

        if not all([
            isinstance(raw_token, str) and raw_token,
            isinstance(new_password, str) and new_password,
            isinstance(confirm_password, str) and confirm_password,
        ]):
            return Response(
                {"error": "Token and both password fields are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if new_password != confirm_password:
            return Response(
                {"error": "Passwords do not match."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        token_hash = hashlib.sha256(
            raw_token.encode("utf-8")
        ).hexdigest()

        reset_token = get_object_or_404(
            PasswordResetToken.objects.select_for_update().select_related(
                "user"
            ),
            token_hash=token_hash,
            used_at__isnull=True,
            expires_at__gt=timezone.now(),
        )

        user = reset_token.user

        try:
            validate_password(new_password, user=user)
        except DjangoValidationError as error:
            raise serializers.ValidationError({
                "new_password": list(error.messages)
            })

        user.set_password(new_password)
        user.save(update_fields=["password"])

        reset_token.used_at = timezone.now()
        reset_token.save(update_fields=["used_at"])

        PasswordResetToken.objects.filter(
            user=user,
            used_at__isnull=True,
        ).update(used_at=timezone.now())

        outstanding_tokens = OutstandingToken.objects.filter(
            user=user,
            blacklistedtoken__isnull=True,
        )

        for outstanding_token in outstanding_tokens:
            try:
                RefreshToken(outstanding_token.token).blacklist()
            except TokenError:
                logger.warning(
                    "Could not blacklist refresh token ID %s.",
                    outstanding_token.id,
                )

        return Response({
            "message": (
                "Your password has been reset successfully. "
                "Please log in again on your devices."
            )
        })


# --------------------------------------------------
# GOOGLE LOGIN
# --------------------------------------------------

class GoogleLoginView(APIView):
    """
    Authenticates existing HireHub users with Google.

    New users receive an onboarding token and must select
    their account type before an account is created.
    """

    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthenticationRateThrottle]

    def post(self, request):
        google_token = request.data.get("credential", "")

        if not isinstance(google_token, str) or not google_token:
            return Response(
                {"error": "A Google credential is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            google_identity = verify_google_id_token(google_token)

            user, onboarding_token = get_google_user_or_onboarding(
                google_identity
            )

            if onboarding_token:
                return Response({
                    "message": "Please choose your HireHub account type.",
                    "requires_onboarding": True,
                    "onboarding_token": onboarding_token,
                    "email": google_identity["email"],
                    "first_name": google_identity["first_name"],
                    "last_name": google_identity["last_name"],
                }, status=status.HTTP_200_OK)

            refresh = RefreshToken.for_user(user)

            return Response({
                "message": "Google authentication successful.",
                "requires_onboarding": False,
                "user": UserSerializer(user).data,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            }, status=status.HTTP_200_OK)

        except APIException:
            raise

        except Exception:
            logger.exception("Google authentication failed.")

            return Response(
                {"error": "Google authentication could not be completed."},
                status=status.HTTP_400_BAD_REQUEST,
            )


# --------------------------------------------------
# GOOGLE ONBOARDING COMPLETION
# --------------------------------------------------

class GoogleOnboardingCompleteView(APIView):
    """
    Completes registration for a new Google user.

    The user must choose JOB_SEEKER or EMPLOYER.
    """

    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthenticationRateThrottle]

    def post(self, request):
        onboarding_token = request.data.get("onboarding_token", "")
        user_type = request.data.get("user_type", "")

        if not isinstance(onboarding_token, str) or not onboarding_token:
            return Response(
                {"error": "A Google onboarding token is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not isinstance(user_type, str) or not user_type:
            return Response(
                {"error": "Please select an account type."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user = complete_google_onboarding(
                onboarding_token=onboarding_token,
                user_type=user_type,
            )

            refresh = RefreshToken.for_user(user)

            return Response({
                "message": "Your HireHub account has been created successfully.",
                "user": UserSerializer(user).data,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            }, status=status.HTTP_201_CREATED)

        except APIException:
            raise

        except Exception:
            logger.exception("Google onboarding failed.")

            return Response(
                {"error": "Google account setup could not be completed."},
                status=status.HTTP_400_BAD_REQUEST,
            )


# --------------------------------------------------
# LOGOUT
# --------------------------------------------------

class UserLogoutView(APIView):
    """Blacklists the authenticated user's refresh token."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        raw_refresh_token = request.data.get("refresh")

        if not isinstance(raw_refresh_token, str) or not raw_refresh_token:
            return Response(
                {"error": "A refresh token is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            token = RefreshToken(raw_refresh_token)

            if str(token["user_id"]) != str(request.user.pk):
                return Response(
                    {"error": "This refresh token does not belong to you."},
                    status=status.HTTP_403_FORBIDDEN,
                )

            token.blacklist()

        except TokenError:
            return Response(
                {"error": "The refresh token is invalid or expired."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            {"message": "You have been logged out successfully."},
            status=status.HTTP_200_OK,
        )


# --------------------------------------------------
# CURRENT USER
# --------------------------------------------------

class CurrentUserView(generics.RetrieveAPIView):
    """Returns information about the authenticated user."""

    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


# --------------------------------------------------
# EMAIL AND PASSWORD LOGIN
# --------------------------------------------------

class UserLoginView(TokenObtainPairView):
    """Authenticates users using email and password."""

    permission_classes = [permissions.AllowAny]
    serializer_class = EmailVerifiedTokenObtainPairSerializer
    throttle_classes = [AuthenticationRateThrottle]


# --------------------------------------------------
# JWT TOKEN REFRESH
# --------------------------------------------------

class UserTokenRefreshView(TokenRefreshView):
    """Refreshes JWT access tokens."""

    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthenticationRateThrottle]