
from django.urls import path

from .views import (
    CurrentUserView,
    GoogleLoginView,
    GoogleOnboardingCompleteView,
    PasswordResetConfirmView,
    PasswordResetRequestView,
    ResendVerificationEmailView,
    UserLoginView,
    UserLogoutView,
    UserRegistrationView,
    UserTokenRefreshView,
    VerifyEmailView,
)


urlpatterns = [
    # Account registration
    path(
        "register/",
        UserRegistrationView.as_view(),
        name="user-register",
    ),

    # Account login
    path(
        "login/",
        UserLoginView.as_view(),
        name="user-login",
    ),

    # Google login
    path(
        "google/",
        GoogleLoginView.as_view(),
        name="google-login",
    ),

    # Complete Google registration
    path(
        "google/onboarding/",
        GoogleOnboardingCompleteView.as_view(),
        name="google-onboarding",
    ),

    # Account logout
    path(
        "logout/",
        UserLogoutView.as_view(),
        name="user-logout",
    ),

    # JWT token refresh
    path(
        "token/refresh/",
        UserTokenRefreshView.as_view(),
        name="token-refresh",
    ),

    # Email verification
    path(
        "verify-email/",
        VerifyEmailView.as_view(),
        name="verify-email",
    ),

    # Resend verification email
    path(
        "resend-verification/",
        ResendVerificationEmailView.as_view(),
        name="resend-verification",
    ),

    # Request password reset
    path(
        "password-reset/",
        PasswordResetRequestView.as_view(),
        name="password-reset",
    ),

    # Confirm password reset
    path(
        "password-reset/confirm/",
        PasswordResetConfirmView.as_view(),
        name="password-reset-confirm",
    ),

    # Current authenticated user
    path(
        "me/",
        CurrentUserView.as_view(),
        name="current-user",
    ),
]