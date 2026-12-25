
from django.urls import path

from .views import (
    ApplicationDetailView,
    ApplicationHistoryListView,
    ApplicationResumeDownloadView,
    ApplicationStatusUpdateView,
    ApplicationWithdrawView,
    CompanyApplicationListView,
    InternalRecruiterNoteListCreateView,
    MyApplicationListCreateView,
)


urlpatterns = [
    # Job seeker applications
    path(
        "my/",
        MyApplicationListCreateView.as_view(),
        name="my-applications",
    ),

    # Employer company applications
    path(
        "company/<uuid:company_id>/",
        CompanyApplicationListView.as_view(),
        name="company-applications",
    ),

    # Application details
    path(
        "<uuid:pk>/",
        ApplicationDetailView.as_view(),
        name="application-detail",
    ),

    # Secure submitted resume download
    path(
        "<uuid:pk>/resume/",
        ApplicationResumeDownloadView.as_view(),
        name="application-resume-download",
    ),

    # Application status updates
    path(
        "<uuid:pk>/status/",
        ApplicationStatusUpdateView.as_view(),
        name="application-status-update",
    ),

    # Withdraw application
    path(
        "<uuid:pk>/withdraw/",
        ApplicationWithdrawView.as_view(),
        name="application-withdraw",
    ),

    # Application history
    path(
        "<uuid:pk>/history/",
        ApplicationHistoryListView.as_view(),
        name="application-history",
    ),

    # Private internal recruiter notes
    path(
        "<uuid:pk>/notes/",
        InternalRecruiterNoteListCreateView.as_view(),
        name="application-internal-notes",
    ),
]